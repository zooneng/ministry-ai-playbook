# 05 — 외부 라이브러리 없는 5시트 엑셀 추출 및 전체 백업 복원

> **Created**: 2026-12-02 00:20 KST  
> **Last updated**: 2026-12-02 00:20 KST  
> **Modified by**: Gemini 4 Carbon (High), Antigravity  
> **Version**: 1.0.0  

## 1. 해결하려는 목양 데이터 관리 문제

자체 제작한 교적 프로그램에서 데이터를 내보낼 때 단순 `CSV` 파일만 지원하면 엑셀에서 더블클릭해 열자마자 한글이 깨지거나 교적, 세대, 심방, 기도제목이 여러 파일로 흩어져 관리가 불편합니다. 반대로 무거운 외부 엑셀 라이브러리를 끌어다 쓰면 운영체제 업데이트 때마다 빌드가 깨지거나 보안 취약점이 따라붙습니다.

이 모듈은 운영체제 기본 내장 압축 엔진(`zlib`)만으로 한글 열 너비 자동 조절, 첫 행 틀 고정, 자동 필터가 적용된 표준 **5시트 엑셀 통합 문서**(`.xlsx`)를 직접 생성하고 사역자 인수인계나 PC 교체 시 **단일 `JSON` 백업 파일로 전체 데이터베이스를 무손실 복원**하는 설계 규격입니다.

---

## 2. 운영체제 안내 (`Mac Native`) 및 AI 학습 방법

- **운영체제 안내**: 참조 원본(`NativeOpenXmlWorkbookBuilder.swift`)은 **`macOS Native`** (`Swift` 및 내장 `zlib`) 기준입니다. **윈도우** (`Windows`) 사용자는 동일한 `OpenXML` 5시트 구조와 수식 인젝션 방어 규칙을 윈도우용 스택(`Node.js`, `Python`, `C#`)으로 변환해 달라고 지시하십시오.
- **웹 채팅 AI** (`ChatGPT`, `Claude`, `Gemini`): 같은 폴더의 [**`copy-to-ai.md` 바로 열어서 복사하기**](copy-to-ai.md) 파일 전체를 복사해 붙여넣고 외부 패키지 없는 다중 시트 엑셀 생성기와 백업 모듈을 구현해 달라고 요청하십시오.
- **코딩 에이전트** (`Antigravity`, `Claude Code`, `Cursor`, `Codex`): `ai-blueprint.md`, `reference/NativeOpenXmlWorkbookBuilder.swift`, `checklist.md`를 읽고 5시트 엑셀 추출기 및 원자적 백업 복원기를 구현하게 지시하십시오.
