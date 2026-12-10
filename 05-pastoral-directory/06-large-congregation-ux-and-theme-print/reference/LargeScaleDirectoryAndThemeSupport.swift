import AppKit
import Foundation
import SwiftUI

// Command Line Tools 단독 환경에서 SwiftUIMacros 외부 플러그인 의존 없이 SwiftUI.State 구조체를 직접 바인딩
public typealias ViewState<Value> = SwiftUI.State<Value>

public enum AppAppearanceMode: String, CaseIterable, Codable, Identifiable, Sendable {
  case system = "시스템 설정 연동"
  case light = "라이트 모드"
  case dark = "다크 모드"

  public var id: String { rawValue }

  public var swiftUIColorScheme: ColorScheme? {
    switch self {
    case .system: return nil
    case .light: return .light
    case .dark: return .dark
    }
  }

  public var symbolName: String {
    switch self {
    case .system: return "circle.lefthalf.filled"
    case .light: return "sun.max.fill"
    case .dark: return "moon.stars.fill"
    }
  }

  @MainActor
  public func applyToApplication() {
    switch self {
    case .system:
      NSApplication.shared.appearance = nil
    case .light:
      NSApplication.shared.appearance = NSAppearance(named: .aqua)
    case .dark:
      NSApplication.shared.appearance = NSAppearance(named: .darkAqua)
    }
  }
}

public enum DirectoryDisplayMode: String, CaseIterable, Identifiable, Sendable {
  case split = "분할 상세"
  case table = "전체 표"

  public var id: String { rawValue }
}

public struct ScaleMemberItem: Identifiable, Hashable, Sendable {
  public let id: String
  public let name: String
  public let office: String
  public let department: String
  public let cellGroup: String
  public let phone: String
  public let birthDate: String
  public let registeredDate: String
  public let householdId: String?
  public let householdName: String?
  public let lastVisitDate: String?

  public init(
    id: String,
    name: String,
    office: String,
    department: String,
    cellGroup: String,
    phone: String,
    birthDate: String,
    registeredDate: String,
    householdId: String?,
    householdName: String?,
    lastVisitDate: String?
  ) {
    self.id = id
    self.name = name
    self.office = office
    self.department = department
    self.cellGroup = cellGroup
    self.phone = phone
    self.birthDate = birthDate
    self.registeredDate = registeredDate
    self.householdId = householdId
    self.householdName = householdName
    self.lastVisitDate = lastVisitDate
  }
}

/// 수백 명 규모에서도 지연 없이 미심방 대상자를 최상단으로 끌어올리는 7종 정렬기
public enum MemberSortOrder: String, CaseIterable, Identifiable, Sendable {
  case nameAsc = "이름 가나다순"
  case leastRecentVisit = "미심방 및 오래된 순"
  case recentVisit = "최근 심방순"
  case cellGroup = "구역 및 순별"
  case birthDateAsc = "연령 높은순"
  case birthDateDesc = "연령 낮은순"
  case registeredDesc = "최근 등록순"

  public var id: String { rawValue }

  public func sort(_ members: [ScaleMemberItem]) -> [ScaleMemberItem] {
    switch self {
    case .nameAsc:
      return members.sorted { $0.name.localizedStandardCompare($1.name) == .orderedAscending }

    case .leastRecentVisit:
      return members.sorted { a, b in
        let da = a.lastVisitDate ?? ""
        let db = b.lastVisitDate ?? ""
        if da.isEmpty != db.isEmpty { return da.isEmpty }
        if da != db { return da < db }
        return a.name.localizedStandardCompare(b.name) == .orderedAscending
      }

    case .recentVisit:
      return members.sorted { a, b in
        let da = a.lastVisitDate ?? ""
        let db = b.lastVisitDate ?? ""
        if da.isEmpty != db.isEmpty { return !da.isEmpty }
        if da != db { return da > db }
        return a.name.localizedStandardCompare(b.name) == .orderedAscending
      }

    case .cellGroup:
      return members.sorted { a, b in
        if a.cellGroup.isEmpty != b.cellGroup.isEmpty { return !a.cellGroup.isEmpty }
        let cmp = a.cellGroup.localizedStandardCompare(b.cellGroup)
        if cmp != .orderedSame { return cmp == .orderedAscending }
        return a.name.localizedStandardCompare(b.name) == .orderedAscending
      }

    case .birthDateAsc:
      return members.sorted { a, b in
        if a.birthDate.isEmpty != b.birthDate.isEmpty { return !a.birthDate.isEmpty }
        if a.birthDate != b.birthDate { return a.birthDate < b.birthDate }
        return a.name.localizedStandardCompare(b.name) == .orderedAscending
      }

    case .birthDateDesc:
      return members.sorted { a, b in
        if a.birthDate.isEmpty != b.birthDate.isEmpty { return !a.birthDate.isEmpty }
        if a.birthDate != b.birthDate { return a.birthDate > b.birthDate }
        return a.name.localizedStandardCompare(b.name) == .orderedAscending
      }

    case .registeredDesc:
      return members.sorted { a, b in
        if a.registeredDate.isEmpty != b.registeredDate.isEmpty { return !a.registeredDate.isEmpty }
        if a.registeredDate != b.registeredDate { return a.registeredDate > b.registeredDate }
        return a.name.localizedStandardCompare(b.name) == .orderedAscending
      }
    }
  }
}

/// 수백 명의 교적에서도 O(1) 조회를 보장하는 사전 해시 색인 빌더
public enum DirectoryLookupIndex {
  public static func buildHouseholdIndexes(members: [ScaleMemberItem]) -> (
    membersByHouseholdId: [String: [ScaleMemberItem]],
    lastVisitByHouseholdId: [String: String]
  ) {
    var grouped: [String: [ScaleMemberItem]] = [:]
    var lastVisit: [String: String] = [:]

    for m in members {
      guard let hhId = m.householdId, !hhId.isEmpty else { continue }
      grouped[hhId, default: []].append(m)
      if let lv = m.lastVisitDate, !lv.isEmpty {
        if let prev = lastVisit[hhId] {
          if lv > prev { lastVisit[hhId] = lv }
        } else {
          lastVisit[hhId] = lv
        }
      }
    }
    return (grouped, lastVisit)
  }
}

/// 수백 명 드롭다운 스크롤을 대체하는 실시간 검색형 성도 팝오버 선택기
public struct SearchableMemberPopoverPicker: View {
  public let members: [ScaleMemberItem]
  public let departmentNames: [String]
  @Binding public var selectedMemberId: String
  public var placeholder: String = "성도를 검색하여 선택하세요"

  @ViewState private var isPresented: Bool = false
  @ViewState private var query: String = ""
  @ViewState private var departmentFilter: String = "전체"
  @FocusState private var searchFocused: Bool

  public init(
    members: [ScaleMemberItem],
    departmentNames: [String],
    selectedMemberId: Binding<String>,
    placeholder: String = "성도를 검색하여 선택하세요"
  ) {
    self.members = members
    self.departmentNames = departmentNames
    self._selectedMemberId = selectedMemberId
    self.placeholder = placeholder
  }

  private var selectedMember: ScaleMemberItem? {
    members.first(where: { $0.id == selectedMemberId })
  }

  private var filtered: [ScaleMemberItem] {
    let q = query.trimmingCharacters(in: .whitespacesAndNewlines).lowercased()
    let qDigits = q.filter(\.isNumber)
    return members.filter { m in
      if departmentFilter != "전체" && m.department != departmentFilter { return false }
      if q.isEmpty { return true }
      let phoneDigits = m.phone.filter(\.isNumber)
      let hay = [m.name, m.office, m.department, m.cellGroup, m.phone, phoneDigits, m.householdName ?? ""]
        .joined(separator: " ")
        .lowercased()
      if hay.contains(q) { return true }
      if !qDigits.isEmpty && q.allSatisfy({ $0.isNumber || $0 == "-" || $0 == " " }) {
        return phoneDigits.contains(qDigits)
      }
      return false
    }
  }

  public var body: some View {
    Button {
      query = ""
      isPresented.toggle()
    } label: {
      HStack(spacing: 6) {
        Image(systemName: "person.crop.circle").foregroundStyle(.teal)
        if let m = selectedMember {
          Text("\(m.name) (\(m.office), \(m.department))")
            .lineLimit(1)
            .foregroundStyle(.primary)
        } else {
          Text(placeholder)
            .lineLimit(1)
            .foregroundStyle(.secondary)
        }
        Spacer(minLength: 4)
        Image(systemName: "chevron.up.chevron.down")
          .font(.caption2.bold())
          .foregroundStyle(.secondary)
      }
      .padding(.horizontal, 9)
      .padding(.vertical, 5)
    }
    .buttonStyle(.plain)
    .popover(isPresented: $isPresented, arrowEdge: .bottom) {
      VStack(spacing: 8) {
        TextField("이름, 부서, 구역, 연락처, 세대명 검색", text: $query)
          .textFieldStyle(.roundedBorder)
          .focused($searchFocused)

        HStack {
          Picker("부서", selection: $departmentFilter) {
            Text("전체 부서").tag("전체")
            ForEach(departmentNames, id: \.self) { dep in
              Text(dep).tag(dep)
            }
          }
          .labelsHidden()
          Spacer()
          Text("검색 결과 \(filtered.count)명")
            .font(.caption2)
            .foregroundStyle(.secondary)
        }

        List(filtered) { m in
          Button {
            selectedMemberId = m.id
            isPresented = false
          } label: {
            HStack {
              Text("\(m.name) (\(m.office), \(m.department))")
              Spacer()
              if m.id == selectedMemberId {
                Image(systemName: "checkmark.circle.fill").foregroundStyle(.teal)
              }
            }
          }
          .buttonStyle(.plain)
        }
        .listStyle(.plain)
      }
      .padding(10)
      .frame(width: 360, height: 360)
      .onAppear { searchFocused = true }
    }
  }
}

/// 다크 모드가 켜진 상태에서도 항상 흰 종이에 검정 글씨로 다중 페이지 잘림 없이 출력되게 보장하는 인쇄 보호 유틸리티
public enum DarkModeSafePrinter {
  @MainActor
  public static func makePrintReadyTextView(attributedText: NSAttributedString, printableWidth: CGFloat) -> NSTextView {
    let textView = NSTextView(frame: NSRect(x: 0, y: 0, width: printableWidth, height: 800))
    textView.appearance = NSAppearance(named: .aqua)
    textView.drawsBackground = false
    textView.isHorizontallyResizable = false
    textView.isVerticallyResizable = true
    textView.textContainer?.containerSize = NSSize(width: printableWidth, height: .greatestFiniteMagnitude)
    textView.textContainer?.widthTracksTextView = true
    textView.textStorage?.setAttributedString(attributedText)
    if let tc = textView.textContainer, let lm = textView.layoutManager {
      lm.ensureLayout(for: tc)
      let used = lm.usedRect(for: tc)
      textView.setFrameSize(NSSize(width: printableWidth, height: max(ceil(used.height) + 24, 100)))
    }
    return textView
  }
}
