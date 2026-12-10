#!/usr/bin/env python3
"""
build-copy-packs.py
각 기능 모듈 폴더의 ai-blueprint.md, reference/*, templates/* (존재 시), checklist.md를 하나로 묶어
스마트폰과 PC 어디서든 GitHub 본문 상자의 [복사 아이콘] 한 번만 눌러 AI에 붙여넣을 수 있는
원클릭 통합 파일(copy-to-ai.md)을 자동 생성하고 각 모듈 README.md의 링크를 연결하는 스크립트
"""

from __future__ import annotations

import re
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parent.parent
DOMAIN_DIRS = (
    "01-church-website",
    "02-sermon-and-study",
    "03-ministry-tools",
    "04-ai-governance",
    "05-pastoral-directory",
)

CHAT_DIRECT_DOMAINS = frozenset({"02-sermon-and-study", "04-ai-governance"})

EXT_TO_LANG = {
    ".sql": "sql",
    ".ts": "ts",
    ".tsx": "tsx",
    ".js": "js",
    ".mjs": "js",
    ".py": "python",
    ".swift": "swift",
    ".json": "json",
    ".md": "markdown",
    ".html": "html",
    ".css": "css",
}


def strip_top_h1_and_meta(md_text: str) -> tuple[str, str]:
    lines = md_text.splitlines()
    title = ""
    idx = 0
    if idx < len(lines) and lines[idx].startswith("# "):
        title = lines[idx][2:].strip()
        idx += 1
    while idx < len(lines) and (lines[idx].strip() == "" or lines[idx].startswith("> **")):
        idx += 1
    return title, "\n".join(lines[idx:]).strip()


def localize_checklist_if_english(chk_path: Path, ko_module_title: str) -> None:
    raw = chk_path.read_text(encoding="utf-8")
    if not raw.startswith("# Pre-Launch Verification Checklist"):
        return
    _, body = strip_top_h1_and_meta(raw)
    body = re.sub(
        r"^Copy the prompt below[^\n]*\n+",
        "배포 또는 적용을 마친 뒤 아래 문구를 그대로 복사해 AI에게 최종 점검을 지시하십시오.\n\n",
        body,
    )
    localized = (
        f"# 배포 전 최종 점검표 — {ko_module_title}\n\n"
        "> **Created**: 2026-11-29 23:50 KST  \n"
        "> **Last updated**: 2026-12-11 01:20 KST  \n"
        "> **Modified by**: Gemini 4 Carbon (High), Antigravity  \n"
        "> **Version**: 2.0.0  \n\n"
        f"{body}\n"
    )
    chk_path.write_text(localized, encoding="utf-8")


def ensure_clickable_copy_link_in_readme(readme_p: Path) -> None:
    raw = readme_p.read_text(encoding="utf-8")
    if "(copy-to-ai.md)" in raw:
        return
    updated = re.sub(
        r"\*\*`copy-to-ai\.md`\*\*",
        "[**`copy-to-ai.md` 바로 열어서 복사하기**](copy-to-ai.md)",
        raw,
    )
    if updated != raw:
        readme_p.write_text(updated, encoding="utf-8")


def collect_fenced_files(folder: Path, rel_prefix: str) -> list[str]:
    sections: list[str] = []
    if not folder.is_dir():
        return sections
    for fpath in sorted(folder.iterdir()):
        if not fpath.is_file() or fpath.name.startswith("."):
            continue
        lang = EXT_TO_LANG.get(fpath.suffix.lower(), "text")
        content = fpath.read_text(encoding="utf-8").rstrip()
        content = content.replace("~~~", "```")
        fence = "````" if "```" in content else "```"
        sections.append(
            f"### 참조 원본: `{rel_prefix}/{fpath.name}`\n\n"
            f"{fence}{lang}\n{content}\n{fence}"
        )
    return sections


def build_module_copy_pack(mod_dir: Path, domain_name: str) -> None:
    readme_p = mod_dir / "README.md"
    blueprint_p = mod_dir / "ai-blueprint.md"
    checklist_p = mod_dir / "checklist.md"

    if not (readme_p.is_file() and blueprint_p.is_file() and checklist_p.is_file()):
        return

    ensure_clickable_copy_link_in_readme(readme_p)

    ko_title, _ = strip_top_h1_and_meta(readme_p.read_text(encoding="utf-8"))
    ko_short = ko_title.split("—", 1)[-1].strip() if "—" in ko_title else ko_title
    localize_checklist_if_english(checklist_p, ko_short)

    _, blueprint_body = strip_top_h1_and_meta(blueprint_p.read_text(encoding="utf-8"))
    _, checklist_body = strip_top_h1_and_meta(checklist_p.read_text(encoding="utf-8"))
    blueprint_body = blueprint_body.replace("~~~", "```")
    checklist_body = checklist_body.replace("~~~", "```")

    ref_sections = collect_fenced_files(mod_dir / "reference", "reference")
    ref_sections.extend(collect_fenced_files(mod_dir / "templates", "templates"))
    refs_joined = "\n\n".join(ref_sections)

    if domain_name in CHAT_DIRECT_DOMAINS:
        usage_guide = (
            "## 10초 복사 안내 (프로그램 설치 필요 없음 — 웹 채팅 즉시 실행형)\n\n"
            "1. 바로 아래 회색 상자 **오른쪽 위의 네모 두 개 모양 복사 아이콘**을 한 번 누르십시오 (스마트폰과 PC 모두 상자 오른쪽 위에 복사 버튼이 나타납니다).\n"
            "2. 평소 쓰시는 **`ChatGPT`, `Claude`, `Gemini` 채팅창** (또는 맞춤 지침창)을 열고 그대로 붙여넣은 뒤 엔터를 누르면 AI가 먼저 사역 환경 질문을 드립니다.\n"
        )
    else:
        usage_guide = (
            "## 10초 복사 안내 (홈페이지, 교적부, 사역 도구 설계도)\n\n"
            "1. 바로 아래 회색 상자 **오른쪽 위의 네모 두 개 모양 복사 아이콘**을 한 번 누르십시오 (스마트폰과 PC 모두 상자 오른쪽 위에 복사 버튼이 나타납니다).\n"
            "2. **무료 AI 제작 도구 사용자** (`Cursor`, `Antigravity`, `Claude Code`): 채팅창에 그대로 붙여넣으면 내 컴퓨터(맥 또는 윈도우)에 실제 작동하는 앱이나 홈페이지 파일로 만들어 줍니다.\n"
            '3. **일반 웹 채팅 사용자** (`ChatGPT`, `Claude`, `Gemini` 웹사이트): 그냥 붙여넣으면 코드 글자만 출력될 수 있으니 붙여넣은 맨 끝에 **"코드만 보여 주지 말고 화면 미리보기로 바로 띄워 줘"** (`Canvas` 또는 `Artifacts`)라고 한 줄을 덧붙여 주십시오.\n'
        )

    prompt_payload = (
        "[AI 전달용 시작 지시문]\n"
        "아래에 포함된 [구현 명세서], [참조 원본 코드 및 규칙], [완료 점검표]를 모두 숙지한 뒤 우리 교회와 사역 환경에 맞게 적용해 주십시오.\n"
        "1. 코드를 작성하거나 원고를 생성하기 전에 먼저 '사전 확인 질문' 항목을 저에게 한국어로 쉽게 물어봐 주십시오. 참조 코드가 macOS Native(Swift 등)인데 제가 윈도우(Windows) PC를 쓴다고 답하면 동일한 데이터베이스 설계와 보안 규칙을 윈도우 호환 기술(Electron, Tauri, 로컬 웹앱 등)로 자동 변환해 구현해 주십시오.\n"
        "2. 제가 직접 알려 드리지 않은 교회 연혁, 연락처, 계좌번호, 성도 실명, 설교자 1인칭 개인 경험담은 절대 추측으로 지어내지 말고 빈칸 표시로 남겨 주십시오. 교적부나 홈페이지 예시를 만들 때도 가상의 인물 실명이나 실제로 전화를 걸 수 있는 임의 숫자 전화번호(010-XXXX-XXXX 등)는 단 1건도 넣지 말고 성도 0명 빈 상태 또는 010-****-**** 입력란으로 두십시오.\n"
        "3. [필수 핵심] 보안 및 검증 장치는 임의로 생략하지 말고 모두 반영하며 작업이 끝나면 마지막 '완료 점검표' 5문항을 스스로 대조해 결과를 보고해 주십시오.\n\n"
        "====================================================================\n"
        "[구현 명세서]\n"
        "====================================================================\n\n"
        f"{blueprint_body}\n\n"
        "====================================================================\n"
        "[참조 원본 코드 및 규칙 모음]\n"
        "====================================================================\n\n"
        f"{refs_joined}\n\n"
        "====================================================================\n"
        "[최종 완료 점검표]\n"
        "====================================================================\n\n"
        f"{checklist_body}"
    )

    output = (
        f"# 원클릭 AI 학습 통합본 — {ko_short}\n\n"
        "> **Created**: 2026-12-01 15:24 KST  \n"
        "> **Last updated**: 2026-12-11 01:20 KST  \n"
        "> **Modified by**: Gemini 4 Carbon (High), Antigravity  \n"
        "> **Version**: 2.0.0  \n\n"
        f"{usage_guide}\n"
        "~~~~~text\n"
        f"{prompt_payload}\n"
        "~~~~~\n"
    )

    (mod_dir / "copy-to-ai.md").write_text(output, encoding="utf-8")


def main() -> None:
    built = 0
    for dom in DOMAIN_DIRS:
        dom_path = REPO_ROOT / dom
        if not dom_path.is_dir():
            continue
        for sub in sorted(dom_path.iterdir()):
            if sub.is_dir() and not sub.name.startswith("."):
                build_module_copy_pack(sub, dom)
                if (sub / "copy-to-ai.md").is_file():
                    built += 1
    print(f"Generated {built} copy-to-ai.md bundles across {len(DOMAIN_DIRS)} domains.")


if __name__ == "__main__":
    main()
