# 원클릭 AI 학습 통합본 — 다음세대 및 청년부 4파트 소그룹 만남 키트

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

1. **적용 대상 부서**: 기본 활성화 부서(`중고등부`, `청년부`) 외에 `대학부`나 `새가족부`에도 만남 키트 탭을 켤까요?
2. **밸런스 게임 및 문항 맞춤화**: 기본 밸런스 게임 10문항(`오전 9시 예배 vs 오후 9시 예배` 등)과 공동체 봉사 포지션 선택지를 우리 부서 분위기에 맞게 바꿀 항목이 있습니까?
3. **사용 운영체제**: 맥(`macOS Native` `SwiftUI`)과 윈도우(`Windows`용 데스크톱 또는 웹 양식으로 변환) 가운데 어느 환경에서 사용하십니까?

---

## 2. `[필수 핵심]` 부서별 조건부 노출 및 교적 동기화 규칙

1. **장년 교구 화면 복잡도를 해치지 않는 부서별 스위치 제어** (`is_youth_kit_enabled`):
   - 장년 교구 교적 카드에까지 밸런스 게임과 `MBTI` 탭이 항상 뜨면 화면이 산만해집니다. 반드시 부서 설정의 `is_youth_kit_enabled` 플래그가 켜져 있거나 직분이 `학생`, `청년`인 성도에게만 하위 탭을 노출합니다.
2. **문항 추가나 변경에도 깨지지 않는 하위 호환 `JSON` 디코더**:
   - 해마다 아이스브레이킹 문항이 조금씩 바뀌더라도 작년 데이터가 열리지 않는 오류를 막기 위해, `meeting_kits.data_json` 역직렬화(`init(from:)`) 시 누락된 키는 모두 안전한 빈 문자열이나 빈 배열 기본값으로 복원합니다.
3. **연락처, 생년월일, 기도제목 원자적 양방향 연동**:
   - 만남 키트를 저장할 때 `기본 교적 동기화` 옵션이 켜져 있으면 입력된 전화번호와 생년월일을 `members` 테이블에도 함께 갱신하고 마지막 칸의 `고민 및 기도제목`은 `기도수첩 등록` 체크 시 비공개 여부를 반영해 `prayer_items` 테이블에 한 트랜잭션으로 추가합니다.
4. **비공개 가림막 연동 인쇄 및 내보내기 보호**:
   - 조장이나 반 교사에게 만남 키트 인쇄물(`Cmd+P`)을 나눠 줄 때 상단 `비공개 가림` 스위치가 켜져 있으면 마지막 `고민 및 기도제목` 문단은 인쇄물과 엑셀 시트에서 즉시 제외합니다.

---

## 3. `[선택 확장]` 추가 기능 제안

- **모바일 웹 설문 링크 반입**: 새 학기 첫 주에 학생 각자의 스마트폰에서 작성한 `JSON` 응답 파일을 드래그해 해당 이름의 교적 만남 키트로 일괄 병합하는 기능을 추가할 수 있습니다.

====================================================================
[참조 원본 코드 및 규칙 모음]
====================================================================

### 참조 원본: `reference/SmallGroupMeetingKitStore.swift`

```swift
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
```

====================================================================
[최종 완료 점검표]
====================================================================

소그룹 만남 키트 구현을 마친 뒤 아래 5가지 기준을 검증시키십시오.

```text
소그룹 만남 키트 기능을 아래 5가지 기준으로 점검해 주세요.
1) 부서 관리에서 만남 키트가 활성화된 부서(중고등부, 청년부 등) 성도에게만 탭이 나타나고 일반 장년 교구 화면은 간결하게 유지되는가?
2) 일부 항목이 비어 있거나 과거 버전에서 저장된 JSON 데이터를 불러올 때 디코딩 오류 없이 빈칸 기본값으로 안전하게 열리는가?
3) 만남 키트에서 수정한 전화번호와 생년월일이 저장 즉시 해당 성도의 기본 교적 정보에도 일치하게 반영되는가?
4) 4파트 마지막 칸에 적은 고민 및 기도제목이 체크박스 선택에 따라 중보기도 수첩의 공개 또는 비공개 항목으로 자동 등록되는가?
5) '비공개 가림' 스위치를 켜고 만남 키트를 인쇄하거나 엑셀로 추출했을 때 개인 고민 및 기도제목 칸이 노출되지 않고 가려지는가?
```
~~~~~
