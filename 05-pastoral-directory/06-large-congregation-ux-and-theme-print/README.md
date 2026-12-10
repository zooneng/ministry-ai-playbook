# 06 — 수백 명 규모 고속 탐색 UI, 검색형 선택기, 다크 모드 인쇄 보호

> **Created**: 2026-12-02 00:47 KST  
> **Last updated**: 2026-12-02 00:47 KST  
> **Modified by**: Gemini 4 Carbon (High), Antigravity  
> **Version**: 1.0.0  

## 1. 해결하려는 중대형 목양 실무 문제

성도가 30명일 때는 잘 돌아가던 교적 프로그램도 재적 인원이 300~500명, 세대가 150가구를 넘어가면 세 가지 병목이 동시에 나타납니다. 심방 일지 작성 창에서 대상 성도 한 명을 고르려고 드롭다운 목록 수백 줄을 끝까지 스크롤해야 하고 한 화면에서 전체 명단을 훑어볼 표 화면이 없어 답답하며 저녁에 다크 모드를 켜 둔 채 교적 카드를 인쇄하면 종이에 회색 배경이나 흐릿한 글씨가 찍혀 나옵니다.

이 모듈은 **분할 상세 및 전체 표 전환 뷰**, **`O(1)` 사전 색인과 미심방 우선 7종 정렬**, **즉시 포커스되는 검색형 성도 및 세대 팝오버 선택기**, **라이트 및 다크 모드 전환** (`Cmd+Shift+T`)과 **다크 모드 시 흰 종이 검정 글씨 강제 인쇄 보호**를 하나로 묶은 설계 규격입니다.

---

## 2. 운영체제 안내 (`Mac Native`) 및 AI 학습 방법

- **운영체제 안내**: 참조 원본(`LargeScaleDirectoryAndThemeSupport.swift`)은 **`macOS Native`** (`SwiftUI`, `AppKit`) 전용입니다. **윈도우** (`Windows`) 사용자는 동일한 분할 및 표 전환 구조, 검색형 팝오버, 다크 모드 인쇄 흰 바탕 고정(`@media print` 등) 규칙을 윈도우용 앱으로 변환해 달라고 지시하십시오.
- **웹 채팅 AI** (`ChatGPT`, `Claude`, `Gemini`): 같은 폴더의 [**`copy-to-ai.md` 바로 열어서 복사하기**](copy-to-ai.md) 파일 전체를 복사해 붙여넣고 수백 명 규모 교적 탐색 화면과 검색형 선택기, 테마 전환 규칙을 적용해 달라고 요청하십시오.
- **코딩 에이전트** (`Antigravity`, `Claude Code`, `Cursor`, `Codex`): `ai-blueprint.md`, `reference/LargeScaleDirectoryAndThemeSupport.swift`, `checklist.md`를 읽고 대규모 교적 탐색 및 테마 인쇄 보호 계층을 구현하게 지시하십시오.
