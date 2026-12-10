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
