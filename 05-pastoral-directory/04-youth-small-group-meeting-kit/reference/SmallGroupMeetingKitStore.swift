import Foundation

public struct BalanceQuestionItem: Identifiable, Sendable {
  public let id: String
  public let optionA: String
  public let optionB: String
}

public enum SmallGroupKitCatalog {
  public static let foodOptions: [String] = [
    "한식", "양식", "일식", "중식", "분식", "아시안",
  ]

  public static let positionOptions: [String] = [
    "찬양 인도", "레크리에이션", "예배 전 모닝콜", "회계",
    "악기", "요리", "사진 촬영", "식사 섬김",
  ]

  public static let balanceQuestions: [BalanceQuestionItem] = [
    BalanceQuestionItem(id: "q1", optionA: "오전 9시 예배", optionB: "오후 9시 예배"),
    BalanceQuestionItem(id: "q2", optionA: "평생 밀가루 금지", optionB: "평생 치킨 금지"),
    BalanceQuestionItem(id: "q3", optionA: "혼자 뷔페", optionB: "혼자 놀이공원"),
    BalanceQuestionItem(id: "q4", optionA: "야외 활동", optionB: "실내 활동"),
    BalanceQuestionItem(id: "q5", optionA: "전화 통화", optionB: "메신저 톡"),
    BalanceQuestionItem(id: "q6", optionA: "부먹", optionB: "찍먹"),
    BalanceQuestionItem(id: "q7", optionA: "유튜브 금지", optionB: "인스타 금지"),
    BalanceQuestionItem(id: "q8", optionA: "여름 수련회", optionB: "겨울 수련회"),
    BalanceQuestionItem(id: "q9", optionA: "찬양 인도", optionB: "대표 기도"),
    BalanceQuestionItem(id: "q10", optionA: "평생 학생", optionB: "평생 직장인"),
  ]
}

/// 해마다 문항이 추가되어도 기존 저장분 디코딩이 절대 실패하지 않는 하위 호환 4파트 만남 키트 모델
public struct SmallGroupMeetingKitData: Hashable, Codable, Sendable {
  // Part 01. 자기소개 (13문항)
  public var phone: String = ""
  public var birthDate: String = ""
  public var livingArea: String = ""
  public var familyMembersText: String = ""
  public var schoolOrMajor: String = ""
  public var vision: String = ""
  public var selfColor: String = ""
  public var churchCameReason: String = ""
  public var favoriteMovie: String = ""
  public var dreamTravel: String = ""
  public var tenYearsFuture: String = ""
  public var broadcastWords: String = ""

  // Part 02. 나 사용법 (12문항)
  public var favoriteDrink: String = ""
  public var favoriteFoods: [String] = []
  public var favoriteFoodOther: String = ""
  public var cannotEatFood: String = ""
  public var recommendPlace: String = ""
  public var recommendMenu: String = ""
  public var happyWords: String = ""
  public var dislikeWords: String = ""
  public var memorableGift: String = ""
  public var memorableEvent: String = ""
  public var myStrength: String = ""
  public var myWeakness: String = ""
  public var groupPlaceToGo: String = ""
  public var whoIsGodToMe: String = ""
  public var communityPositions: [String] = []
  public var communityPositionOther: String = ""

  // Part 03. 뇌 구조 및 간단 MBTI
  public var brainStructureNotes: String = ""
  public var mbtiEI: String = ""
  public var mbtiSN: String = ""
  public var mbtiFT: String = ""
  public var mbtiJP: String = ""
  public var mbtiSummary: String = ""

  // Part 04. 밸런스 게임 및 삶의 나눔
  public var balanceSelections: [String: String] = [:]
  public var concernAndPrayer: String = ""

  public init() {}

  enum CodingKeys: String, CodingKey {
    case phone, birthDate, livingArea, familyMembersText, schoolOrMajor, vision
    case selfColor, churchCameReason, favoriteMovie, dreamTravel, tenYearsFuture, broadcastWords
    case favoriteDrink, favoriteFoods, favoriteFoodOther, cannotEatFood
    case recommendPlace, recommendMenu, happyWords, dislikeWords
    case memorableGift, memorableEvent, myStrength, myWeakness
    case groupPlaceToGo, whoIsGodToMe, communityPositions, communityPositionOther
    case brainStructureNotes, mbtiEI, mbtiSN, mbtiFT, mbtiJP, mbtiSummary
    case balanceSelections, concernAndPrayer
  }

  public init(from decoder: Decoder) throws {
    let c = try decoder.container(keyedBy: CodingKeys.self)
    phone = (try? c.decode(String.self, forKey: .phone)) ?? ""
    birthDate = (try? c.decode(String.self, forKey: .birthDate)) ?? ""
    livingArea = (try? c.decode(String.self, forKey: .livingArea)) ?? ""
    familyMembersText = (try? c.decode(String.self, forKey: .familyMembersText)) ?? ""
    schoolOrMajor = (try? c.decode(String.self, forKey: .schoolOrMajor)) ?? ""
    vision = (try? c.decode(String.self, forKey: .vision)) ?? ""
    selfColor = (try? c.decode(String.self, forKey: .selfColor)) ?? ""
    churchCameReason = (try? c.decode(String.self, forKey: .churchCameReason)) ?? ""
    favoriteMovie = (try? c.decode(String.self, forKey: .favoriteMovie)) ?? ""
    dreamTravel = (try? c.decode(String.self, forKey: .dreamTravel)) ?? ""
    tenYearsFuture = (try? c.decode(String.self, forKey: .tenYearsFuture)) ?? ""
    broadcastWords = (try? c.decode(String.self, forKey: .broadcastWords)) ?? ""
    favoriteDrink = (try? c.decode(String.self, forKey: .favoriteDrink)) ?? ""
    favoriteFoods = (try? c.decode([String].self, forKey: .favoriteFoods)) ?? []
    favoriteFoodOther = (try? c.decode(String.self, forKey: .favoriteFoodOther)) ?? ""
    cannotEatFood = (try? c.decode(String.self, forKey: .cannotEatFood)) ?? ""
    recommendPlace = (try? c.decode(String.self, forKey: .recommendPlace)) ?? ""
    recommendMenu = (try? c.decode(String.self, forKey: .recommendMenu)) ?? ""
    happyWords = (try? c.decode(String.self, forKey: .happyWords)) ?? ""
    dislikeWords = (try? c.decode(String.self, forKey: .dislikeWords)) ?? ""
    memorableGift = (try? c.decode(String.self, forKey: .memorableGift)) ?? ""
    memorableEvent = (try? c.decode(String.self, forKey: .memorableEvent)) ?? ""
    myStrength = (try? c.decode(String.self, forKey: .myStrength)) ?? ""
    myWeakness = (try? c.decode(String.self, forKey: .myWeakness)) ?? ""
    groupPlaceToGo = (try? c.decode(String.self, forKey: .groupPlaceToGo)) ?? ""
    whoIsGodToMe = (try? c.decode(String.self, forKey: .whoIsGodToMe)) ?? ""
    communityPositions = (try? c.decode([String].self, forKey: .communityPositions)) ?? []
    communityPositionOther = (try? c.decode(String.self, forKey: .communityPositionOther)) ?? ""
    brainStructureNotes = (try? c.decode(String.self, forKey: .brainStructureNotes)) ?? ""
    mbtiEI = (try? c.decode(String.self, forKey: .mbtiEI)) ?? ""
    mbtiSN = (try? c.decode(String.self, forKey: .mbtiSN)) ?? ""
    mbtiFT = (try? c.decode(String.self, forKey: .mbtiFT)) ?? ""
    mbtiJP = (try? c.decode(String.self, forKey: .mbtiJP)) ?? ""
    mbtiSummary = (try? c.decode(String.self, forKey: .mbtiSummary)) ?? ""
    balanceSelections = (try? c.decode([String: String].self, forKey: .balanceSelections)) ?? [:]
    concernAndPrayer = (try? c.decode(String.self, forKey: .concernAndPrayer)) ?? ""
  }

  /// 4개 지표(E/I, S/N, F/T, J/P) 선택값을 조합해 유효한 4글자 MBTI 문자열 산출 (일부 해제 또는 오기재 시 초기화)
  public mutating func recomputeMBTISummary() {
    let axes = [mbtiEI, mbtiSN, mbtiFT, mbtiJP].map { $0.trimmingCharacters(in: .whitespacesAndNewlines).uppercased() }
    if ["E", "I"].contains(axes[0]),
       ["S", "N"].contains(axes[1]),
       ["F", "T"].contains(axes[2]),
       ["J", "P"].contains(axes[3]) {
      mbtiSummary = axes.joined()
    } else {
      mbtiSummary = ""
    }
  }

  /// 비공개 가림막 상태를 반영한 인쇄용 텍스트 요약 생성
  public func buildPrintableSummary(memberName: String, department: String, recordedDate: String, privacyMasked: Bool) -> String {
    var lines: [String] = []
    lines.append("\(memberName) (\(department)) — 소그룹 만남 키트 (\(recordedDate))")
    lines.append("[PART 01] 거주지: \(livingArea) | 전공 및 직장: \(schoolOrMajor) | 비전: \(vision)")
    lines.append("[PART 02] 선호 음료: \(favoriteDrink) | 못 먹는 음식: \(cannotEatFood) | 기쁜 말: \(happyWords)")
    lines.append("[PART 03] 뇌 구조: \(brainStructureNotes) | MBTI: \(mbtiSummary)")
    if !privacyMasked && !concernAndPrayer.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty {
      lines.append("[PART 04] 고민 및 기도제목: \(concernAndPrayer)")
    }
    return lines.joined(separator: "\n")
  }
}
