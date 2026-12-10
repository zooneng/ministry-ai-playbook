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
