# 원클릭 AI 학습 통합본 — 내 설교 말투 추출 및 개인정보 안전 묵상 노트 금고

> **Created**: 2026-12-01 15:24 KST  
> **Last updated**: 2026-12-11 01:20 KST  
> **Modified by**: Gemini 4 Carbon (High), Antigravity  
> **Version**: 2.0.0  

## 10초 복사 안내 (프로그램 설치 필요 없음 — 웹 채팅 즉시 실행형)

1. 바로 아래 회색 상자 **오른쪽 위의 네모 두 개 모양 복사 아이콘**을 한 번 누르십시오 (스마트폰과 PC 모두 상자 오른쪽 위에 복사 버튼이 나타납니다).
2. 평소 쓰시는 **`ChatGPT`, `Claude`, `Gemini` 채팅창** (또는 맞춤 지침창)을 열고 그대로 붙여넣은 뒤 엔터를 누르면 AI가 먼저 사역 환경 질문을 드립니다.

~~~~~text
[AI 전달용 시작 지시문]
아래에 포함된 [구현 명세서], [참조 원본 코드 및 규칙], [완료 점검표]를 모두 숙지한 뒤 우리 교회와 사역 환경에 맞게 적용해 주십시오.
1. 코드를 작성하거나 원고를 생성하기 전에 먼저 '사전 확인 질문' 항목을 저에게 한국어로 쉽게 물어봐 주십시오. 참조 코드가 macOS Native(Swift 등)인데 제가 윈도우(Windows) PC를 쓴다고 답하면 동일한 데이터베이스 설계와 보안 규칙을 윈도우 호환 기술(Electron, Tauri, 로컬 웹앱 등)로 자동 변환해 구현해 주십시오.
2. 제가 직접 알려 드리지 않은 교회 연혁, 연락처, 계좌번호, 성도 실명, 설교자 1인칭 개인 경험담은 절대 추측으로 지어내지 말고 빈칸 표시로 남겨 주십시오. 교적부나 홈페이지 예시를 만들 때도 가상의 인물 실명이나 실제로 전화를 걸 수 있는 임의 숫자 전화번호(010-XXXX-XXXX 등)는 단 1건도 넣지 말고 성도 0명 빈 상태 또는 010-****-**** 입력란으로 두십시오.
3. [필수 핵심] 보안 및 검증 장치는 임의로 생략하지 말고 모두 반영하며 작업이 끝나면 마지막 '완료 점검표' 5문항을 스스로 대조해 결과를 보고해 주십시오.

====================================================================
[구현 명세서]
====================================================================

## 1. 사전 확인 질문 (문체 추출 및 노트 폴더 구성 전 사역자에게 먼저 질문할 것)

1. **주 사용 환경 확인**: ① 웹 브라우저 채팅창(`ChatGPT`, `Claude`, `Gemini` 웹사이트)에서 텍스트를 붙여넣어 쓰시나요, 아니면 ② 컴퓨터에 설치된 데스크톱 앱(`Claude` 프로젝트 폴더 연결, `ChatGPT` `Codex`, 코딩 도구)으로 로컬 폴더를 직접 연결해 쓰시나요?
2. **순수 자작 원고 준비 여부**: AI 도움 없이 사역자님께서 직접 집필하신 설교 원고나 목회 칼럼 `5편`에서 `10편`을 제공해 주실 수 있나요? AI가 초안을 잡았던 원고가 섞이면 AI 문체가 다시 학습되므로 순수 자작 원고만 골라 주십시오.
3. **목회 비밀 제외 확인**: 전달하실 원고나 연결하실 폴더 안에 성도 실명, 전화번호, 심방 일지, 목회 상담 메모, 당회 및 제직회 민감 안건이 단 한 건도 들어 있지 않은지 확인하셨나요?

---

## 2. `[필수 핵심]` 5대 목회 보안 및 개인 맥락 축적 원칙

1. **목회 비밀 및 성도 개인정보 반입 절대 금지**:
   - 심방 기록, 성도 개인 및 가족 상담 내용, 실명이 포함된 중보기도 제목, 주민등록번호, 연락처, 계좌번호, 교회 치리 및 인사 관련 비공개 회의록은 어떤 경우에도 AI 폴더나 채팅창에 넣지 않습니다.
   - 설교 구상용 일상 메모에 성도와의 일화를 적을 때도 실명과 직분, 특정 가능한 가족 정황을 모두 빼고 교훈 주제만 익명 단상으로 기록합니다.
   - 로컬 폴더를 연결하기 전 `reference/scan-pastoral-pii.py` 스크립트로 성도 호칭 결합 실명과 연락처 포함 여부를 오프라인에서 먼저 점검합니다.
2. **불변 `01_원본/`과 원자적 `02_노트/` 폴더 이원화**:
   - 최상위 `내_묵상노트/` 폴더 아래 **`01_원본/`**과 **`02_노트/`** 두 폴더만 만듭니다.
   - `01_원본/`에는 과거 설교문, 신학 서적 독서 필기, 개인 묵상 메모, 혼자 걸으며 녹음한 설교 구상 전사본을 보관하며 **AI는 `01_원본/`을 읽기만 할 뿐 절대 수정하거나 삭제하지 못하게 차단**합니다.
   - `02_노트/` 안에는 하위 폴더를 미리 잘게 나누지 않고 노트 파일 하나에 **신학 개념 하나, 본문 해석 결정 하나, 일상 관찰 단상 하나**만 담습니다. 이미 같은 주제의 노트가 있으면 새 파일을 만들지 않고 기존 노트에 날짜와 함께 덧붙입니다.
3. **순수 자작 원고 기반 2트랙 설교 문체 프로필 구축**:
   - 사역자가 제공한 순수 자작 원고 5편에서 10편을 분석하여 `00_내_설교문체_프로필.md`를 생성합니다.
   - 프로필에는 ① **반드시 살려야 할 고유 강점 4가지**(평균 문장 길이, 도입부를 여는 방식, 질문과 평서문의 비율, 성경 인물을 묘사하는 시선)와 ② **초안에서 덜어낼 습관**(반복되는 접속어, 불필요한 부연 설명 등)을 구체적 예시 문장과 함께 적습니다.
   - 사역자가 AI 초안을 고치며 *"이 표현은 내 말투와 다르다"*고 지적할 때마다 바꾼 결과만 남기지 말고 **왜 어색했는지 수정 사유**를 문체 프로필 하단에 한 줄씩 추가합니다.
4. **`00_목차_색인.md` 단계적 탐색 및 참조 노트 출처 의무 표기**:
   - 노트가 수백 개로 늘어나도 컨텍스트 한계에 걸리지 않도록 직관적인 파일명(`요나4장_하나님의아끼심.md`, `칼빈_이중은혜_독서노트.md`)을 지정하고 본문 안 연관 주제는 이중 대괄호(`[[칼빈_이중은혜_독서노트]]`)로 연결합니다.
   - `02_노트/00_목차_색인.md`에 성경 권별, 교리 주제별, 일상 예화 소재별 목록을 유지하여 AI가 전체 파일을 다 열지 않고 목차와 링크만 따라가 필요한 노트만 읽게 합니다.
   - AI가 설교 준비나 질문에 답할 때는 답변 끝에 **`[참조한 내 노트: 파일명1, 파일명2]`**를 반드시 적게 하여 내 실제 기록에 근거한 답변인지 AI가 임의로 지어낸 내용인지 즉시 판별합니다.
5. **작업 종료 시 의사결정 및 묵상 갈무리 습관**:
   - 성경 본문 연구나 독서 정리를 마칠 때마다 사역자가 *"오늘 확정한 해석 방향과 그렇게 판단한 근거, 헷갈렸던 난제, 수정한 표현 이유를 노트로 정리해 줘"*라고 지시하면 `02_노트/`에 저장하고 `00_목차_색인.md`를 함께 갱신합니다.
   - AI가 요약한 노트는 사역자가 한 번 눈으로 읽어 사역자가 하지 않은 판단이 섞이지 않았는지 확인합니다.

---

## 3. `[선택 확장]` 혼자 떠올린 설교 단상 음성 기록 연동

- 운전 중이나 산책 중에 떠오른 설교 도입부 장면, 성경 본문 묵상, 독서 감상을 스마트폰 기본 녹음기로 녹음한 뒤 텍스트로 변환해 `01_원본/`에 텍스트 파일로 넣어 두고 핵심 통찰과 예화 씨앗만 `02_노트/`로 추출하게 할 수 있습니다. 단, 타인이 동석한 회의나 성도와의 통화 및 심방 대화 녹음은 절대 포함하지 않습니다.

====================================================================
[참조 원본 코드 및 규칙 모음]
====================================================================

### 참조 원본: `reference/scan-pastoral-pii.py`

```python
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
```

### 참조 원본: `reference/vault-agents-and-voice-guide.md`

````markdown
# [복사용 시스템 프롬프트 및 폴더 지침] 설교 문체 추출과 묵상 노트 금고

## 1. 로컬 폴더 연결용 `AGENTS.md` 표준 템플릿 (`내_묵상노트/AGENTS.md`)

데스크톱 앱(`ChatGPT` `Codex`, `Claude` 데스크톱 프로젝트 폴더, `Antigravity`, `Claude Code`)을 쓰실 때는 `내_묵상노트/` 최상위 폴더에 아래 내용을 `AGENTS.md` 파일로 저장해 두십시오.

```markdown
# 내 묵상 노트 금고 운영 규칙

1. 원본 보호: `01_원본/` 폴더 안의 파일은 읽기만 하고 절대 수정하거나 삭제하지 마.
2. 목회 비밀 차단: 만약 문서 안에 성도 실명, 전화번호, 심방 및 상담 내용으로 보이는 민감 정보가 발견되면 요약을 멈추고 즉시 나에게 알려 줘.
3. 단일 주제 원칙: `02_노트/`에는 파일 하나당 신학 개념 하나, 본문 해석 결정 하나, 일상 관찰 단상 하나만 적어. 이미 있는 주제면 새 파일을 만들지 말고 기존 노트에 날짜와 함께 덧붙여.
4. 목차와 링크 유지: 노트를 새로 만들거나 갱신할 때마다 `02_노트/00_목차_색인.md`에 성경 구절과 주제를 등록하고 연관 노트는 `[[노트파일명]]`으로 이어 줘.
5. 설교 문체 준수: 초안이나 예화 연결 문장을 쓸 때는 항상 `00_내_설교문체_프로필.md`를 먼저 읽고 내 평소 문장 호흡을 따라 써.
6. 출처 투명성: 내 질문에 답하거나 초안을 도울 때는 답변 맨 아래에 실제로 읽은 `02_노트/` 파일 이름을 `[참조한 내 노트: ...]` 형식으로 정확히 밝혀 줘. 확인된 내 경험 노트가 없으면 절대 1인칭 일화를 지어내지 말고 `[설교자 개인 경험 나눔 자리]`로 비워 둬.
```

---

## 2. 과거 자작 설교문 5~10편으로 고유 말투 추출하는 프롬프트

AI 도움 없이 직접 쓰신 과거 설교 원고 5편에서 10편을 채팅창에 올리거나 `01_원본/`에 넣은 뒤 아래 지시문을 실행하십시오.

```text
지금 전달한 설교 원고들은 AI 도움 없이 내가 직접 작성한 순수 원고입니다.
이 원고들을 정밀하게 비교 분석해서 앞으로 AI가 내 초안을 도울 때 읽을 `00_내_설교문체_프로필.md` 문서를 작성해 주세요.

반드시 아래 항목을 실제 내 원고 속 예시 문장과 함께 정리해 주세요.
1) 꼭 보존해야 할 나만의 강점 4가지:
   - 도입부를 여는 방식(일상 장면, 질문, 본문 배경 등)
   - 평균 문장 길이와 호흡, 자주 쓰는 자연스러운 서술어
   - 평서문, 질문형 문장, 감탄문의 사용 비율과 어조(하십시오체, 해요체 등)
   - 성경 속 인물과 회중("우리")을 대하는 목회적 시선
2) 초안 다듬을 때 주의할 내 글쓰기 습관 3가지:
   - 무의식중에 자주 반복하는 접속어나 구두점 습관
   - 설명이 길어지거나 같은 말을 반복하는 구간 패턴
   - 결론을 맺을 때 자주 쓰는 흐름과 보완점
3) 내 원고에서 절대 쓰지 않는 어색한 AI 상투어 및 금지 표현 목록
```

---

## 3. 연구 및 독서 세션 종료 시 10초 갈무리 프롬프트

AI와 성경 본문 연구나 신학 서적 정리를 마칠 때마다 창을 닫기 직전에 아래 문장을 입력하십시오.

```text
오늘 우리가 나눈 본문 연구와 대화 가운데 앞으로 다시 꺼내 쓸 가치가 있는 알맹이만 노트로 정리해 주세요.
1) 오늘 확정한 핵심 해석 방향과 다른 견해 대신 이 해석을 택한 성경적 근거
2) 연구 도중 헷갈렸거나 추가로 확인한 원어 및 문맥 질문
3) 네가 써 준 문장 중 내가 어색하다고 고친 부분과 내가 싫어했던 이유(문체 프로필에 한 줄 추가용)
단, 내가 하지 않은 판단을 네 추측으로 섞어 적지 말고 내 생각과 주석 출처를 명확히 구분해 적어 주세요.
```
````

====================================================================
[최종 완료 점검표]
====================================================================

문체 프로필 생성이나 묵상 노트 정리를 마친 뒤 아래 5가지 문항을 AI에게 점검시키십시오.

```text
방금 구성한 설교 문체 프로필과 묵상 노트를 아래 5가지 기준으로 점검해 주세요.
1) 폴더나 노트 안에 성도 실명, 연락처, 심방 및 상담 비밀, 비공개 기도 제목이 단 한 건도 포함되어 있지 않은가?
2) `01_원본/` 폴더의 원본 문서들을 AI가 임의로 수정하거나 덮어쓰지 않고 읽기 전용으로만 참조했는가?
3) 문체 프로필 추출 시 AI가 초안을 잡았던 원고를 빼고 사역자 본인의 순수 자작 원고에서만 강점과 습관을 도출했는가?
4) `02_노트/`의 파일 하나에 한 가지 개념이나 단상만 담겼으며 `00_목차_색인.md`에 성경 구절과 주제가 누락 없이 연결되었는가?
5) 답변 하단에 실제로 읽은 내 노트 파일 이름을 밝혀 내 실제 기록과 AI 추론이 명확히 구분되는가?
```
~~~~~
