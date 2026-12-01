# 완료 점검표 — 클라우드 안전 `SQLite` 및 `.jsonl` 동기화 허브

> **Created**: 2026-12-01 15:18 KST  
> **Last updated**: 2026-12-01 15:18 KST  
> **Modified by**: Gemini 4 Carbon (High), Antigravity  
> **Version**: 1.0.0  

구현된 데이터 저장 계층을 아래 5가지 기준으로 검증시키십시오.

```text
구현된 SQLite 분리 및 클라우드 백업 구조를 아래 5가지 기준으로 점검해 주세요.
1) 쓰기 작업이 일어나는 사용자 DB(hub.sqlite)가 iCloud나 드롭박스 동기화 폴더 바깥의 로컬 Application Support 경로에 저장되는가?
2) 클라우드 폴더 안의 대용량 참조 색인 DB를 열 때 읽기 전용(mode=ro)으로 연결하여 -wal, -shm 잠금 파일이 생성되지 않는가?
3) 사용자 노트를 클라우드 .jsonl 파일로 백업할 때 직접 덮어쓰지 않고 .tmp 임시 파일 작성 후 원자적 교체(os.replace)를 수행하는가?
4) 백업된 .jsonl 파일만으로 새 컴퓨터에서 사용자 노트를 100% 유실 없이 복원(restore_notes_from_cloud_jsonl)할 수 있는가?
5) 배포용 패키지나 공개 저장소에 개인의 실제 묵상 메모나 설교 사용 이력 데이터가 포함되지 않도록 분리되어 있는가?
```
