# 01 — 오프라인 세대 연동 교적부 및 무고아 부서 선택지 관리

> **Created**: 2026-12-02 00:18 KST  
> **Last updated**: 2026-12-02 00:18 KST  
> **Modified by**: Gemini 4 Carbon (High), Antigravity  
> **Version**: 1.0.0  

## 1. 해결하려는 목양 행정 문제

엑셀 파일이나 자유 텍스트 입력 칸으로 교적부를 관리하다 보면 봉사자마다 `1청년부`, `청년1부`, `청년부`처럼 부서 이름을 다르게 적어 부서별 인원 집계가 어긋나고 연말 교구 개편 때 부서 이름을 바꾸거나 통폐합하면 기존 성도들이 어느 부서에도 속하지 않는 유실 데이터로 남기 쉽습니다. 또한 성도의 실명, 생년월일, 주소, 가족 관계를 외부 유료 웹 서버에 올리는 일은 개인정보 유출 부담이 큽니다.

이 모듈은 외부 네트워크 전송 없이 내 컴퓨터 로컬 `SQLite3` 파일 하나만으로 **부서 선택지, 세대 단위 가족 구성, 성도 교적**을 관계형으로 묶고 부서 개편 시 단 한 명의 누락도 허용하지 않는 설계 규격입니다.

---

## 2. 운영체제 안내 (`Mac Native`) 및 AI 학습 방법

- **운영체제 안내**: 참조 원본(`PastoralDirectorySchemaAndStore.swift`)은 **`macOS Native`** (`SwiftUI` 및 내장 `SQLite3`) 전용입니다. **윈도우** (`Windows`) 사용자는 AI에 붙여넣을 때 *"윈도우 PC에서 실행되는 앱(`Electron`, `Tauri`, 로컬 웹앱)으로 변환해 구현해 줘"*라고 함께 지시하십시오.
- **웹 채팅 AI** (`ChatGPT`, `Claude`, `Gemini`): 같은 폴더의 [**`copy-to-ai.md` 바로 열어서 복사하기**](copy-to-ai.md) 파일 전체를 복사해 붙여넣고 우리 교회의 교구 및 부서 구성에 맞는 교적부 저장소를 설계해 달라고 요청하십시오.
- **코딩 에이전트** (`Antigravity`, `Claude Code`, `Cursor`, `Codex`): `ai-blueprint.md`, `reference/PastoralDirectorySchemaAndStore.swift`, `checklist.md`를 읽고 로컬 교적부 핵심 저장소를 구현하게 지시하십시오.
