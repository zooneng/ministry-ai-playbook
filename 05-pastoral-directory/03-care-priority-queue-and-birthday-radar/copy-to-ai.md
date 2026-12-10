# 원클릭 AI 학습 통합본 — 심방 사각지대 우선순위 큐 및 이달의 생일 레이더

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

1. **미심방 경보 기준일**: 출석 성도 가운데 마지막 심방 이후 며칠(기본값 `180일`, 약 6개월)이 지나면 심방 사각지대 알림에 올릴까요?
2. **우선순위 가중치 조정**: 환우 및 돌봄필요 성도, 후속 심방 예정자, 장기결석자, 새가족 가운데 목회 현장에서 가장 위에 띄우고 싶은 순서는 무엇입니까?
3. **사용 운영체제**: 맥(`macOS Native` `SwiftUI`)과 윈도우(`Windows`용 앱으로 변환) 가운데 어느 환경에서 사용하십니까?

---

## 2. `[필수 핵심]` 돌봄 사각지대 산출 및 날짜 계산 규칙

1. **이명 성도 자동 제외 및 다중 사유 누적 가중치 산출**:
   - 타 교회로 이명(`transferred`)한 교적은 돌봄 큐와 생일 집계에서 즉시 제외합니다.
   - 단일 사유 하나만 보지 않고 여러 돌봄 신호가 겹친 성도가 최상단에 오르도록 점수를 합산합니다(`돌봄필요 +40`, `수동 심방우선 지정 +35`, `후속 심방 필요 +30`, `장기결석 +25`, `새가족 +20`, `출석 중 180일 이상 미심방 또는 심방 이력 없음 +15`).
2. **가장 이른 후속 심방 예정일 추적**:
   - 한 성도에게 후속 심방이 필요한 과거 일지가 여러 건 있을 때는 빈 문자열이 아닌 가장 이른 예정일(`followUpDate`)을 사유 배지에 함께 표시해 기한 경과 여부를 한눈에 식별하게 합니다.
3. **시간대 오차 없는 순수 달력 일수 계산** (`UTC 정오` 또는 `GMT+0` 자정 고정):
   - `YYYY-MM-DD` 문자열의 일수 차이를 계산할 때 서머타임(`DST`)이나 실행 시각(`시:분:초`)이 섞이면 하루 오차가 발생할 수 있으므로 반드시 고정 그레고리력(`GMT+0`) 자정 기준으로 변환해 일수를 계산합니다.
4. **동점자 가나다순 결정론적 정렬**:
   - 우선순위 점수가 같을 때는 실행할 때마다 명단 순서가 흔들리지 않도록 한국어 표준 이름순(`localizedStandardCompare`)으로 고정 정렬합니다.

---

## 3. `[선택 확장]` 추가 기능 제안

- **음력 생일 병행 표기**: 어르신 교구가 많은 교회에서는 양력 생년월일 옆에 음력 생일 여부를 체크해 해당 월의 양력 환산 일자를 함께 띄우도록 확장할 수 있습니다.

====================================================================
[참조 원본 코드 및 규칙 모음]
====================================================================

### 참조 원본: `reference/CarePriorityQueueEngine.swift`

```swift
import Foundation

public enum CareMemberStatus: String, Codable, Sendable {
  case attending = "출석"
  case newFamily = "새가족"
  case needsCare = "돌봄필요"
  case longAbsent = "장기결석"
  case outOfTown = "타지역체류"
  case transferred = "이명"
}

public struct CareMemberSummary: Identifiable, Sendable {
  public let id: String
  public let name: String
  public let department: String
  public let office: String
  public let birthDate: String
  public let status: CareMemberStatus
  public let needsVisitation: Bool
  public let lastVisitDate: String?

  public init(
    id: String,
    name: String,
    department: String,
    office: String,
    birthDate: String,
    status: CareMemberStatus,
    needsVisitation: Bool,
    lastVisitDate: String?
  ) {
    self.id = id
    self.name = name
    self.department = department
    self.office = office
    self.birthDate = birthDate
    self.status = status
    self.needsVisitation = needsVisitation
    self.lastVisitDate = lastVisitDate
  }
}

public struct FollowUpSignal: Sendable {
  public let memberId: String
  public let followUpNeeded: Bool
  public let followUpDate: String

  public init(memberId: String, followUpNeeded: Bool, followUpDate: String) {
    self.memberId = memberId
    self.followUpNeeded = followUpNeeded
    self.followUpDate = followUpDate
  }
}

public struct CareQueueEntry: Identifiable, Sendable {
  public var id: String { member.id }
  public let member: CareMemberSummary
  public let reasons: [String]
  public let priorityScore: Int
}

public enum CarePriorityQueueEngine {
  public static func parseISODate(_ iso: String) -> Date? {
    let parts = iso.split(separator: "-")
    guard parts.count == 3,
          let y = Int(parts[0]),
          let m = Int(parts[1]),
          let d = Int(parts[2])
    else { return nil }
    var comps = DateComponents()
    comps.calendar = Calendar(identifier: .gregorian)
    comps.timeZone = TimeZone(secondsFromGMT: 0)
    comps.year = y
    comps.month = m
    comps.day = d
    guard comps.isValidDate else { return nil }
    return comps.date
  }

  public static func daysBetween(_ startISO: String, _ endISO: String) -> Int? {
    guard let s = parseISODate(startISO), let e = parseISODate(endISO) else { return nil }
    return Int(e.timeIntervalSince(s) / 86_400.0)
  }

  /// 다중 목양 신호를 합산해 심방 사각지대 성도를 우선순위 순으로 정렬
  public static func deriveCareQueue(
    members: [CareMemberSummary],
    followUps: [FollowUpSignal],
    referenceDateISO: String,
    unvisitedThresholdDays: Int = 180
  ) -> [CareQueueEntry] {
    var earliestFollowUp: [String: String] = [:]
    for item in followUps where item.followUpNeeded {
      if let existing = earliestFollowUp[item.memberId] {
        if !item.followUpDate.isEmpty && (existing.isEmpty || item.followUpDate < existing) {
          earliestFollowUp[item.memberId] = item.followUpDate
        }
      } else {
        earliestFollowUp[item.memberId] = item.followUpDate
      }
    }

    var queue: [CareQueueEntry] = []
    for member in members where member.status != .transferred {
      var reasons: [String] = []
      var score = 0

      if member.status == .needsCare {
        reasons.append("교적 상태 돌봄필요")
        score += 40
      }
      if member.needsVisitation {
        reasons.append("심방 우선 대상")
        score += 35
      }
      if let due = earliestFollowUp[member.id] {
        reasons.append(due.isEmpty ? "후속 심방 필요" : "후속 예정 (\(due))")
        score += 30
      }
      if member.status == .longAbsent {
        reasons.append("장기결석 안부 확인")
        score += 25
      }
      if member.status == .newFamily {
        reasons.append("새가족 정착 돌봄")
        score += 20
      }
      if member.status == .attending {
        if let last = member.lastVisitDate, !last.isEmpty {
          if let elapsed = daysBetween(last, referenceDateISO), elapsed >= unvisitedThresholdDays {
            reasons.append("최근 심방 후 \(elapsed)일 경과")
            score += 15
          }
        } else {
          reasons.append("심방 이력 없음")
          score += 15
        }
      }

      if !reasons.isEmpty {
        queue.append(CareQueueEntry(member: member, reasons: reasons, priorityScore: score))
      }
    }

    return queue.sorted {
      if $0.priorityScore != $1.priorityScore { return $0.priorityScore > $1.priorityScore }
      return $0.member.name.localizedStandardCompare($1.member.name) == .orderedAscending
    }
  }

  /// 이명 성도를 제외한 해당 월의 양력 생일자 일자순 추출
  public static func monthBirthdays(
    members: [CareMemberSummary],
    month: Int
  ) -> [(member: CareMemberSummary, day: Int)] {
    guard (1...12).contains(month) else { return [] }
    var cal = Calendar(identifier: .gregorian)
    cal.timeZone = TimeZone(secondsFromGMT: 0) ?? .current
    var result: [(CareMemberSummary, Int)] = []
    for m in members where m.status != .transferred {
      let parts = m.birthDate.trimmingCharacters(in: .whitespacesAndNewlines).split(separator: "-")
      guard parts.count == 3,
            let yVal = Int(parts[0]),
            let mVal = Int(parts[1]),
            let day = Int(parts[2]),
            mVal == month
      else { continue }
      let comps = DateComponents(calendar: cal, timeZone: cal.timeZone, year: yVal, month: mVal, day: day)
      if comps.isValidDate {
        result.append((m, day))
      }
    }
    return result.sorted {
      if $0.1 != $1.1 { return $0.1 < $1.1 }
      return $0.0.name.localizedStandardCompare($1.0.name) == .orderedAscending
    }
  }
}
```

====================================================================
[최종 완료 점검표]
====================================================================

목양 현황판 우선순위 큐 구현을 마친 뒤 아래 5가지 기준을 검증시키십시오.

```text
심방 우선순위 큐 및 생일 레이더 기능을 아래 5가지 기준으로 점검해 주세요.
1) 교적 상태가 '이명'인 성도는 돌봄 우선순위 명단과 이달의 생일자 목록 양쪽에서 모두 자동으로 제외되는가?
2) 출석 성도 가운데 심방 이력이 전혀 없거나 마지막 심방일로부터 기준일(180일) 이상 지난 성도가 누락 없이 사각지대 명단에 표시되는가?
3) 돌봄필요 상태이면서 후속 심방 예정일까지 걸려 있는 복합 돌봄 대상자가 단일 사유 대상자보다 상단에 배치되는가?
4) 일수 차이 계산이 실행 시각(오전과 오후)이나 컴퓨터 시간대 변경에 흔들리지 않고 순수 달력 일수 기준으로 정확히 계산되는가?
5) 우선순위 점수가 동일한 성도들이 새로고침할 때마다 순서가 뒤바뀌지 않고 가나다순으로 일정하게 정렬되는가?
```
~~~~~
