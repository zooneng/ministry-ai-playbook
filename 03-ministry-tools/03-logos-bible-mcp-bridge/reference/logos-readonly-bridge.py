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
