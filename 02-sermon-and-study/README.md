# 영역 02 — 설교 연구 및 부서별 양육 문서 파이프라인 (`02-sermon-and-study`)

> **Created**: 2026-11-29 23:46 KST  
> **Last updated**: 2026-12-01 17:28 KST  
> **Modified by**: Gemini 4 Carbon (High), Antigravity  
> **Version**: 2.1.0  

프로그래밍 지식이 전혀 없어도 모든 목회자, 신학생, 부서 사역자가 **오늘 당장 `ChatGPT`, `Claude`, `Gemini` 채팅창이나 프로젝트 지침창에 붙여 넣어 쓸 수 있는 7대 말씀 사역 모듈**입니다.

전체 파이프라인을 통째로 설치하지 않더라도 우리 부서 상황에 꼭 필요한 모듈 하나만 골라 그 안의 **`copy-to-ai.md`** 파일만 복사해 붙여넣으시면 됩니다.

---

## 7개 순수 말씀 사역 모듈 선택 안내

| 번호 | 기능 폴더 | 언제 이 폴더 하나만 골라 쓰는가 | 핵심 목회 보호 장치 |
|---|---|---|---|
| `01` | [`01-audience-neutral-exegesis/`](01-audience-neutral-exegesis/README.md) | 섣부른 적용을 걷어내고 원문 직역과 문맥 사역, 학파별 해석 비교가 담긴 깊이 있는 **본문연구노트**를 먼저 얻고 싶을 때 | `개역개정`과 `새한글성경` 대조, 억지 봉합 없는 학자별 입장 비교, `Part 5` **설교자 개인 묵상 부싯돌 질문** |
| `02` | [`02-two-pass-pastoral-integrity/`](02-two-pass-pastoral-integrity/README.md) | AI를 연구 보조로 쓰되 목회자의 **가짜 1인칭 간증이나 경험담**이 섞여 들어가는 일을 철저히 막고 싶을 때 | `Pass 1` 연구 초안의 `[설교자 개인 경험 나눔 자리]` 공란 유지 및 `Pass 2` 목회자 실제 묵상 결합 |
| `03` | [`03-two-horizon-genre-calibration/`](03-two-horizon-genre-calibration/README.md) | 매주 *"이번 한 주 ~합시다"*로 끝나는 천편일률적인 도덕 숙제형 결론에서 벗어나 본문 장르에 맞는 결론을 맺고 싶을 때 | 본문 지평과 청중 지평(`A1~A5`) 교차 진단, `R1~R4` 반응 양식, 심리학 학술 용어 비가시화 원칙 |
| `04` | [`04-youth-narrative-sermon-pack/`](04-youth-narrative-sermon-pack/README.md) | 중고등부 및 교회학교 15분 원포인트 내러티브 설교안과 침묵 방지 교사용 공과, 12장 슬라이드를 구성할 때 | 비신자 및 명목상 학생 눈높이 서사 구조, 교사용 양자택일 구조 질문, 무원어 학생용 활동지 |
| `05` | [`05-young-adult-sharing-pack/`](05-young-adult-sharing-pack/README.md) | 대학생과 직장인 청년부를 위한 15~20분 현장나눔지, 심화 나눔지, 리더 강의안 및 조장 카톡 치트시트를 만들 때 | 캠퍼스와 일터 공감 칩, `90초` 침묵 선필기 및 패스권 보장, 스포일러 방지 질문 브리지 |
| `06` | [`06-korean-ministry-prose-linter/`](06-korean-ministry-prose-linter/README.md) | 설교문, 주보 칼럼, 목회 서신에서 AI 특유의 번역투 조사, 이중 피동, 상투어를 걷어내고 자연스러운 한국어로 다듬을 때 | 번역투 해체 규칙 및 무의존성 `Node.js` 자동 문체 점검 스크립트(`verify-korean-prose.mjs`) |
| `07` | [`07-pre-pulpit-adversarial-critic/`](07-pre-pulpit-adversarial-critic/README.md) | 토요일 밤 다 쓴 설교 원고나 나눔지를 새 채팅창에 넣고 강단 등단 전 사각지대만 냉정하게 점검받고 싶을 때 | 원고 임의 개작 금지, 허구 통념 예화 및 장절 오기 탐지, 초신자 용어 장벽 및 고난 성도 배려 점검 |
