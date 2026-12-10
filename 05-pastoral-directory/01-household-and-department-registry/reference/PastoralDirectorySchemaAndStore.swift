import Foundation
import SQLite3

private let SQLITE_TRANSIENT_DESTRUCTOR = unsafeBitCast(-1, to: sqlite3_destructor_type.self)

public enum DirectoryStoreError: LocalizedError {
  case validation(String)
  case notFound(String)
  case sqlite(String)

  public var errorDescription: String? {
    switch self {
    case .validation(let msg), .notFound(let msg), .sqlite(let msg):
      return msg
    }
  }
}

public enum Gender: String, CaseIterable, Codable, Sendable {
  case male = "남"
  case female = "여"
  case unspecified = "미기재"
}

public enum FamilyRole: String, CaseIterable, Codable, Sendable {
  case husband = "남편"
  case wife = "아내"
  case son = "아들"
  case daughter = "딸"
  case child = "자녀"
  case father = "아버지"
  case mother = "어머니"
  case grandparent = "조부모"
  case sibling = "형제자매"
  case family = "가족"
  case `self` = "본인"

  public static func normalize(_ raw: String, gender: Gender) -> FamilyRole {
    if let exact = FamilyRole(rawValue: raw) { return exact }
    switch raw {
    case "세대주":
      return gender == .male ? .husband : (gender == .female ? .wife : .self)
    case "배우자":
      return gender == .male ? .husband : (gender == .female ? .wife : .family)
    case "부모":
      return gender == .male ? .father : (gender == .female ? .mother : .family)
    default:
      return .self
    }
  }
}

public struct DepartmentOption: Identifiable, Hashable, Codable, Sendable {
  public let id: String
  public var name: String
  public var sortOrder: Int
  public var isYouthKitEnabled: Bool
  public var memberCount: Int
  public let createdAt: String
}

/// 로컬 전용 교적 데이터베이스 경로 생성 및 소유자 전용 권한(0700 / 0600) 잠금
public enum LocalDatabaseSecurity {
  public static func defaultDatabasePath(appFolderName: String = "PastoralCare") throws -> String {
    let base = try FileManager.default.url(
      for: .applicationSupportDirectory,
      in: .userDomainMask,
      appropriateFor: nil,
      create: true
    )
    let dirURL = base.appendingPathComponent(appFolderName, isDirectory: true)
    try FileManager.default.createDirectory(
      at: dirURL,
      withIntermediateDirectories: true,
      attributes: [.posixPermissions: 0o700]
    )
    try FileManager.default.setAttributes([.posixPermissions: 0o700], ofItemAtPath: dirURL.path)
    return dirURL.appendingPathComponent("pastoral-care.sqlite").path
  }

  public static func lockDatabaseFiles(at dbPath: String) {
    for suffix in ["", "-wal", "-shm"] {
      let target = dbPath + suffix
      if FileManager.default.fileExists(atPath: target) {
        try? FileManager.default.setAttributes([.posixPermissions: 0o600], ofItemAtPath: target)
      }
    }
  }
}

public final class PastoralDirectoryStore {
  private var db: OpaquePointer?
  public let databasePath: String

  public init(databasePath: String) throws {
    self.databasePath = databasePath
    var ptr: OpaquePointer?
    let flags = SQLITE_OPEN_READWRITE | SQLITE_OPEN_CREATE | SQLITE_OPEN_FULLMUTEX
    guard sqlite3_open_v2(databasePath, &ptr, flags, nil) == SQLITE_OK, let opened = ptr else {
      let msg = ptr.flatMap { String(cString: sqlite3_errmsg($0)) } ?? "SQLite 열기 실패"
      if let ptr { sqlite3_close(ptr) }
      throw DirectoryStoreError.sqlite(msg)
    }
    self.db = opened
    sqlite3_busy_timeout(opened, 5000)

    if databasePath != ":memory:" {
      try exec("PRAGMA journal_mode = WAL;")
      LocalDatabaseSecurity.lockDatabaseFiles(at: databasePath)
    }
    try exec("PRAGMA foreign_keys = ON;")
    try initializeCoreSchema()
    try migrateLegacyHouseholdRoles()
    // 오발신 및 개인정보 혼선 방지 원칙:
    // 최초 실행 시 가상 예시 성도, 가상 세대, 임의 연락처 시드 데이터를 절대 자동 생성하지 않으며 성도 0명 빈 상태로 시작함
  }

  deinit {
    if let db { sqlite3_close(db) }
  }

  public func exec(_ sql: String) throws {
    guard let h = db else { throw DirectoryStoreError.sqlite("데이터베이스가 닫혀 있습니다.") }
    var errPtr: UnsafeMutablePointer<CChar>?
    if sqlite3_exec(h, sql, nil, nil, &errPtr) != SQLITE_OK {
      let msg = errPtr.map { String(cString: $0) } ?? String(cString: sqlite3_errmsg(h))
      if let errPtr { sqlite3_free(errPtr) }
      throw DirectoryStoreError.sqlite(msg)
    }
  }

  public func inTransaction<T>(_ block: () throws -> T) throws -> T {
    try exec("BEGIN;")
    do {
      let result = try block()
      try exec("COMMIT;")
      return result
    } catch {
      try? exec("ROLLBACK;")
      throw error
    }
  }

  private func initializeCoreSchema() throws {
    try exec("""
      CREATE TABLE IF NOT EXISTS departments (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL UNIQUE,
        sort_order INTEGER NOT NULL DEFAULT 0,
        is_youth_kit_enabled INTEGER NOT NULL DEFAULT 0,
        created_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS households (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        address TEXT NOT NULL DEFAULT '',
        notes TEXT NOT NULL DEFAULT '',
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS members (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        gender TEXT NOT NULL DEFAULT '미기재',
        birth_date TEXT NOT NULL DEFAULT '',
        phone TEXT NOT NULL DEFAULT '',
        household_id TEXT REFERENCES households(id) ON DELETE SET NULL,
        household_role TEXT NOT NULL DEFAULT '본인',
        department TEXT NOT NULL DEFAULT '1교구',
        cell_group TEXT NOT NULL DEFAULT '',
        office TEXT NOT NULL DEFAULT '성도',
        baptism_grade TEXT NOT NULL DEFAULT '세례',
        baptism_date TEXT NOT NULL DEFAULT '',
        registered_date TEXT NOT NULL DEFAULT '',
        status TEXT NOT NULL DEFAULT '출석',
        address_override TEXT NOT NULL DEFAULT '',
        care_notes TEXT NOT NULL DEFAULT '',
        needs_visitation INTEGER NOT NULL DEFAULT 0,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );

      CREATE INDEX IF NOT EXISTS idx_members_household ON members(household_id);
      CREATE INDEX IF NOT EXISTS idx_members_department ON members(department);
      CREATE INDEX IF NOT EXISTS idx_members_status ON members(status);
    """)
  }

  public func migrateLegacyHouseholdRoles() throws {
    try exec("""
      UPDATE members
      SET household_role = CASE
        WHEN gender = '남' THEN '남편'
        WHEN gender = '여' THEN '아내'
        ELSE '본인'
      END
      WHERE household_role = '세대주';

      UPDATE members
      SET household_role = CASE
        WHEN gender = '남' THEN '남편'
        WHEN gender = '여' THEN '아내'
        ELSE '가족'
      END
      WHERE household_role = '배우자';
    """)
  }

  /// 소속 성도가 있는 부서를 삭제할 때 대상 부서로 인원을 먼저 일괄 이전해 고아 데이터를 방지
  public func deleteDepartmentSafely(
    departmentName: String,
    reassignTo targetDepartment: String?,
    totalDepartmentCount: Int,
    memberCountInTarget: Int,
    nowISO: String
  ) throws {
    guard totalDepartmentCount > 1 else {
      throw DirectoryStoreError.validation("최소 1개 이상의 소속 부서 선택지가 남아 있어야 합니다.")
    }
    if memberCountInTarget > 0 {
      let dest = (targetDepartment ?? "").trimmingCharacters(in: .whitespacesAndNewlines)
      guard !dest.isEmpty, dest != departmentName else {
        throw DirectoryStoreError.validation(
          "\(departmentName) 소속 성도가 \(memberCountInTarget)명 있습니다. 이동할 부서를 먼저 지정해 주세요."
        )
      }
      try inTransaction {
        try runBound(
          "UPDATE members SET department = ?, updated_at = ? WHERE department = ?",
          texts: [dest, nowISO, departmentName]
        )
        try runBound("DELETE FROM departments WHERE name = ?", texts: [departmentName])
      }
    } else {
      try runBound("DELETE FROM departments WHERE name = ?", texts: [departmentName])
    }
  }

  private func runBound(_ sql: String, texts: [String]) throws {
    guard let h = db else { throw DirectoryStoreError.sqlite("데이터베이스가 닫혀 있습니다.") }
    var stmt: OpaquePointer?
    guard sqlite3_prepare_v2(h, sql, -1, &stmt, nil) == SQLITE_OK, let s = stmt else {
      throw DirectoryStoreError.sqlite(String(cString: sqlite3_errmsg(h)))
    }
    defer { sqlite3_finalize(s) }
    for (idx, val) in texts.enumerated() {
      let rc = sqlite3_bind_text(s, Int32(idx + 1), (val as NSString).utf8String, -1, SQLITE_TRANSIENT_DESTRUCTOR)
      if rc != SQLITE_OK { throw DirectoryStoreError.sqlite(String(cString: sqlite3_errmsg(h))) }
    }
    let step = sqlite3_step(s)
    guard step == SQLITE_DONE || step == SQLITE_ROW else {
      throw DirectoryStoreError.sqlite(String(cString: sqlite3_errmsg(h)))
    }
  }

  /// 기존 등록 성도를 특정 세대에 빠른 편입하거나 분리(분리 시 가족 호칭을 '본인'으로 자동 복원)
  public func assignMemberHousehold(
    memberId: String,
    householdId: String?,
    role: FamilyRole,
    nowISO: String
  ) throws {
    let cleanHh = (householdId ?? "").trimmingCharacters(in: .whitespacesAndNewlines)
    guard let h = db else { throw DirectoryStoreError.sqlite("데이터베이스가 닫혀 있습니다.") }
    var stmt: OpaquePointer?
    let sql = "UPDATE members SET household_id = ?, household_role = ?, updated_at = ? WHERE id = ?"
    guard sqlite3_prepare_v2(h, sql, -1, &stmt, nil) == SQLITE_OK, let s = stmt else {
      throw DirectoryStoreError.sqlite(String(cString: sqlite3_errmsg(h)))
    }
    defer { sqlite3_finalize(s) }

    let effectiveRole: FamilyRole = cleanHh.isEmpty ? .self : role
    if cleanHh.isEmpty {
      sqlite3_bind_null(s, 1)
    } else {
      sqlite3_bind_text(s, 1, (cleanHh as NSString).utf8String, -1, SQLITE_TRANSIENT_DESTRUCTOR)
    }
    sqlite3_bind_text(s, 2, (effectiveRole.rawValue as NSString).utf8String, -1, SQLITE_TRANSIENT_DESTRUCTOR)
    sqlite3_bind_text(s, 3, (nowISO as NSString).utf8String, -1, SQLITE_TRANSIENT_DESTRUCTOR)
    sqlite3_bind_text(s, 4, (memberId as NSString).utf8String, -1, SQLITE_TRANSIENT_DESTRUCTOR)

    let step = sqlite3_step(s)
    guard step == SQLITE_DONE || step == SQLITE_ROW else {
      throw DirectoryStoreError.sqlite(String(cString: sqlite3_errmsg(h)))
    }
  }

  /// 생년월일(YYYY-MM-DD) 기준 만 나이 계산
  public static func calculateAge(birthDate: String, referenceDate: String) -> Int? {
    let b = birthDate.split(separator: "-").compactMap { Int($0) }
    let r = referenceDate.split(separator: "-").compactMap { Int($0) }
    guard b.count == 3, r.count == 3 else { return nil }
    var cal = Calendar(identifier: .gregorian)
    cal.timeZone = TimeZone(secondsFromGMT: 0) ?? .current
    let bComps = DateComponents(calendar: cal, timeZone: cal.timeZone, year: b[0], month: b[1], day: b[2])
    let rComps = DateComponents(calendar: cal, timeZone: cal.timeZone, year: r[0], month: r[1], day: r[2])
    guard bComps.isValidDate, rComps.isValidDate else { return nil }
    var age = r[0] - b[0]
    if r[1] < b[1] || (r[1] == b[1] && r[2] < b[2]) { age -= 1 }
    return (0..<130).contains(age) ? age : nil
  }
}
