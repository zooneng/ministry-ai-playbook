# 원클릭 AI 학습 통합본 — 가정 심방 일괄 전파 및 목회자 비공개 가림막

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

1. **심방 유형 구분**: 기본 심방 유형(`정기심방`, `새가족심방`, `환우심방`, `위로심방`, `축하심방`, `전화심방`, `카페면담`, `긴급심방`) 가운데 교회 실정에 맞게 더하거나 뺄 항목이 있습니까?
2. **비공개 가림막 초기 상태**: 앱을 처음 켰을 때 민감 메모가 가려진 상태(`비공개 가림 켜짐`)를 기본값으로 둘까요, 목회자 단독 PC 기준 표시 상태를 기본값으로 둘까요?
3. **사용 운영체제**: 맥(`macOS Native` `SwiftUI`) 환경입니까, 윈도우(`Windows`용 데스크톱 앱 또는 로컬 웹앱으로 변환) 환경입니까?

---

## 2. `[필수 핵심]` 가정 심방 전파 및 종단 간 비공개 차단 규칙

1. **중복 행 복사 없는 세대 심방 자동 전파 쿼리**:
   - 가정 전체 심방(`household_visit = 1`)을 기록할 때 가족 구성원 수만큼 심방 행을 복제해 저장하면 나중에 내용을 고칠 때 데이터 불일치가 발생합니다.
   - 심방 원본 행은 대표 성도 기준으로 `1`건만 저장하되 교적 조회 쿼리에서 `v.member_id = m.id OR (v.household_visit = 1 AND m.household_id IS NOT NULL AND vm.household_id = m.household_id)` 조건으로 세대원 모두의 `최근 심방일`(`last_visit_date`)과 `누적 심방 횟수`(`visit_count`)를 동적 집계합니다.
2. **심방 일지, 후속 심방 플래그, 기도제목의 단일 트랜잭션 결합**:
   - 심방 기록 작성 창에서 입력한 `후속 심방 필요` 여부(`needs_visitation`)와 `연동 기도제목`(`initialPrayerContent`)은 반드시 심방 본문 저장과 하나의 트랜잭션으로 묶어 중간 실패 시 반쪽 데이터만 남지 않게 합니다.
3. **화면, 인쇄물, 내보내기 전 구간 통합 비공개 가림막** (`ConfidentialShield`):
   - 비공개 메모(`confidential_notes`)와 비공개 기도제목(`is_confidential = 1`) 필터링을 개별 화면 뷰 안에 제각각 조건식으로 흩어 놓으면 인쇄나 엑셀 추출에서 논리 실수로 민감 내역이 유출되기 쉽습니다.
   - 반드시 단일 순수 함수(`ConfidentialShield`)를 거쳐 화면 렌더링, 네이티브 인쇄(`Cmd+P`), 엑셀 및 CSV 추출 세 경로 모두에서 동일한 마스킹 결과를 반환하게 강제합니다.
4. **누적 수백 건 규모에 대응하는 마스터-디테일 심방 일지 열람**:
   - 심방 기록이 수백 건 이상 쌓여도 한눈에 찾을 수 있도록 심방 일지 화면을 좌측 요약 목록과 우측 상세 열람의 좌우 분할 구조로 배치하고 연월 기간 필터, 심방 유형 필터, 소속 부서 필터, 정렬 기준(`최신 심방순`, `오래된 심방순`, `성도 이름순`)을 함께 제공합니다.

---

## 3. `[선택 확장]` 추가 기능 제안

- **일정 시간 미사용 시 비공개 가림막 자동 잠금**: 목회자가 자리를 비운 사이 5분 이상 입력이 없으면 자동으로 `privacyMasked = true`로 전환하는 화면 보호 타이머를 추가할 수 있습니다.

====================================================================
[참조 원본 코드 및 규칙 모음]
====================================================================

### 참조 원본: `reference/VisitationAndConfidentialShield.swift`

```swift
import Foundation

public enum VisitType: String, CaseIterable, Codable, Sendable {
  case regular = "정기심방"
  case newFamily = "새가족심방"
  case hospital = "환우심방"
  case comfort = "위로심방"
  case celebration = "축하심방"
  case phone = "전화심방"
  case cafe = "카페면담"
  case urgent = "긴급심방"
}

public enum PrayerStatus: String, CaseIterable, Codable, Sendable {
  case praying = "기도중"
  case answered = "응답됨"
  case onHold = "보류"
}

public struct VisitationRecord: Identifiable, Hashable, Codable, Sendable {
  public let id: String
  public var memberId: String
  public var householdId: String?
  public var householdVisit: Bool
  public var visitDate: String
  public var visitType: VisitType
  public var place: String
  public var visitors: String
  public var scripture: String
  public var hymn: String
  public var summary: String
  public var confidentialNotes: String
  public var followUpNeeded: Bool
  public var followUpDate: String
}

public struct PrayerRecord: Identifiable, Hashable, Codable, Sendable {
  public let id: String
  public var memberId: String
  public var visitationId: String?
  public var content: String
  public var status: PrayerStatus
  public var answeredNote: String
  public var answeredAt: String
  public var isConfidential: Bool
}

/// 화면, 인쇄물, 엑셀 및 CSV 추출 전 경로에서 동일하게 호출하는 단일 비공개 가림막 판정기
public enum ConfidentialShield {
  /// 비공개 가림 모드가 켜져 있으면 목회자 단독 메모를 즉시 빈 문자열로 치환
  public static func visibleVisitationNote(_ visit: VisitationRecord, privacyMasked: Bool) -> String {
    guard !privacyMasked else { return "" }
    return visit.confidentialNotes
  }

  /// 비공개 가림 모드가 켜져 있으면 비공개 기도제목(isConfidential == true)을 목록과 인쇄물에서 완전히 제외
  public static func visiblePrayers(_ prayers: [PrayerRecord], privacyMasked: Bool) -> [PrayerRecord] {
    guard privacyMasked else { return prayers }
    return prayers.filter { !$0.isConfidential }
  }

  /// 소그룹 만남 키트 등 부가 양식의 개인 고민 나눔 칸 차단 여부
  public static func visiblePersonalConcern(_ text: String, privacyMasked: Bool) -> String {
    guard !privacyMasked else { return "" }
    return text
  }
}

/// 세대 단위 가정 심방 전파 SQL 템플릿 모음
public enum HouseholdVisitationSQL {
  public static let schema = """
    CREATE TABLE IF NOT EXISTS visitations (
      id TEXT PRIMARY KEY,
      member_id TEXT NOT NULL REFERENCES members(id) ON DELETE CASCADE,
      household_visit INTEGER NOT NULL DEFAULT 0,
      visit_date TEXT NOT NULL,
      visit_type TEXT NOT NULL DEFAULT '정기심방',
      place TEXT NOT NULL DEFAULT '',
      visitors TEXT NOT NULL DEFAULT '',
      scripture TEXT NOT NULL DEFAULT '',
      hymn TEXT NOT NULL DEFAULT '',
      summary TEXT NOT NULL,
      confidential_notes TEXT NOT NULL DEFAULT '',
      follow_up_needed INTEGER NOT NULL DEFAULT 0,
      follow_up_date TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_visitations_member ON visitations(member_id);
    CREATE INDEX IF NOT EXISTS idx_visitations_date ON visitations(visit_date DESC);

    CREATE TABLE IF NOT EXISTS prayer_items (
      id TEXT PRIMARY KEY,
      member_id TEXT NOT NULL REFERENCES members(id) ON DELETE CASCADE,
      visitation_id TEXT REFERENCES visitations(id) ON DELETE SET NULL,
      content TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT '기도중',
      answered_note TEXT NOT NULL DEFAULT '',
      answered_at TEXT NOT NULL DEFAULT '',
      is_confidential INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_prayer_member ON prayer_items(member_id);
    CREATE INDEX IF NOT EXISTS idx_prayer_status ON prayer_items(status);
  """

  /// 대표 성도 1명에게 기록된 가정 심방(household_visit = 1)을 동일 세대 구성원 전원의 최근 심방일 및 누적 횟수에 반영하는 조회 쿼리
  public static let memberWithHouseholdVisitationRollup = """
    SELECT
      m.*,
      h.name AS household_name,
      h.address AS household_address,
      (
        SELECT MAX(v.visit_date)
        FROM visitations v
        LEFT JOIN members vm ON vm.id = v.member_id
        WHERE v.member_id = m.id
           OR (v.household_visit = 1 AND m.household_id IS NOT NULL AND vm.household_id = m.household_id)
      ) AS last_visit_date,
      (
        SELECT COUNT(*)
        FROM visitations v
        LEFT JOIN members vm ON vm.id = v.member_id
        WHERE v.member_id = m.id
           OR (v.household_visit = 1 AND m.household_id IS NOT NULL AND vm.household_id = m.household_id)
      ) AS visit_count,
      (
        SELECT COUNT(*)
        FROM prayer_items p
        WHERE p.member_id = m.id AND p.status = '기도중'
      ) AS active_prayer_count
    FROM members m
    LEFT JOIN households h ON h.id = m.household_id
  """
}
```

====================================================================
[최종 완료 점검표]
====================================================================

심방 일지 및 비공개 가림막 구현을 마친 뒤 아래 5가지 기준을 검증시키십시오.

```text
가정 심방 전파 및 비공개 가림막 기능을 아래 5가지 기준으로 점검해 주세요.
1) 대표 성도 1명에게 '가정 전체 심방'을 기록했을 때 중복 행 생성 없이 같은 세대에 속한 가족 구성원 전원의 최근 심방일과 누적 횟수가 즉시 갱신되는가?
2) 단독 세대(household_id가 없는 성도)는 다른 단독 세대의 가정 심방 기록과 절대 섞이지 않는가?
3) 심방 작성 창에서 함께 적은 기도제목과 후속 심방 예정 여부가 단일 트랜잭션으로 저장되어 중간 오류 시 부분 저장이 남지 않는가?
4) 상단 '비공개 가림' 스위치를 켰을 때 화면 상세 카드뿐 아니라 인쇄 미리보기와 엑셀 추출 파일에서도 비공개 상담 메모와 비공개 기도제목 열이 완전히 제외되는가?
5) '비공개 가림' 스위치를 다시 껐을 때 목회자 단독 화면과 인쇄물에서 비공개 기도제목과 상담 메모가 누락 없이 정상 복원되는가?
```
~~~~~
