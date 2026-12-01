#!/usr/bin/env python3
"""
scan-pastoral-pii.py
AI에 로컬 묵상 폴더를 연결하기 전, 네트워크 전송 없이 내 컴퓨터 안에서 오프라인으로
성도 연락처, 주민등록번호, 이메일, 심방 및 상담 민감 문구, 미익명화 실명+직분 패턴을
사전 탐지하는 목회 개인정보 보호 스크립트
사용법: python3 scan-pastoral-pii.py <점검할_묵상노트_폴더>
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
COUNSELING_RE = re.compile(r"(?:심방\s*(?:기록|일지|보고|내용|메모)|상담\s*(?:기록|일지|내용|메모)|치리회|권징\s*안건|비공개\s*기도\s*제목)")
NAMED_MEMBER_RE = re.compile(
    r"(?<![가-힣A-Za-z0-9])([가-힣]{2,4})\s*(성도|집사|안수집사|권사|장로|구역장|순장|목자|형제|자매)(?:님)?"
)
SAFE_ANONYMIZED_NAMES = {
    "어떤", "어느", "익명", "한분", "모모", "누구", "우리", "동료", "선배", "후배",
    "성도", "집사", "권사", "장로", "청년", "교사", "담당", "새가족", "환우",
}


def mask_sensitive(val: str) -> str:
    if len(val) <= 4:
        return val[0] + "*" * (len(val) - 1)
    return val[:3] + "***" + val[-2:]


def scan_file(file_path: str, rel_path: str) -> list[tuple[int, str, str]]:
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
                    findings.append((idx, "심방·상담 비공개 기록 키워드", m.group(0)))
                for m in NAMED_MEMBER_RE.finditer(line):
                    candidate_name, title = m.group(1), m.group(2)
                    if candidate_name in SAFE_ANONYMIZED_NAMES or "OO" in candidate_name or "ㅇㅇ" in candidate_name:
                        continue
                    findings.append((idx, f"미익명화 성도 호칭 의심 ({title})", f"{candidate_name[0]}*{candidate_name[-1]} {title}"))
    except OSError as exc:
        findings.append((0, "파일 열람 오류", str(exc)))
    return findings


def audit_vault(root_dir: str) -> int:
    total_files = 0
    skipped_dataless = 0
    all_hits: list[tuple[str, int, str, str]] = []

    stack = [os.path.abspath(root_dir)]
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
                    rel = os.path.relpath(entry.path, root_dir)
                    for line_no, kind, preview in scan_file(entry.path, rel):
                        all_hits.append((rel, line_no, kind, preview))
        except OSError as exc:
            print(f"[경고] 폴더 열람 건너뜀 ({current}): {exc}")

    print(f"오프라인 점검 완료: 텍스트 문서 {total_files:,}개 확인 (클라우드 미다운로드 제외 {skipped_dataless:,}개)")
    if not all_hits:
        print("통과: 전화번호, 주민등록번호, 심방·상담 키워드, 실명 직분 패턴이 발견되지 않았습니다.")
        return 0

    print(f"\n[주의] 총 {len(all_hits)}건의 민감 정보 의심 항목이 발견되었습니다. AI 연결 전 비식별화하거나 폴더에서 분리하십시오:")
    for rel, line_no, kind, preview in all_hits:
        print(f"  - {rel}:{line_no} [{kind}] -> {preview}")
    return 1


if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("사용법: python3 scan-pastoral-pii.py <점검할_묵상노트_폴더>")
        sys.exit(2)
    sys.exit(audit_vault(sys.argv[1]))
