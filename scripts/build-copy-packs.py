#!/usr/bin/env python3
"""
build-copy-packs.py
각 기능 모듈 폴더의 ai-blueprint.md, reference/*, checklist.md를 하나로 묶어
ChatGPT / Claude / Gemini 웹 채팅 사용자가 파일 하나만 복사해 바로 붙여넣을 수 있는
원클릭 통합 파일(copy-to-ai.md)을 자동 생성하는 스크립트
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
        "> **Last updated**: 2026-12-01 15:24 KST  \n"
        "> **Modified by**: Gemini 4 Carbon (High), Antigravity  \n"
        "> **Version**: 2.0.0  \n\n"
        f"{body}\n"
    )
    chk_path.write_text(localized, encoding="utf-8")


def build_module_copy_pack(mod_dir: Path) -> None:
    readme_p = mod_dir / "README.md"
    blueprint_p = mod_dir / "ai-blueprint.md"
    checklist_p = mod_dir / "checklist.md"
    ref_dir = mod_dir / "reference"

    if not (readme_p.is_file() and blueprint_p.is_file() and checklist_p.is_file()):
        return

    ko_title, _ = strip_top_h1_and_meta(readme_p.read_text(encoding="utf-8"))
    ko_short = ko_title.split("—", 1)[-1].strip() if "—" in ko_title else ko_title
    localize_checklist_if_english(checklist_p, ko_short)

    _, blueprint_body = strip_top_h1_and_meta(blueprint_p.read_text(encoding="utf-8"))
    _, checklist_body = strip_top_h1_and_meta(checklist_p.read_text(encoding="utf-8"))

    ref_sections: list[str] = []
    if ref_dir.is_dir():
        for ref_file in sorted(ref_dir.iterdir()):
            if not ref_file.is_file() or ref_file.name.startswith("."):
                continue
            lang = EXT_TO_LANG.get(ref_file.suffix.lower(), "text")
            ref_content = ref_file.read_text(encoding="utf-8").rstrip()
            fence = "````" if "```" in ref_content else "```"
            ref_sections.append(
                f"### 참조 원본: `reference/{ref_file.name}`\n\n"
                f"{fence}{lang}\n{ref_content}\n{fence}"
            )

    refs_joined = "\n\n".join(ref_sections)

    output = (
        f"# 원클릭 AI 학습 통합본 — {ko_short}\n\n"
        "> **Created**: 2026-12-01 15:24 KST  \n"
        "> **Last updated**: 2026-12-01 15:24 KST  \n"
        "> **Modified by**: Gemini 4 Carbon (High), Antigravity  \n"
        "> **Version**: 1.0.0  \n\n"
        "> **사용 안내**: `ChatGPT`, `Claude`, `Gemini` 웹 채팅 사용자는 `GitHub` 우측 상단의 **복사 아이콘** (`Copy raw file`)을 눌러 이 파일 전체를 그대로 채팅창에 붙여넣으십시오.\n\n"
        "---\n\n"
        "## AI 전달용 시작 지시문\n\n"
        "아래에 포함된 **[구현 명세서]**, **[참조 원본 코드 및 규칙]**, **[완료 점검표]**를 모두 숙지한 뒤 우리 교회와 사역 환경에 맞게 적용해 주십시오.\n"
        "1. 코드를 작성하거나 원고를 생성하기 전에 먼저 **사전 확인 질문** 항목을 저에게 물어봐 주십시오. 참조 코드가 `macOS Native` (`Swift` 등)인데 제가 윈도우(`Windows`)를 쓴다고 답하면 동일한 데이터베이스 설계와 보안 규칙을 윈도우 호환 기술로 자동 변환해 구현해 주십시오.\n"
        "2. 제가 직접 알려 드리지 않은 교회 연혁, 연락처, 계좌번호, 성도 실명, 설교자 1인칭 개인 경험담은 절대 추측으로 지어내지 말고 빈칸 표시로 남겨 주십시오. 교적부나 명부 도구를 만들 때도 가상 예시 인물이나 임의 숫자 전화번호는 단 1건도 넣지 말고 0명 빈 상태로 시작하게 해 주십시오.\n"
        "3. `[필수 핵심]` 보안 및 검증 장치는 임의로 생략하지 말고 모두 반영하며 작업이 끝나면 마지막 **완료 점검표** 5문항을 스스로 대조해 결과를 보고해 주십시오.\n\n"
        "---\n\n"
        f"{blueprint_body}\n\n"
        "---\n\n"
        "## 참조 원본 코드 및 규칙 모음\n\n"
        f"{refs_joined}\n\n"
        "---\n\n"
        "## 최종 완료 점검표\n\n"
        f"{checklist_body}\n"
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
                build_module_copy_pack(sub)
                if (sub / "copy-to-ai.md").is_file():
                    built += 1
    print(f"Generated {built} copy-to-ai.md bundles across { len(DOMAIN_DIRS) } domains.")


if __name__ == "__main__":
    main()
