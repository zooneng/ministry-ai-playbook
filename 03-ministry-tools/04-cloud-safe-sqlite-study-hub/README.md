# 04 — 클라우드 잠금 깨짐 없는 읽기 전용 `SQLite` 및 `.jsonl` 원자적 동기화 허브

> **Created**: 2026-12-01 15:18 KST  
> **Last updated**: 2026-12-01 15:18 KST  
> **Modified by**: Gemini 4 Carbon (High), Antigravity  
> **Version**: 1.0.0  

## 1. 해결하려는 개인 성경 및 설교예화 앱 문제

수만 건의 설교예화 색인이나 성경 원어 사전을 담은 `SQLite` 데이터베이스를 `iCloud Drive`나 드롭박스 폴더 안에 그대로 넣어 두고 읽고 쓰면, 클라우드 동기화 데몬이 임시 잠금 파일(`-wal`, `-shm`)을 부분 업로드하다가 **데이터베이스 전체가 깨지는 사고** (`database disk image is malformed`)가 자주 일어납니다. 또한 대용량 색인을 앱 안에 통째로 복사하면 앱 용량이 수백 `MB`로 무거워집니다.

이 모듈은 대용량 참고 자료와 개인 묵상 기록을 **두 층으로 분리해 안전하게 동기화**하는 설계 패턴입니다.

1. **대용량 원본 색인은 읽기 전용 직접 참조** (`SQLITE_OPEN_READONLY`): 수백 `MB` 색인 파일은 복사하지 않고 `mode=ro`와 메모리 맵(`mmap_size`)으로만 연결해 앱 용량을 `1 MB` 미만으로 유지하면서 잠금 파일 생성 자체를 막습니다.
2. **개인 추가 예화와 묵상 노트는 로컬 `WAL` 저장 후 `.jsonl` 원자적 클라우드 백업**: 쓰기 작업은 클라우드 밖 안전한 로컬 폴더(`Application Support`)에서 처리하고 변경 직후 임시 파일(`.tmp`)을 거쳐 한 줄 단위 `.jsonl` 텍스트 파일로 클라우드 폴더에 원자적 교체(`os.replace`)하여 손상 없이 백업합니다.

---

## 2. 내 AI에 바로 학습시키는 방법

- **웹 채팅 AI** (`ChatGPT`, `Claude`): 같은 폴더의 [**`copy-to-ai.md` 바로 열어서 복사하기**](copy-to-ai.md) 내용을 복사해 개인 설교예화장이나 성경 묵상 앱 데이터 구조 설계를 지시하십시오.
- **코딩 에이전트** (`Antigravity`, `Claude Code`, `Cursor`): `ai-blueprint.md`, `reference/cloud-safe-sqlite-mirror.py`, `checklist.md`를 읽고 데이터 계층을 구현하게 지시하십시오.
