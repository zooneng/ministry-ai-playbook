#!/usr/bin/env python3
"""
scan-pastoral-pii.py
AI에 로컬 묵상 폴더를 연결하기 전, 네트워크 전송 없이 내 컴퓨터 안에서 오프라인으로
성도 연락처, 주민등록번호, 이메일, 심방 및 상담 민감 문구, 미익명화 실명 및 직분 패턴을
사전 탐지하는 목회 개인정보 보호 스크립트
사용법: python3 scan-pastoral-pii.py <점검할_묵상노트_폴더_또는_파일>
"""

from __future__ import annotations

import os
import re
import stat
import sys

TEXT_EXTS = {".md", ".txt", ".csv", ".json", ".html"}
SKIP_DIRS = {".git", "node_modules", "__pycache__", ".venv"}
SF_DATALESS = 0x40000000

PHONE_RE = re.compile(r"(?<!\d)(?:01[016789]|02|0[3-6][1-5])[-.\s]?\d{3,4}[-.\s]?\d{4}(?!\d)")
RRN_RE = re.compile(r"(?<!\d)\d{6}-[1-4]\d{6}(?!\d)")
EMAIL_RE = re.compile(r"[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}")
COUNSELING_RE = re.compile(
    r"(?:심방\s*(?:기록|일지|보고|내용|메모)|상담\s*(?:기록|일지|내용|메모)|치리회|권징\s*안건|비공개\s*기도\s*제목)"
)
NAMED_MEMBER_RE = re.compile(
    r"(?<![가-힣A-Za-z0-9])([가-힣]{2,4})\s*(성도|집사|안수집사|권사|장로|구역장|순장|목자|형제|자매)(?:님)?"
)

SINGLE_CHAR_SURNAMES = frozenset(
    "김이박최정강조윤장임한오서신권황안송전홍유고문양손배백허남심노하곽성차주우구민진나엄채원천방공현함변염여추도소석선설마길연위표명기반라왕금옥육인맹제모탁국어은편용"
)
DOUBLE_CHAR_SURNAMES = frozenset({"남궁", "황보", "제갈", "선우", "독고", "사공", "서문", "동방"})

NON_NAME_WORDS = frozenset(
    {
        "어떤", "어느", "익명", "한분", "모모", "누구", "우리", "동료", "선배", "후배",
        "성도", "집사", "권사", "장로", "청년", "교사", "담당", "새가족", "환우",
        "기존", "출석", "재적", "이명", "신임", "시무", "은퇴", "원로", "명예", "협동", "피택",
        "안수", "서리", "안에", "이룬", "반드시",
        "남성", "여성", "장년", "노년", "청장년", "어르신", "선한", "참된", "초대", "고난",
        "일반", "전체", "대표", "모든", "많은", "다른", "같은", "있는", "없는", "믿는",
        "교회", "구역", "부서", "소속", "등록", "방문", "예시", "가상", "임의", "테스트",
    }
)
ADNOMINAL_SUFFIXES = ("는", "은", "한", "된", "할", "던", "의", "을", "를", "고", "며", "나", "과", "와", "도", "만")


def is_plausible_korean_personal_name(candidate: str) -> bool:
    if candidate in NON_NAME_WORDS:
        return False
    if len(candidate) == 4:
        return candidate[:2] in DOUBLE_CHAR_SURNAMES and not candidate.endswith(ADNOMINAL_SUFFIXES)
    if candidate[0] not in SINGLE_CHAR_SURNAMES:
        return False
    if candidate.endswith(("을", "를")):
        return False
    if len(candidate) == 2 and candidate.endswith(ADNOMINAL_SUFFIXES):
        return False
    if len(candidate) == 3 and candidate.endswith(("있는", "없는", "되는", "하는", "같은", "다른", "모든", "가상의", "우리의", "교회의")):
        return False
    return True


def mask_sensitive(val: str) -> str:
    if len(val) <= 4:
        return val[0] + "*" * (len(val) - 1)
    return val[:3] + "***" + val[-2:]


def scan_file(file_path: str) -> list[tuple[int, str, str]]:
    findings: list[tuple[int, str, str]] = []
    try:
        with open(file_path, encoding="utf-8", errors="ignore") as f:
            for idx, line in enumerate(f, start=1):
                for m in RRN_RE.finditer(line):
                    findings.append((idx, "주민등록번호 의심 패턴", mask_sensitive(m.group(0))))
                for m in PHONE_RE.finditer(line):
                    findings.append((idx, "전화번호 패턴", mask_sensitive(m.group(0))))
                for m in EMAIL_RE.finditer(line):
                    findings.append((idx, "이메일 주소", mask_sensitive(m.group(0))))
                for m in COUNSELING_RE.finditer(line):
                    findings.append((idx, "심방, 상담 비공개 기록 키워드", m.group(0)))
                for m in NAMED_MEMBER_RE.finditer(line):
                    candidate_name, title = m.group(1), m.group(2)
                    if not is_plausible_korean_personal_name(candidate_name):
                        continue
                    findings.append(
                        (idx, f"미익명화 성도 호칭 의심 ({title})", f"{candidate_name[0]}*{candidate_name[-1]} {title}")
                    )
    except OSError as exc:
        findings.append((0, "파일 열람 오류", str(exc)))
    return findings


def audit_vault(root_dir: str) -> int:
    abs_target = os.path.abspath(root_dir)
    if not os.path.exists(abs_target):
        print(f"[오류] 지정한 경로를 찾을 수 없습니다: {root_dir}", file=sys.stderr)
        return 2

    all_hits: list[tuple[str, int, str, str]] = []
    if os.path.isfile(abs_target):
        rel = os.path.basename(abs_target)
        for line_no, kind, preview in scan_file(abs_target):
            all_hits.append((rel, line_no, kind, preview))
        total_files = 1
        skipped_dataless = 0
    else:
        total_files = 0
        skipped_dataless = 0
        stack = [abs_target]
        while stack:
            current = stack.pop()
            try:
                with os.scandir(current) as entries:
                    for entry in entries:
                        if entry.name.startswith(".") or entry.is_symlink():
                            continue
                        st = os.lstat(entry.path)
                        if stat.S_ISDIR(st.st_mode):
                            if entry.name not in SKIP_DIRS:
                                stack.append(entry.path)
                            continue
                        ext = os.path.splitext(entry.name)[1].lower()
                        if ext not in TEXT_EXTS:
                            continue
                        if getattr(st, "st_flags", 0) & SF_DATALESS:
                            skipped_dataless += 1
                            continue
                        total_files += 1
                        rel = os.path.relpath(entry.path, abs_target)
                        for line_no, kind, preview in scan_file(entry.path):
                            all_hits.append((rel, line_no, kind, preview))
            except OSError as exc:
                print(f"[경고] 폴더 열람 건너뜀 ({current}): {exc}")

    print(f"오프라인 점검 완료: 텍스트 문서 {total_files:,}개 확인 (클라우드 미다운로드 제외 {skipped_dataless:,}개)")
    if not all_hits:
        print("통과: 전화번호, 주민등록번호, 심방 및 상담 키워드, 실명 직분 패턴이 발견되지 않았습니다.")
        return 0

    print(f"\n[주의] 총 {len(all_hits)}건의 민감 정보 의심 항목이 발견되었습니다. AI 연결 전 비식별화하거나 폴더에서 분리하십시오:")
    for rel, line_no, kind, preview in all_hits:
        print(f"  - {rel}:{line_no} [{kind}] -> {preview}")
    return 1


if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("사용법: python3 scan-pastoral-pii.py <점검할_묵상노트_폴더_또는_파일>")
        sys.exit(2)
    sys.exit(audit_vault(sys.argv[1]))
