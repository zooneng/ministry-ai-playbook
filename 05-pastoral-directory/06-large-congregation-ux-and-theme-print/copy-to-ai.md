# 원클릭 AI 학습 통합본 — 수백 명 규모 고속 탐색 UI, 검색형 선택기, 다크 모드 인쇄 보호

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

1. **예상 재적 규모**: 현재 관리할 교적 인원과 세대 수가 대략 몇 명(예: `100명 미만`, `300~500명`, `1,000명 이상`) 수준입니까?
2. **기본 열람 화면**: 교적부와 세대 명부를 열었을 때 좌우 **분할 상세 화면**을 기본으로 띄울까요, 한눈에 많은 인원을 비교하는 **전체 표 화면**을 기본으로 띄울까요?
3. **사용 운영체제**: 맥(`macOS Native` `SwiftUI`)과 윈도우(`Windows`용 데스크톱 또는 웹앱으로 변환) 가운데 어느 환경에서 사용하십니까?

---

## 2. `[필수 핵심]` 대규모 탐색 성능, 검색형 선택기, 외관 및 인쇄 보호 규칙

1. **성도 교적부 및 전용 세대 명부의 이중 열람 모드** (`분할 상세` vs `전체 표`):
   - 좌측 사이드바에 `전체 교적부`와 별도로 독립된 **`세대 명부`** 메뉴(가구 인원수 필터: `전체 세대`, `2인 이상 가족`, `1인 세대`, `구성원 미연결`)를 배치합니다.
   - 두 화면 모두 상단 세그먼트 스위치로 좌우 **분할 상세 보기**(`HSplitView`)와 다중 열 **전체 표 보기**(`Table`)를 즉시 오갈 수 있어야 하며 구역 및 순 세부 필터를 함께 제공합니다.
2. **`O(1)` 사전 해시 색인 및 미심방 최우선 7종 정렬**:
   - 목록 행을 그릴 때마다 전체 배열을 반복 순회(`O(N^2)`)하지 않도록 데이터 로드 시점에 세대별 가족 목록(`membersByHouseholdId`), 세대별 최근 심방일(`lastVisitByHouseholdId`), 성도별 만남 키트(`kitByMemberId`) 딕셔너리를 미리 계산해 둡니다.
   - 성도 정렬(`이름 가나다순`, `미심방 및 오래된 순`, `최근 심방순`, `구역 및 순별`, `연령 높은순`, `연령 낮은순`, `최근 등록순`)과 세대 정렬에서 `미심방 및 오래된 순`을 선택하면 **심방 이력이 아예 없는 성도와 세대가 날짜가 있는 항목보다 항상 최상단**에 오르도록 정렬식을 고정합니다.
3. **긴 드롭다운을 대체하는 검색형 팝오버 선택기** (`SearchableMemberPicker`, `SearchableHouseholdPicker`):
   - 심방 대상 성도 지정, 기도제목 작성자 선택, 세대 편입 시 기본 `Picker` 드롭다운 대신 버튼을 누르면 즉시 검색창에 커서가 놓이는 팝오버 리스트를 띄우고 이름, 직분, 부서, 구역, 연락처, 가족 구성원 이름으로 실시간 필터링합니다.
4. **영속 외관 테마 전환** (`Cmd+Shift+T`) **및 다크 모드 인쇄 오염 방지**:
   - 상단 툴바와 단축키(`Cmd+Shift+T`)로 `시스템 설정 연동`, `라이트 모드`, `다크 모드`를 전환하고 선택값을 로컬 설정(`UserDefaults`)에 보존합니다. 메인 창뿐 아니라 팝업 시트(`.sheet`)에도 동일한 `.preferredColorScheme`을 전달해 시트만 색상이 어긋나는 현상을 막습니다.
   - 다크 모드 상태에서 인쇄(`Cmd+P`)를 실행하더라도 종이 배경이 검게 찍히거나 글씨가 희게 반전되지 않도록 인쇄용 텍스트 뷰에 반드시 `appearance = NSAppearance(named: .aqua)`, `drawsBackground = false`, 글자색 `NSColor.black`을 명시합니다.
5. **무거운 `Xcode` 없는 `Command Line Tools` 단독 빌드 호환성** (`ViewState` 별칭):
   - 사역자 맥북에 수십 기가바이트짜리 `Xcode` 본체 없이 기본 `Command Line Tools`만 설치된 환경에서는 최신 SDK의 `@State` 외부 매크로 플러그인(`SwiftUIMacros`) 탐색 오류가 발생할 수 있으므로 `typealias ViewState<Value> = SwiftUI.State<Value>` 별칭을 선언해 프로퍼티 래퍼 구조체로 직접 바인딩합니다.

---

## 3. `[선택 확장]` 추가 기능 제안

- **초성 빠른 검색**: 검색창에 `ㅊㄴㅂ`처럼 부서명이나 성도 이름의 한글 초성만 입력해도 일치하는 항목이 즉시 매칭되도록 초성 분해 필터를 추가할 수 있습니다.

====================================================================
[참조 원본 코드 및 규칙 모음]
====================================================================

### 참조 원본: `reference/LargeScaleDirectoryAndThemeSupport.swift`

```swift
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
```

====================================================================
[최종 완료 점검표]
====================================================================

대규모 탐색 UI 및 외관 테마 인쇄 보호 구현을 마친 뒤 아래 5가지 기준을 검증시키십시오.

```text
대규모 교적 탐색 UI, 검색형 선택기, 다크 모드 인쇄 보호 기능을 아래 5가지 기준으로 점검해 주세요.
1) 성도 500명 및 세대 150가구가 등록된 상태에서도 좌우 분할 상세 보기와 전체 표 보기 전환 시 버벅임 없이 즉시 렌더링되는가?
2) 성도와 세대 정렬에서 '미심방 및 오래된 순'을 선택했을 때 심방 이력이 없는 대상이 날짜가 있는 대상보다 항상 맨 위에 배치되는가?
3) 심방 작성 창과 세대 연결 창에서 긴 드롭다운 대신 실시간 검색 팝오버 선택기가 열리며 이름, 부서, 구역, 가족 구성원 이름으로 즉시 검색되는가?
4) 단축키(Cmd+Shift+T)와 상단 메뉴로 라이트 모드, 다크 모드, 시스템 연동을 전환했을 때 메인 창과 팝업 시트의 외관 색상이 일치하며 재실행 후에도 유지되는가?
5) 화면을 다크 모드로 켜 둔 상태에서 교적 카드나 만남 키트를 인쇄(Cmd+P)했을 때 종이 배경 오염 없이 흰 바탕에 검정 글씨로 선명하게 출력되는가?
```
~~~~~
