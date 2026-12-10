# 원클릭 AI 학습 통합본 — macOS `Logos` 성경 소프트웨어 로컬 읽기 전용 `MCP` 연동 브리지

> **Created**: 2026-12-01 15:24 KST  
> **Last updated**: 2026-12-11 01:20 KST  
> **Modified by**: Gemini 4 Carbon (High), Antigravity  
> **Version**: 2.0.0  

## 10초 복사 안내 (홈페이지, 교적부, 사역 도구 설계도)

1. 바로 아래 회색 상자 **오른쪽 위의 네모 두 개 모양 복사 아이콘**을 한 번 누르십시오 (스마트폰과 PC 모두 상자 오른쪽 위에 복사 버튼이 나타납니다).
2. **무료 AI 제작 도구 사용자** (`Cursor`, `Antigravity`, `Claude Code`): 채팅창에 그대로 붙여넣으면 내 컴퓨터(맥 또는 윈도우)에 실제 작동하는 앱이나 홈페이지 파일로 만들어 줍니다.
3. **일반 웹 채팅 사용자** (`ChatGPT`, `Claude`, `Gemini` 웹사이트): 그냥 붙여넣으면 코드 글자만 출력될 수 있으니 붙여넣은 맨 끝에 **"코드만 보여 주지 말고 화면 미리보기로 바로 띄워 줘"** (`Canvas` 또는 `Artifacts`)라고 한 줄을 덧붙여 주십시오.

~~~~~text
[AI 전달용 시작 지시문]
아래에 포함된 [구현 명세서], [참조 원본 코드 및 규칙], [완료 점검표]를 모두 숙지한 뒤 우리 교회와 사역 환경에 맞게 적용해 주십시오.
1. 코드를 작성하거나 원고를 생성하기 전에 먼저 '사전 확인 질문' 항목을 저에게 한국어로 쉽게 물어봐 주십시오. 참조 코드가 macOS Native(Swift 등)인데 제가 윈도우(Windows) PC를 쓴다고 답하면 동일한 데이터베이스 설계와 보안 규칙을 윈도우 호환 기술(Electron, Tauri, 로컬 웹앱 등)로 자동 변환해 구현해 주십시오.
2. 제가 직접 알려 드리지 않은 교회 연혁, 연락처, 계좌번호, 성도 실명, 설교자 1인칭 개인 경험담은 절대 추측으로 지어내지 말고 빈칸 표시로 남겨 주십시오. 교적부나 홈페이지 예시를 만들 때도 가상의 인물 실명이나 실제로 전화를 걸 수 있는 임의 숫자 전화번호(010-XXXX-XXXX 등)는 단 1건도 넣지 말고 성도 0명 빈 상태 또는 010-****-**** 입력란으로 두십시오.
3. [필수 핵심] 보안 및 검증 장치는 임의로 생략하지 말고 모두 반영하며 작업이 끝나면 마지막 '완료 점검표' 5문항을 스스로 대조해 결과를 보고해 주십시오.

====================================================================
[구현 명세서]
====================================================================

## 1. 사전 확인 질문 (구현 전 사역자에게 먼저 질문할 것)

1. **운영체제 및 `Logos` 버전**: 현재 사용 중인 맥에 `Logos.app` (`v55` 이상 권장)이 설치되어 있고 로그인된 상태인가요?
2. **연결 대상 AI 도구**: `Antigravity`, `Claude Desktop`, `Claude Code`, `Cursor` 가운데 어느 도구의 `MCP` 설정 파일에 등록할까요?

---

## 2. `[필수 핵심]` 안전한 공식 인터페이스 및 읽기 전용 연결 규칙

1. **모든 `SQLite` 색인 연결 시 `mode=ro` 강제**:
   - 실행 중인 `Logos.app`의 `WAL` 데이터베이스 잠금을 절대 건드리거나 수정하지 않도록 모든 `sqlite3.connect` 호출에 반드시 `URI` 읽기 전용 모드(`file:<경로>?mode=ro`, `uri=True`)를 지정합니다.
   - 암호화된 유료 도서 본문 파일(`.logos4`)을 해독하려 시도하지 말고 비암호화 공식 카탈로그(`LibraryCatalog/catalog.db`), 원어 표제어 색인(`GlobalMilestoneIndex/milestones.db`), 개인 노트(`NotesToolManager/notestool.db`)만 조회합니다.
2. **`Logos` 고유 성경 권 번호 매핑 주의** (`40~60`번 결번 처리):
   - `Logos` 내부 데이터베이스는 구약을 `1~39`(창세기~말라기)로 매기지만 `40~60`번을 외경 영역으로 비워 두고 **마태복음을 `61`번부터 요한계시록 `87`번까지** 배정합니다. 단순 `1~66` 배열 인덱스로 계산하면 신약 권명이 전부 어긋나므로 반드시 `reference/logos-readonly-bridge.py`의 `LOGOS_BIBLE_BOOKS` 사전을 사용하십시오.
3. **시스템 클립보드 스냅샷 복원 및 공식 `URI` 열기**:
   - macOS `Replace with Passage (Logos)` 서비스 호출 시 기존 `generalPasteboard` 항목을 먼저 백업했다가 호출 직후 복원하여 사역자가 복사해 둔 텍스트가 날아가지 않게 보호합니다.
   - 특정 주석이나 원어 사전 본문 열람이 필요할 때는 `subprocess.run(["open", "logosres:..."])` 또는 `logos4:PassageGuide;ref=...` 공식 `URI`로 데스크톱 앱 해당 페이지를 직접 열어 줍니다.

====================================================================
[참조 원본 코드 및 규칙 모음]
====================================================================

### 참조 원본: `reference/logos-readonly-bridge.py`

```python
#!/usr/bin/env python3
"""
logos-readonly-bridge.py
macOS Logos Bible Software (v55+) 읽기 전용 SQLite 색인 연결,
내부 성경 권 번호(1~39, 61~87) 해독, 공식 URI 실행 참조 모듈
"""

from __future__ import annotations

import os
import sqlite3
import subprocess
import sys
import urllib.parse
from pathlib import Path
from typing import Dict, Final, List, Optional, Tuple

# Logos 내부 성경 번호: 1..39 구약, 40..60 외경 예약, 61..87 신약(마태~계시록)
LOGOS_BIBLE_BOOKS: Final[Dict[int, Tuple[str, str, str]]] = {
    1: ("Gen", "창세기", "창"), 2: ("Exod", "출애굽기", "출"), 3: ("Lev", "레위기", "레"),
    4: ("Num", "민수기", "민"), 5: ("Deut", "신명기", "신"), 6: ("Josh", "여호수아", "수"),
    7: ("Judg", "사사기", "삿"), 8: ("Ruth", "룻기", "룻"), 9: ("1Sam", "사무엘상", "삼상"),
    10: ("2Sam", "사무엘하", "삼하"), 11: ("1Kgs", "열왕기상", "왕상"), 12: ("2Kgs", "열왕기하", "왕하"),
    13: ("1Chr", "역대상", "대상"), 14: ("2Chr", "역대하", "대하"), 15: ("Ezra", "에스라", "스"),
    16: ("Neh", "느헤미야", "느"), 17: ("Esth", "에스더", "에"), 18: ("Job", "욥기", "욥"),
    19: ("Ps", "시편", "시"), 20: ("Prov", "잠언", "잠"), 21: ("Eccl", "전도서", "전"),
    22: ("Song", "아가", "아"), 23: ("Isa", "이사야", "사"), 24: ("Jer", "예레미야", "렘"),
    25: ("Lam", "예레미야애가", "애"), 26: ("Ezek", "에스겔", "겔"), 27: ("Dan", "다니엘", "단"),
    28: ("Hos", "호세아", "호"), 29: ("Joel", "요엘", "욜"), 30: ("Amos", "아모스", "암"),
    31: ("Obad", "오바댜", "옵"), 32: ("Jonah", "요나", "욘"), 33: ("Mic", "미가", "미"),
    34: ("Nah", "나훔", "나"), 35: ("Hab", "하박국", "합"), 36: ("Zeph", "스바냐", "습"),
    37: ("Hag", "학개", "학"), 38: ("Zech", "스가랴", "슥"), 39: ("Mal", "말라기", "말"),
    61: ("Matt", "마태복음", "마"), 62: ("Mark", "마가복음", "막"), 63: ("Luke", "누가복음", "눅"),
    64: ("John", "요한복음", "요"), 65: ("Acts", "사도행전", "행"), 66: ("Rom", "로마서", "롬"),
    67: ("1Cor", "고린도전서", "고전"), 68: ("2Cor", "고린도후서", "고후"), 69: ("Gal", "갈라디아서", "갈"),
    70: ("Eph", "에베소서", "엡"), 71: ("Phil", "빌립보서", "빌"), 72: ("Col", "골로새서", "골"),
    73: ("1Thess", "데살로니가전서", "살전"), 74: ("2Thess", "데살로니가후서", "살후"),
    75: ("1Tim", "디모데전서", "딤전"), 76: ("2Tim", "디모데후서", "딤후"), 77: ("Titus", "디도서", "딛"),
    78: ("Phlm", "빌레몬서", "몬"), 79: ("Heb", "히브리서", "히"), 80: ("Jas", "야고보서", "약"),
    81: ("1Pet", "베드로전서", "벧전"), 82: ("2Pet", "베드로후서", "벧후"), 83: ("1John", "요한일서", "요일"),
    84: ("2John", "요한이서", "요이"), 85: ("3John", "요한삼서", "요삼"), 86: ("Jude", "유다서", "유"),
    87: ("Rev", "요한계시록", "계"),
}


def connect_logos_db_readonly(db_path: Path) -> sqlite3.Connection:
    if not db_path.is_file():
        raise FileNotFoundError(f"Logos 색인 파일을 찾지 못했습니다: {db_path}")
    uri = f"{db_path.resolve().as_uri()}?mode=ro"
    conn = sqlite3.connect(uri, uri=True, timeout=3.0)
    conn.row_factory = sqlite3.Row
    return conn


def discover_logos_catalog_db() -> Optional[Path]:
    candidate_roots: List[Path] = []
    if sys.platform == "win32":
        local_app_data = os.environ.get("LOCALAPPDATA", "").strip()
        win_base = Path(local_app_data) if local_app_data else (Path.home() / "AppData" / "Local")
        candidate_roots.extend([win_base / "Logos" / "Data", win_base / "Logos4" / "Data"])
    else:
        candidate_roots.extend(
            [
                Path.home() / "Library/Application Support/Logos4/Data",
                Path.home() / "Library/Application Support/Logos/Data",
            ]
        )
    for support_root in candidate_roots:
        if support_root.is_dir():
            matches = sorted(support_root.glob("*/LibraryCatalog/catalog.db"))
            if matches:
                return matches[0]
    return None


def search_owned_commentaries(keyword: str, limit: int = 20) -> List[Dict[str, str]]:
    catalog = discover_logos_catalog_db()
    if not catalog:
        return []
    with connect_logos_db_readonly(catalog) as conn:
        rows = conn.execute(
            """
            SELECT ResourceId, Title, Authors, AbbreviatedTitle
            FROM Records
            WHERE Availability >= 1
              AND (Type LIKE '%Bible Commentary%' OR Title LIKE ? OR Series LIKE ?)
            ORDER BY UserRating DESC, Title ASC
            LIMIT ?
            """,
            (f"%{keyword}%", f"%{keyword}%", limit),
        ).fetchall()
    return [
        {
            "resource_id": str(r["ResourceId"] or ""),
            "title": str(r["Title"] or ""),
            "authors": str(r["Authors"] or ""),
        }
        for r in rows
    ]


def open_logos_passage_guide(osis_ref: str) -> None:
    cleaned = osis_ref.strip()
    if not cleaned or len(cleaned) > 40 or not all(
        ch.isalnum() or ch in ".: -" for ch in cleaned
    ):
        raise ValueError("유효하지 않은 성경 장절 참조 형식입니다.")
    safe_ref = urllib.parse.quote(cleaned)
    target_uri = f"logos4:PassageGuide;ref=Bible.{safe_ref}"
    if sys.platform == "win32":
        startfile = getattr(os, "startfile", None)
        if callable(startfile):
            startfile(target_uri)
            return
    opener = "open" if sys.platform == "darwin" else "xdg-open"
    cmd = [opener, "--", target_uri] if opener == "open" else [opener, target_uri]
    subprocess.run(cmd, check=True)
```

====================================================================
[최종 완료 점검표]
====================================================================

구현된 `Logos MCP` 서버를 아래 5가지 안전 기준으로 점검시키십시오.

```text
구현된 Logos MCP 연동 모듈을 아래 5가지 기준으로 점검해 주세요.
1) 모든 SQLite 연결이 예외 없이 읽기 전용 URI(mode=ro)로 열려 실행 중인 Logos.app 데이터베이스를 절대 수정하지 않는가?
2) 암호화된 유료 도서 본문을 우회 해독하려 하지 않고 공식 카탈로그, 표제어 색인, 공식 macOS 서비스만 사용하는가?
3) 신약 성경 권 번호를 해독할 때 40~60번 결번을 반영하여 61번(마태복음)~87번(요한계시록)으로 정확히 매핑했는가?
4) 성경 본문 서비스 호출 전후에 사용자의 기존 시스템 클립보드 내용이 훼손되지 않고 그대로 복원되는가?
5) Logos가 설치되지 않은 컴퓨터에서 실행했을 때 프로그램이 비정상 종료되지 않고 친절한 안내 메시지를 반환하는가?
```
~~~~~
