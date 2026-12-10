# 원클릭 AI 학습 통합본 — 오프라인 세대 연동 교적부 및 무고아 부서 선택지 관리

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

1. **초기 부서 및 교구 목록**: 기본 선택지로 어떤 교구와 교육 부서(예: `1~3교구`, `청년부`, `중고등부`, `유초등부`, `새가족부`)를 미리 등록해 둘까요?
2. **직분 및 신급 체계**: 소속 교단 기준에 맞춰 직분(`성도`, `서리집사`, `안수집사`, `권사`, `장로` 등)과 신급(`원입`, `학습`, `유아세례`, `세례`, `입교`) 명칭에서 추가하거나 바꿀 항목이 있습니까?
3. **구동 플랫폼**: macOS 전용 네이티브 앱(`SwiftUI` 및 내장 `SQLite3`)으로 만들지, 윈도우에서도 함께 쓰는 데스크톱 앱(`Electron` 또는 `Tauri`)으로 만들지 확인하십시오.

---

## 2. `[필수 핵심]` 로컬 개인정보 보호 및 데이터 무결성 규칙

1. **로컬 전용 경로 격리 및 파일 권한 잠금** (`POSIX 0700`, `0600`):
   - 성도 실명과 연락처가 담긴 `SQLite` 파일은 프로젝트 소스 폴더나 공개 클라우드 공유 폴더가 아닌 운영체제 사용자 전용 데이터 경로(macOS 기준 `~/Library/Application Support/PastoralCare/`)에 생성합니다.
   - 데이터베이스 폴더 권한은 `0700`, `.sqlite`, `-wal`, `-shm` 파일 권한은 소유자 단독 읽기 및 쓰기(`0600`)로 즉시 제한하고 `.gitignore`에 `*.sqlite*`를 필수 등록합니다.
2. **`SQLite WAL` 모드, 외래키 강제, 바인딩 쿼리 필수**:
   - 연결 직후 `PRAGMA journal_mode = WAL;`, `PRAGMA foreign_keys = ON;`, `sqlite3_busy_timeout(5000)`을 실행합니다.
   - 모든 사용자 입력은 문자열 결합 없이 `?` 파라미터 바인딩(`SQLITE_TRANSIENT`)으로만 전달해 특수문자가 섞인 이름이나 주소에서도 쿼리 깨짐과 인젝션을 원천 차단합니다.
3. **무고아 부서 선택지 관리** (`Orphan-Safe Department Lifecycle`):
   - 기존 교적 데이터를 불러올 때 선택지 테이블(`departments`)에 없는 부서명이 발견되면 자동으로 선택지 목록에 역등록(`Backfill`)하여 드롭다운 UI에서 선택값이 증발하지 않게 보호합니다.
   - 부서 이름을 변경할 때는 단일 트랜잭션 안에서 `departments.name`과 소속 성도 전체의 `members.department`를 동시에 갱신합니다.
   - 소속 인원이 `1`명 이상 남아 있는 부서를 삭제할 때는 반드시 이동할 대상 부서를 먼저 지정받아 일괄 재배정한 뒤에만 삭제를 허용하며 최소 `1`개 이상의 부서 선택지는 항상 남겨 둡니다.
4. **세대 주소 상속, 빠른 세대 편입 및 분리, 가족 구성원 역검색**:
   - 성도 개인의 별도 거주지(`address_override`)가 비어 있으면 소속 세대 주소(`households.address`)를 자동 상속(`effectiveAddress`)합니다.
   - 전용 세대 명부 화면에서 기존 등록 성도를 클릭 한 번으로 특정 세대에 편입하거나 가족 관계를 즉시 변경(`assignMemberHousehold`)할 수 있어야 하며 세대에서 분리(`householdId = nil`)할 때는 가족 호칭을 자동으로 `본인`으로 초기화합니다.
   - 세대 검색창에서는 세대명과 주소뿐 아니라 소속 가족 구성원의 이름, 부서, 구역, 연락처로도 해당 세대가 즉시 검색되게 구성합니다.
   - 과거 장부의 `세대주`, `배우자`, `부모` 표기는 성별 정보를 조합해 `남편`, `아내`, `아버지`, `어머니`, `본인`으로 정규화하여 가정 심방 카드에서 직관적으로 읽히게 합니다.
5. **가상 예시 성도 및 임의 전화번호 시드 생성 절대 금지** (`Zero-Sample-Person Policy`):
   - 앱 최초 실행 시 데이터베이스는 반드시 성도 `0`명, 세대 `0`가구, 심방 `0`건, 기도제목 `0`건의 **완전 빈 상태**로 시작해야 합니다(`1교구`, `청년부` 같은 중립 부서 선택지 목록만 기본 생성).
   - 첫 화면이 비어 보인다는 이유로 가상의 인물 이름, 가상 주소, 임의의 전화번호 숫자 조합을 시드 데이터나 입력창 예시 문구(`placeholder`)에 절대 넣지 마십시오. 무작위로 지어낸 번호가 실제 일반인의 개통 번호와 겹쳐 오발신 민원이 발생할 수 있으므로 연락처 입력 칸 안내 문구는 `"숫자와 하이픈 입력"`처럼 순수 한글 설명만 표기하고 빈 명단일 때는 `첫 성도 등록하기` 안내 화면을 띄웁니다.

---

## 3. `[선택 확장]` 추가 기능 제안

- **대량 명부 첫 이관 마법사**: 기존에 쓰던 엑셀 명부 열 제목을 표준 교적 필드와 대조해 미리보기 후 일괄 등록하는 가져오기 화면을 추가할 수 있습니다.

====================================================================
[참조 원본 코드 및 규칙 모음]
====================================================================

### 참조 원본: `reference/PastoralDirectorySchemaAndStore.swift`

```swift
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
```

====================================================================
[최종 완료 점검표]
====================================================================

교적부 핵심 저장소 구현을 마친 뒤 아래 5가지 기준을 검증시키십시오.

```text
오프라인 교적부 및 부서 선택지 관리 기능을 아래 5가지 기준으로 점검해 주세요.
1) 성도 개인정보가 담긴 SQLite 파일이 프로젝트 폴더 밖의 사용자 전용 경로에 저장되며 파일 권한(0600)과 .gitignore 차단 규칙이 적용되었는가?
2) 모든 SQL 실행에 파라미터 바인딩(?)과 외래키 강제(PRAGMA foreign_keys = ON), WAL 모드가 빠짐없이 설정되었는가?
3) 부서 이름을 변경했을 때 해당 부서에 속한 성도 전원의 소속 부서명이 단일 트랜잭션 안에서 누락 없이 함께 바뀌는가?
4) 소속 성도가 남아 있는 부서를 삭제하려 할 때 이동할 대상 부서를 지정받기 전에는 삭제가 차단되어 유실 인원이 0명인가?
5) 앱을 처음 실행했을 때 가상 예시 성도나 임의 숫자 전화번호(placeholder 포함)가 단 1건도 없이 성도 0명 빈 상태로 시작하며 세대 주소 자동 상속과 만 나이 계산이 정상 동작하는가?
```
~~~~~
