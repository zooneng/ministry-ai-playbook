# 배포 전 최종 점검표 — 무설정 로컬 JSON 및 Supabase 이중 저장소와 실시간 용량 표시기

> **Created**: 2026-11-29 23:50 KST  
> **Last updated**: 2026-12-01 15:24 KST  
> **Modified by**: Gemini 4 Carbon (High), Antigravity  
> **Version**: 2.0.0  

배포 또는 적용을 마친 뒤 아래 문구를 그대로 복사해 AI에게 최종 점검을 지시하십시오.

```text
배포하기 전에 아래 5가지 항목을 실제 코드와 데이터베이스 설정에서 점검하고 통과 여부를 알려 주세요.
1) .env.local 파일이 없는 상태에서 npm run dev를 실행했을 때 오류 없이 로컬 JSON 파일로 읽기와 저장이 모두 동작하는가?
2) SUPABASE_SERVICE_ROLE_KEY나 서버 전용 비밀키가 NEXT_PUBLIC_ 접두사로 브라우저에 노출된 곳은 단 한 군데도 없는가?
3) Supabase의 app_kv_store 테이블에 RLS가 켜져 있고 익명 방문자(anon)가 직접 수정하거나 삭제할 수 없게 차단되어 있는가?
4) church_usage_stats() 함수가 비로그인 외부 호출을 거부(42501)하며 관리자 화면 상단에서 현재 DB 및 스토리지 사용량을 정상 표시하는가?
5) 초기 JSON 파일이나 시드 데이터에 확인되지 않은 가짜 연혁, 예시 은행 계좌, 성도 개인정보가 남아 있지 않은가?
```
