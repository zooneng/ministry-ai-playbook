# 원클릭 AI 학습 통합본 — 클라우드 잠금 깨짐 없는 읽기 전용 `SQLite` 및 `.jsonl` 원자적 동기화 허브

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

1. **보관할 자료 성격**: 읽기만 하는 대용량 원본 색인(예: 성경 사전, 설교예화 모음)과 직접 쓰고 고치는 개인 데이터(즐겨찾기, 설교 사용 이력, 직접 발굴한 예화, 묵상 메모)가 어떻게 나뉘나요?
2. **클라우드 백업 경로**: 개인 추가 데이터를 자동 백업해 둘 클라우드 폴더(`~/icloud/...` 또는 지정 백업 폴더) 경로를 확인하십시오.

---

## 2. `[필수 핵심]` 이중 저장 및 원자적 백업 설계 규칙

1. **클라우드 폴더 내부에 쓰기 가능한 `SQLite` 배치 금지**:
   - `WAL` 모드로 열리는 사용자 쓰기 DB(`hub.sqlite`)는 반드시 클라우드 동기화 대상 바깥의 OS 로컬 애플리케이션 데이터 경로(`~/Library/Application Support/<AppName>/` 등)에 생성합니다.
   - 클라우드 폴더 안에 있는 대용량 참조 색인(`.sqlite`)은 `file:<경로>?mode=ro` 읽기 전용 URI로만 열어 `-wal`, `-shm` 보조 파일이 클라우드 폴더에 생기지 않게 차단합니다.
2. **임시 파일 후 교체 방식의 `.jsonl` 미러링** (`Write-Then-Replace`):
   - 사용자가 새 예화나 묵상 노트를 추가, 수정, 삭제할 때마다 전체 사용자 레코드를 ID 오름차순으로 정렬해 `<파일명>.jsonl.tmp`에 먼저 기록하고 마지막에 `os.replace(tmp_path, target_path)`로 원자적 교체를 수행합니다.
   - 한 줄에 JSON 객체 하나씩(`JSON Lines`, `sort_keys=True`) 저장하면 다른 기기에서 동시에 수정이 일어나더라도 줄 단위로 쉽게 병합하거나 복구할 수 있습니다.
3. **샌드박스 환경 실제 홈 디렉터리 해석**:
   - 일부 보조 실행기 환경에서 `$HOME` 환경변수가 임시 격리 폴더를 가리킬 수 있으므로 macOS/Linux에서는 `pwd.getpwuid(os.getuid()).pw_dir`로 실제 계정 홈 경로를 안전하게 확인합니다.

====================================================================
[참조 원본 코드 및 규칙 모음]
====================================================================

### 참조 원본: `reference/cloud-safe-sqlite-mirror.py`

```python
#!/usr/bin/env python3
"""
cloud-safe-sqlite-mirror.py
대용량 참조 SQLite(읽기 전용)와 로컬 사용자 SQLite(WAL) 분리 연결 및
클라우드 폴더용 .jsonl 원자적 백업(Atomic Mirroring) 참조 구현
"""

from __future__ import annotations

import json
import os
import sqlite3
import sys
from pathlib import Path
from typing import Any, Dict, List


def resolve_local_app_data_dir(app_folder_name: str) -> Path:
    if sys.platform == "win32":
        local_app_data = os.environ.get("LOCALAPPDATA", "").strip()
        base = Path(local_app_data) if local_app_data else (Path.home() / "AppData" / "Local")
        return base / app_folder_name
    if sys.platform == "darwin":
        try:
            import pwd  # type: ignore[import-not-found]
            real_home = Path(pwd.getpwuid(os.getuid()).pw_dir)
        except Exception:
            real_home = Path.home()
        return real_home / "Library" / "Application Support" / app_folder_name
    xdg = os.environ.get("XDG_DATA_HOME", "").strip()
    return (Path(xdg) if xdg else (Path.home() / ".local" / "share")) / app_folder_name


def open_readonly_corpus_db(corpus_path: Path) -> sqlite3.Connection:
    if not corpus_path.is_file():
        raise FileNotFoundError(f"원본 색인 파일을 찾을 수 없습니다: {corpus_path}")
    uri = f"{corpus_path.resolve().as_uri()}?mode=ro"
    conn = sqlite3.connect(uri, uri=True, timeout=5.0)
    conn.execute("PRAGMA mmap_size = 268435456;")  # 256 MB
    conn.row_factory = sqlite3.Row
    return conn


def open_local_user_hub_db(app_folder_name: str = "MinistryStudyHub") -> sqlite3.Connection:
    db_dir = resolve_local_app_data_dir(app_folder_name)
    db_dir.mkdir(parents=True, exist_ok=True)
    db_path = db_dir / "hub.sqlite"

    conn = sqlite3.connect(str(db_path), timeout=5.0)
    conn.execute("PRAGMA journal_mode = WAL;")
    conn.execute("PRAGMA foreign_keys = ON;")
    conn.executescript(
        """
        CREATE TABLE IF NOT EXISTS custom_notes (
            seq INTEGER PRIMARY KEY AUTOINCREMENT,
            title TEXT NOT NULL,
            scripture TEXT NOT NULL DEFAULT '',
            tags_json TEXT NOT NULL DEFAULT '[]',
            body TEXT NOT NULL,
            updated_at TEXT NOT NULL DEFAULT (datetime('now', 'localtime'))
        );
        CREATE TABLE IF NOT EXISTS usage_history (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            seq INTEGER NOT NULL,
            used_date TEXT NOT NULL,
            department TEXT NOT NULL,
            sermon_title TEXT NOT NULL
        );
        """
    )
    conn.row_factory = sqlite3.Row
    return conn


def mirror_custom_notes_to_cloud_jsonl(
    conn: sqlite3.Connection, cloud_jsonl_path: Path
) -> int:
    if not cloud_jsonl_path.parent.is_dir():
        raise FileNotFoundError(
            f"클라우드 백업 대상 폴더가 존재하지 않습니다: {cloud_jsonl_path.parent}"
        )

    rows = conn.execute(
        "SELECT seq, title, scripture, tags_json, body, updated_at FROM custom_notes ORDER BY seq ASC"
    ).fetchall()

    tmp_path = cloud_jsonl_path.with_suffix(cloud_jsonl_path.suffix + ".tmp")
    with tmp_path.open("w", encoding="utf-8") as fh:
        for row in rows:
            record: Dict[str, Any] = {
                "seq": row["seq"],
                "title": row["title"],
                "scripture": row["scripture"],
                "tags": json.loads(row["tags_json"] or "[]"),
                "body": row["body"],
                "updated_at": row["updated_at"],
            }
            fh.write(json.dumps(record, ensure_ascii=False, sort_keys=True) + "\n")

    os.replace(tmp_path, cloud_jsonl_path)
    return len(rows)


def restore_notes_from_cloud_jsonl(
    conn: sqlite3.Connection, cloud_jsonl_path: Path
) -> int:
    if not cloud_jsonl_path.is_file():
        return 0
    records: List[Dict[str, Any]] = []
    for raw_line in cloud_jsonl_path.read_text(encoding="utf-8").splitlines():
        line = raw_line.strip()
        if line:
            records.append(json.loads(line))

    with conn:
        for rec in records:
            conn.execute(
                """
                INSERT INTO custom_notes (seq, title, scripture, tags_json, body, updated_at)
                VALUES (?, ?, ?, ?, ?, ?)
                ON CONFLICT(seq) DO UPDATE SET
                    title = excluded.title,
                    scripture = excluded.scripture,
                    tags_json = excluded.tags_json,
                    body = excluded.body,
                    updated_at = excluded.updated_at
                """,
                (
                    int(rec["seq"]),
                    str(rec["title"]),
                    str(rec.get("scripture", "")),
                    json.dumps(rec.get("tags", []), ensure_ascii=False),
                    str(rec["body"]),
                    str(rec.get("updated_at", "")),
                ),
            )
    return len(records)
```

====================================================================
[최종 완료 점검표]
====================================================================

구현된 데이터 저장 계층을 아래 5가지 기준으로 검증시키십시오.

```text
구현된 SQLite 분리 및 클라우드 백업 구조를 아래 5가지 기준으로 점검해 주세요.
1) 쓰기 작업이 일어나는 사용자 DB(hub.sqlite)가 iCloud나 드롭박스 동기화 폴더 바깥의 로컬 Application Support 경로에 저장되는가?
2) 클라우드 폴더 안의 대용량 참조 색인 DB를 열 때 읽기 전용(mode=ro)으로 연결하여 -wal, -shm 잠금 파일이 생성되지 않는가?
3) 사용자 노트를 클라우드 .jsonl 파일로 백업할 때 직접 덮어쓰지 않고 .tmp 임시 파일 작성 후 원자적 교체(os.replace)를 수행하는가?
4) 백업된 .jsonl 파일만으로 새 컴퓨터에서 사용자 노트를 100% 유실 없이 복원(restore_notes_from_cloud_jsonl)할 수 있는가?
5) 배포용 패키지나 공개 저장소에 개인의 실제 묵상 메모나 설교 사용 이력 데이터가 포함되지 않도록 분리되어 있는가?
```
~~~~~
