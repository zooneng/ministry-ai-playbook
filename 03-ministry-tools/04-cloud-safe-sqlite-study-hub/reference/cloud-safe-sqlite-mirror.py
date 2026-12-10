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
