#!/usr/bin/env python3
"""
check-nfd-filenames.py
클라우드 전용 파일을 내려받지 않고(Zero-Hydration) 폴더 내 '기타' 명칭 사용 여부와
macOS APFS 한글 자모 분리(NFD) 200바이트 초과 파일명을 점검하는 스크립트
사용법: python3 check-nfd-filenames.py <점검할_루트_폴더_또는_파일>
"""

import os
import stat
import sys
import unicodedata

SKIP_DIRS = {".git", "node_modules", "__pycache__", ".venv"}


def nfd_byte_len(name: str) -> int:
    return len(unicodedata.normalize("NFD", name).encode("utf-8"))


def audit_directory(root_path: str) -> int:
    abs_root = os.path.abspath(root_path)
    if not os.path.exists(abs_root):
        print(f"[오류] 지정한 경로를 찾을 수 없습니다: {root_path}", file=sys.stderr)
        return 2

    long_names: list[tuple[str, int]] = []
    gita_dirs: list[str] = []
    checked = 0

    if os.path.isfile(abs_root):
        checked = 1
        fname = os.path.basename(abs_root)
        b_len = nfd_byte_len(fname)
        if b_len > 200:
            long_names.append((unicodedata.normalize("NFC", fname), b_len))
    else:
        stack = [abs_root]
        while stack:
            current = stack.pop()
            try:
                with os.scandir(current) as entries:
                    for entry in entries:
                        if entry.name == ".DS_Store" or entry.is_symlink():
                            continue
                        checked += 1
                        rel = unicodedata.normalize("NFC", os.path.relpath(entry.path, abs_root))
                        b_len = nfd_byte_len(entry.name)
                        if b_len > 200:
                            long_names.append((rel, b_len))

                        st = os.lstat(entry.path)
                        if stat.S_ISDIR(st.st_mode) and entry.name not in SKIP_DIRS:
                            norm_name = unicodedata.normalize("NFC", entry.name)
                            if "기타" in norm_name:
                                gita_dirs.append(rel)
                            stack.append(entry.path)
            except OSError as exc:
                print(f"[경고] 열람 건너뜀 ({current}): {exc}")

    print(f"총 {checked:,}개 항목 메타데이터 점검 완료 (클라우드 다운로드 0바이트)")
    if gita_dirs:
        for gd in gita_dirs:
            print(f"[분류 위반] 모호한 '기타' 폴더 발견: {gd}")
    if long_names:
        for ln, size in long_names:
            print(f"[길이 초과] NFD {size}바이트 (>200B): {ln}")

    if gita_dirs or long_names:
        return 1
    print("점검 통과: 모든 파일명이 200바이트 이하이며 '기타' 폴더가 없습니다.")
    return 0


if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("사용법: python3 check-nfd-filenames.py <점검할_폴더_또는_파일_경로>")
        sys.exit(2)
    sys.exit(audit_directory(sys.argv[1]))
