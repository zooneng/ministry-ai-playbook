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
