# 원클릭 AI 학습 통합본 — 주일 아침 10초 브라우저 직접 수정 시트(`_직접수정.html`) 및 원어 조판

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

1. **용지 규격**: 인쇄 기본 규격을 `A4 세로` (설교안, 나눔지, 연구노트)와 `16:9 가로` (슬라이드) 중 어디에 적용할까요?
2. **원어 표기 포함 여부**: 문서 안에 히브리어(`עברית`)나 헬라어(`Ελληνικά`) 원어 단어가 함께 들어가는 문서인가요?

---

## 2. `[필수 핵심]` 상단 편집 바 및 인쇄 자동 숨김 설계 규칙

1. **무의존성 상단 고정 편집 툴바** (`INSTANT_EDIT_TOOLBAR_HTML`):
   - `<body>` 바로 첫머리에 `.no-print-edit-bar` 상단 안내줄을 삽입합니다.
   - `글자 직접 수정 켜기` 버튼을 누르면 툴바를 제외한 본문 영역에 `contentEditable = "true"`가 켜져 브라우저 안에서 오타나 문구를 즉시 고칠 수 있고 `바로 인쇄 또는 PDF 저장` 버튼을 누르면 `window.print()`가 호출됩니다.
   - `@media print { .no-print-edit-bar { display: none !important; } }` 규칙을 반드시 넣어 종이 인쇄물이나 새 `PDF`에는 상단 파란 안내줄이 절대 찍히지 않게 합니다.
2. **한국어 단어 단위 줄바꿈 및 카드 중간 잘림 방지**:
   - 본문 전체에 `word-break: keep-all`과 `-webkit-print-color-adjust: exact`를 지정해 한국어 어절이 어색하게 두 줄로 쪼개지거나 배경 음영이 인쇄에서 날아가지 않게 합니다.
   - 요약 상자와 표 행에는 `break-inside: avoid`를 걸어 페이지 경계에서 상자가 반토막 나지 않게 보호합니다.
3. **히브리어 역방향 문자 순서 뒤집힘 방지** (`RTL`) (`BiDi` 격리):
   - 히브리어 문자열을 그냥 적으면 옆에 붙은 대괄호나 한글 조사 순서가 뒤집힙니다. 반드시 `<bdi class="hb" lang="he" dir="rtl">...</bdi>` 태그와 `unicode-bidi: isolate` 스타일로 감싸고 헬라어 본문에 섞인 비평 기호(`⸀`, `⸂` 등)는 사전 제거(`clean_sblgnt`)합니다.

====================================================================
[참조 원본 코드 및 규칙 모음]
====================================================================

### 참조 원본: `reference/instant-edit-html-builder.py`

```python
#!/usr/bin/env python3
"""
instant-edit-html-builder.py
외부 라이브러리 없이 인쇄용 A4 스타일과 '주일 아침 10초 직접 수정 툴바',
히브리어/헬라어 깨짐 방지 CSS 및 안전한 HTML 이스케이프를 적용하는 모듈
"""

import html as html_mod
import re
from pathlib import Path

PRINT_AND_BIDI_CSS = """
@page { size: A4 portrait; margin: 14mm 15mm; }
* {
  box-sizing: border-box;
  -webkit-print-color-adjust: exact !important;
  print-color-adjust: exact !important;
}
html, body {
  margin: 0;
  padding: 0;
  font-family: "Pretendard", "Noto Sans KR", "Apple SD Gothic Neo", "Malgun Gothic", sans-serif;
  color: #0f172a;
  line-height: 1.56;
  word-break: keep-all;
}
.hb {
  font-family: "SBL Hebrew", "Noto Serif Hebrew", "Arial Hebrew", serif !important;
  direction: rtl;
  unicode-bidi: isolate;
  font-size: 1.08em;
}
.gk {
  font-family: "SBL Greek", "Gentium Plus", "Palatino Linotype", serif !important;
  font-synthesis: none;
}
.tr {
  font-family: "Helvetica Neue", "Segoe UI", "Arial", sans-serif !important;
  direction: ltr;
  unicode-bidi: isolate;
}
.keep-together {
  break-inside: avoid;
  page-break-inside: avoid;
}
@media print {
  .no-print-edit-bar { display: none !important; }
}
"""

INSTANT_EDIT_TOOLBAR_HTML = """
<div class="no-print-edit-bar" style="position:sticky; top:0; z-index:9999; background:#0f172a; color:#ffffff;
     padding:8px 16px; display:flex; justify-content:space-between; align-items:center; font-size:13px;
     border-bottom:2px solid #3b82f6;">
  <div>
    <strong style="color:#93c5fd;">[주일 아침 10초 직접 수정 모드]</strong>
    오른쪽 버튼을 누르면 화면의 글자를 마우스로 클릭해 바로 고치고 다시 인쇄할 수 있습니다 (인쇄 시 자동 숨김).
  </div>
  <div style="display:flex; gap:8px;">
    <button id="toggleEditBtn" onclick="(function(){
      var on = document.body.getAttribute('data-editing') === '1';
      document.querySelectorAll('body > *:not(.no-print-edit-bar)').forEach(function(el){
        el.contentEditable = on ? 'false' : 'true';
      });
      document.body.setAttribute('data-editing', on ? '0' : '1');
      var btn = document.getElementById('toggleEditBtn');
      btn.textContent = on ? '글자 직접 수정 켜기' : '수정 완료 (편집 잠금)';
      btn.style.background = on ? '#2563eb' : '#059669';
    })()" style="background:#2563eb; color:#fff; border:none; border-radius:5px; padding:6px 12px; font-weight:700; cursor:pointer;">
      글자 직접 수정 켜기
    </button>
    <button onclick="window.print()" style="background:#f59e0b; color:#0f172a; border:none; border-radius:5px; padding:6px 12px; font-weight:800; cursor:pointer;">
      바로 인쇄 또는 PDF 저장
    </button>
  </div>
</div>
"""


def format_hebrew(script_text: str, translit: str) -> str:
    safe_script = html_mod.escape(script_text, quote=True)
    safe_tr = html_mod.escape(translit, quote=True)
    return f'<bdi class="hb" lang="he" dir="rtl">{safe_script}</bdi>&lrm; <span class="tr" dir="ltr">[{safe_tr}]</span>'


def format_greek(script_text: str, translit: str) -> str:
    cleaned = re.sub(r"[⸀⸁⸂⸃⸄⸅]", "", script_text).strip()
    safe_script = html_mod.escape(cleaned, quote=True)
    safe_tr = html_mod.escape(translit, quote=True)
    return f'<span class="gk" lang="el">{safe_script}</span> <span class="tr" dir="ltr">[{safe_tr}]</span>'


def build_editable_companion_html(title: str, body_html: str) -> str:
    safe_title = html_mod.escape(title, quote=True)
    return f"""<!DOCTYPE html>
<html lang="ko">
<head>
  <meta charset="utf-8" />
  <title>{safe_title}</title>
  <style>{PRINT_AND_BIDI_CSS}</style>
</head>
<body>
  {INSTANT_EDIT_TOOLBAR_HTML}
  <main class="document-sheet">{body_html}</main>
</body>
</html>
"""


def save_editable_companion(output_dir: Path, stem: str, title: str, body_html: str) -> Path:
    safe_stem = re.sub(r"[^A-Za-z0-9가-힣._-]+", "_", stem).strip("._") or "document"
    companion_dir = output_dir / "99_편집용원본"
    companion_dir.mkdir(parents=True, exist_ok=True)
    out_file = companion_dir / f"{safe_stem}_직접수정.html"
    out_file.write_text(build_editable_companion_html(title, body_html), encoding="utf-8")
    return out_file
```

====================================================================
[최종 완료 점검표]
====================================================================

생성된 `_직접수정.html` 파일을 아래 5가지 기준으로 점검시키십시오.

```text
생성된 편집용 HTML 시트를 아래 5가지 기준으로 점검해 주세요.
1) 인터넷이 끊긴 오프라인 상태에서도 크롬이나 사파리로 열었을 때 '글자 직접 수정 켜기' 버튼이 정상 작동하는가?
2) 브라우저에서 인쇄(Ctrl+P 또는 Cmd+P) 미리보기를 열었을 때 상단의 파란색 편집 안내줄이 완전히 숨겨지는가?
3) 한국어 문장에 word-break: keep-all이 적용되어 단어 중간이 어색하게 잘리지 않고 배경 음영색이 인쇄에 그대로 나오는가?
4) 히브리어 단어가 포함된 줄에서 <bdi dir="rtl"> 격리가 적용되어 괄호나 한글 어순이 뒤집히지 않는가?
5) 강조 상자와 표 요소에 break-inside: avoid가 걸려 페이지 넘어가는 경계에서 박스가 어색하게 쪼개지지 않는가?
```
~~~~~
