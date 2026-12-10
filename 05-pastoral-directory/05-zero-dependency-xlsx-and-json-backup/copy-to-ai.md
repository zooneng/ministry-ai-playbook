# 원클릭 AI 학습 통합본 — 외부 라이브러리 없는 5시트 엑셀 추출 및 전체 백업 복원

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

1. **엑셀 통합 문서 시트 구성**: 기본 5개 시트(`성도 교적부`, `세대 목록`, `심방 기록`, `기도제목`, `소그룹 만남 키트`) 외에 당회나 제직회 보고용 요약 시트를 추가할까요?
2. **백업 파일 보관 방식**: 전체 `JSON` 백업 파일을 일반 문서로 내보낼지, 교역자 인수인계용 비밀번호 암호화(`AES-GCM`) 옵션을 함께 둘지 확인하십시오.
3. **사용 운영체제**: 맥(`macOS Native` `Swift` 및 `zlib`)과 윈도우(`Windows`용 스택으로 변환) 가운데 어느 환경에서 사용하십니까?

---

## 2. `[필수 핵심]` `OpenXML` 무결성, 수식 인젝션 방어, 원자적 복원 규칙

1. **외부 의존성 없는 표준 `ECMA-376 OpenXML` 및 `PKZIP` 조립**:
   - 시스템 내장 `zlib`(`raw deflate`, `CRC32`, `UTF-8` 파일명 플래그 `0x0800`)만으로 `[Content_Types].xml`, `_rels/.rels`, `xl/workbook.xml`, `xl/styles.xml`, 시트별 `sheetN.xml`을 압축해 엑셀, 한셀, 넘버스 모두에서 경고 창 없이 열리는 `.xlsx`를 생성합니다.
   - 허용되지 않는 제어 문자(`0x00`~`0x1F` 중 탭과 줄바꿈 제외)와 `XML` 예약 문자(`&`, `<`, `>`, `"`, `'`)를 전수 이스케이프하고 시트 이름의 `/` 문자 및 `31`자 초과 길이를 안전하게 잘라냅니다.
2. **한글 전각 폭 기반 열 너비 계산 및 첫 행 틀 고정**:
   - 한글 음절(`U+AC00`~`U+D7AF`)은 영문 폭의 약 `2.05`배로 계산해 열 너비(`customWidth="1"`)를 지정하고 `<pane ySplit="1" state="frozen"/>`과 `<autoFilter>`를 기본 적용합니다.
   - 단일 시트 `CSV` 추출을 병행할 때는 반드시 파일 맨 앞에 `UTF-8 BOM`(`\u{FEFF}`)과 `CRLF` 줄바꿈을 붙여 윈도우 엑셀에서 한글이 깨지지 않게 합니다.
3. **스프레드시트 수식 실행 방어** (`Formula Injection Sanitization`):
   - 메모나 외부 입력 문자열이 `=`, `+`, `-`, `@` 기호로 시작하면 엑셀에서 열 때 수식이나 외부 명령으로 오작동할 위험이 있습니다. 텍스트 셀과 `CSV` 내보내기 시 수식 시작 문자 앞에 작은따옴표(`'`)를 덧붙여 순수 문자열로 고정합니다.
4. **전부 성공 아니면 원상 유지되는 원자적 `JSON` 백업 복원**:
   - 백업 파일 복원 시 스키마 식별자(`app`, `version`)를 먼저 검증한 뒤 반드시 단일 `SQLite` 트랜잭션(`BEGIN` ~ `COMMIT`, 오류 시 `ROLLBACK`) 안에서 기존 테이블 교체와 외래키 순서 삽입을 마쳐 손상된 파일로 기존 교적이 날아가는 사고를 원천 차단합니다.

---

## 3. `[선택 확장]` 추가 기능 제안

- **앱 종료 시 로컬 롤링 자동 백업**: 앱을 닫을 때 최근 `5`개 시점의 백업본을 로컬 전용 폴더에 자동 순환 보관하여 실수로 교적을 지웠을 때도 즉시 되돌릴 수 있게 확장할 수 있습니다.

====================================================================
[참조 원본 코드 및 규칙 모음]
====================================================================

### 참조 원본: `reference/NativeOpenXmlWorkbookBuilder.swift`

```swift
import Foundation
import zlib

public enum WorkbookCell: Sendable {
  case text(String)
  case integer(Int)
  case empty
}

public struct WorkbookSheet: Sendable {
  public let name: String
  public let headers: [String]
  public let rows: [[WorkbookCell]]

  public init(name: String, headers: [String], rows: [[WorkbookCell]]) {
    self.name = name
    self.headers = headers
    self.rows = rows
  }
}

private extension Data {
  mutating func appendLE16(_ value: UInt16) {
    var le = value.littleEndian
    Swift.withUnsafeBytes(of: &le) { append(contentsOf: $0) }
  }

  mutating func appendLE32(_ value: UInt32) {
    var le = value.littleEndian
    Swift.withUnsafeBytes(of: &le) { append(contentsOf: $0) }
  }
}

public enum NativeOpenXmlWorkbookBuilder {
  /// 스프레드시트 수식 인젝션(=, +, -, @ 및 선행 탭/개행 우회 문자열) 무력화
  public static func neutralizeFormulaPrefix(_ raw: String) -> String {
    guard let first = raw.first else { return raw }
    let triggers: Set<Character> = ["=", "+", "-", "@"]
    if triggers.contains(first) {
      return "'" + raw
    }
    let trimmed = raw.drop(while: { $0 == "\t" || $0 == "\r" || $0 == "\n" || $0 == " " })
    if let firstNonWS = trimmed.first, triggers.contains(firstNonWS) {
      return "'" + raw
    }
    return raw
  }

  private static func escapeXMLRaw(_ raw: String) -> String {
    var out = ""
    out.reserveCapacity(raw.count)
    for scalar in raw.unicodeScalars {
      let v = scalar.value
      let isValidXmlChar =
        v == 0x09 ||
        v == 0x0A ||
        v == 0x0D ||
        (0x20...0xD7FF).contains(v) ||
        (0xE000...0xFFFD).contains(v) ||
        (0x10000...0x10FFFF).contains(v)
      guard isValidXmlChar else { continue }
      switch scalar {
      case "&": out.append("&amp;")
      case "<": out.append("&lt;")
      case ">": out.append("&gt;")
      case "\"": out.append("&quot;")
      case "'": out.append("&apos;")
      default: out.unicodeScalars.append(scalar)
      }
    }
    return out
  }

  private static func escapeCellXML(_ raw: String) -> String {
    escapeXMLRaw(neutralizeFormulaPrefix(raw))
  }

  /// OOXML 워크시트 탭 이름 규격 준수: 금지 문자(\ / ? * [ ] :), 선후행 작은따옴표, 빈 문자열, 31자 초과 및 중복 이름 정규화
  public static func sanitizeWorksheetNames(_ rawNames: [String]) -> [String] {
    let forbidden: Set<Character> = ["\\", "/", "?", "*", "[", "]", ":"]
    var usedLower = Set<String>()
    var result: [String] = []

    for (idx, raw) in rawNames.enumerated() {
      let mapped = String(raw.map { forbidden.contains($0) ? " " : $0 })
      var cleaned = mapped
        .trimmingCharacters(in: .whitespacesAndNewlines)
        .trimmingCharacters(in: CharacterSet(charactersIn: "'"))
        .trimmingCharacters(in: .whitespacesAndNewlines)
      if cleaned.isEmpty { cleaned = "Sheet\(idx + 1)" }

      var candidate = String(cleaned.prefix(31)).trimmingCharacters(in: CharacterSet(charactersIn: "'"))
      if candidate.isEmpty { candidate = "Sheet\(idx + 1)" }

      var suffixNum = 2
      while usedLower.contains(candidate.lowercased()) {
        let suffix = "_\(suffixNum)"
        let stem = String(cleaned.prefix(max(1, 31 - suffix.count))).trimmingCharacters(in: CharacterSet(charactersIn: "'"))
        candidate = (stem.isEmpty ? "Sheet" : stem) + suffix
        suffixNum += 1
      }
      usedLower.insert(candidate.lowercased())
      result.append(candidate)
    }
    return result
  }

  private static func visualWidth(_ text: String) -> Double {
    var best = 0.0
    for line in text.split(whereSeparator: \.isNewline) {
      var w = 0.0
      for scalar in line.unicodeScalars {
        let v = scalar.value
        if (0x1100...0x11FF).contains(v) || (0x3000...0x9FFF).contains(v) || (0xAC00...0xD7AF).contains(v) {
          w += 2.05
        } else {
          w += 1.05
        }
      }
      if w > best { best = w }
    }
    return best
  }

  public static func columnLetter(_ oneBasedIndex: Int) -> String {
    var n = oneBasedIndex
    var out = ""
    while n > 0 {
      let rem = (n - 1) % 26
      if let scalar = UnicodeScalar(65 + rem) {
        out = String(Character(scalar)) + out
      }
      n = (n - 1) / 26
    }
    return out
  }

  private static func computeCRC32(_ data: Data) -> UInt32 {
    let initial = zlib.crc32(0, nil, 0)
    if data.isEmpty { return UInt32(initial & 0xffff_ffff) }
    let crc: uLong = data.withUnsafeBytes { rawBuf in
      zlib.crc32(initial, rawBuf.bindMemory(to: Bytef.self).baseAddress, uInt(data.count))
    }
    return UInt32(crc & 0xffff_ffff)
  }

  private static func rawDeflate(_ input: Data) -> (compressed: Data, method: UInt16) {
    guard !input.isEmpty else { return (Data(), 0) }
    var stream = z_stream()
    let initRc = deflateInit2_(
      &stream, Z_DEFAULT_COMPRESSION, Z_DEFLATED, -MAX_WBITS, 8,
      Z_DEFAULT_STRATEGY, ZLIB_VERSION, Int32(MemoryLayout<z_stream>.size)
    )
    guard initRc == Z_OK else { return (input, 0) }
    defer { deflateEnd(&stream) }

    let bound = Int(deflateBound(&stream, uLong(input.count))) + 64
    var output = Data(count: bound)
    let rc: Int32 = input.withUnsafeBytes { inBuf in
      output.withUnsafeMutableBytes { outBuf in
        stream.next_in = UnsafeMutablePointer<Bytef>(mutating: inBuf.bindMemory(to: Bytef.self).baseAddress)
        stream.avail_in = uInt(input.count)
        stream.next_out = outBuf.bindMemory(to: Bytef.self).baseAddress
        stream.avail_out = uInt(bound)
        return deflate(&stream, Z_FINISH)
      }
    }
    guard rc == Z_STREAM_END else { return (input, 0) }
    output.count = Int(stream.total_out)
    return (output, 8)
  }

  public static func buildZipArchive(entries: [(path: String, data: Data)]) -> Data {
    var archive = Data()
    var centralDir = Data()
    let dosDate: UInt16 = (46 << 9) | (12 << 5) | 1
    let dosTime: UInt16 = (12 << 11)

    for entry in entries {
      let nameData = Data(entry.path.utf8)
      let crc = computeCRC32(entry.data)
      let (compressed, method) = rawDeflate(entry.data)
      let localOffset = UInt32(archive.count)
      let flags: UInt16 = 0x0800

      archive.appendLE32(0x0403_4b50)
      archive.appendLE16(20)
      archive.appendLE16(flags)
      archive.appendLE16(method)
      archive.appendLE16(dosTime)
      archive.appendLE16(dosDate)
      archive.appendLE32(crc)
      archive.appendLE32(UInt32(compressed.count))
      archive.appendLE32(UInt32(entry.data.count))
      archive.appendLE16(UInt16(nameData.count))
      archive.appendLE16(0)
      archive.append(nameData)
      archive.append(compressed)

      centralDir.appendLE32(0x0201_4b50)
      centralDir.appendLE16(20)
      centralDir.appendLE16(20)
      centralDir.appendLE16(flags)
      centralDir.appendLE16(method)
      centralDir.appendLE16(dosTime)
      centralDir.appendLE16(dosDate)
      centralDir.appendLE32(crc)
      centralDir.appendLE32(UInt32(compressed.count))
      centralDir.appendLE32(UInt32(entry.data.count))
      centralDir.appendLE16(UInt16(nameData.count))
      centralDir.appendLE16(0)
      centralDir.appendLE16(0)
      centralDir.appendLE16(0)
      centralDir.appendLE16(0)
      centralDir.appendLE32(0)
      centralDir.appendLE32(localOffset)
      centralDir.append(nameData)
    }

    let centralOffset = UInt32(archive.count)
    archive.append(centralDir)
    archive.appendLE32(0x0605_4b50)
    archive.appendLE16(0)
    archive.appendLE16(0)
    archive.appendLE16(UInt16(entries.count))
    archive.appendLE16(UInt16(entries.count))
    archive.appendLE32(UInt32(centralDir.count))
    archive.appendLE32(centralOffset)
    archive.appendLE16(0)
    return archive
  }

  public static func buildWorkbookData(sheets: [WorkbookSheet]) -> Data {
    let effective = sheets.isEmpty ? [WorkbookSheet(name: "Sheet1", headers: ["항목"], rows: [])] : sheets
    var entries: [(String, Data)] = []

    let overrides = effective.enumerated().map { idx, _ in
      "  <Override PartName=\"/xl/worksheets/sheet\(idx + 1).xml\" ContentType=\"application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml\"/>"
    }.joined(separator: "\n")

    let contentTypes = """
    <?xml version="1.0" encoding="UTF-8" standalone="yes"?>
    <Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
      <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
      <Default Extension="xml" ContentType="application/xml"/>
      <Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>
    \(overrides)
    </Types>
    """
    entries.append(("[Content_Types].xml", Data(contentTypes.utf8)))

    let rootRels = """
    <?xml version="1.0" encoding="UTF-8" standalone="yes"?>
    <Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
      <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>
    </Relationships>
    """
    entries.append(("_rels/.rels", Data(rootRels.utf8)))

    let safeSheetNames = sanitizeWorksheetNames(effective.map(\.name))
    let wbSheets = safeSheetNames.enumerated().map { idx, safeName in
      "    <sheet name=\"\(escapeXMLRaw(safeName))\" sheetId=\"\(idx + 1)\" r:id=\"rId\(idx + 1)\"/>"
    }.joined(separator: "\n")

    let wbXML = """
    <?xml version="1.0" encoding="UTF-8" standalone="yes"?>
    <workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
      <sheets>
    \(wbSheets)
      </sheets>
    </workbook>
    """
    entries.append(("xl/workbook.xml", Data(wbXML.utf8)))

    let sheetRels = effective.enumerated().map { idx, _ in
      "  <Relationship Id=\"rId\(idx + 1)\" Type=\"http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet\" Target=\"worksheets/sheet\(idx + 1).xml\"/>"
    }.joined(separator: "\n")

    let wbRels = """
    <?xml version="1.0" encoding="UTF-8" standalone="yes"?>
    <Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
    \(sheetRels)
    </Relationships>
    """
    entries.append(("xl/_rels/workbook.xml.rels", Data(wbRels.utf8)))

    for (idx, sheet) in effective.enumerated() {
      entries.append(("xl/worksheets/sheet\(idx + 1).xml", Data(worksheetXML(sheet, isFirst: idx == 0).utf8)))
    }
    return buildZipArchive(entries: entries)
  }

  private static func worksheetXML(_ sheet: WorkbookSheet, isFirst: Bool) -> String {
    let effectiveHeaders = sheet.headers.isEmpty ? ["항목"] : sheet.headers
    let colCount = effectiveHeaders.count
    let widths: [Int] = effectiveHeaders.enumerated().map { colIdx, header in
      var maxW = visualWidth(header) + 4.0
      for row in sheet.rows where colIdx < row.count {
        if case .text(let s) = row[colIdx] { maxW = max(maxW, visualWidth(s) + 3.0) }
      }
      return min(max(Int(ceil(maxW)), 10), 54)
    }
    let colsXML = widths.enumerated().map { idx, w in
      "<col min=\"\(idx + 1)\" max=\"\(idx + 1)\" width=\"\(w)\" customWidth=\"1\"/>"
    }.joined()
    let headerCells = effectiveHeaders.enumerated().map { idx, h in
      "<c r=\"\(columnLetter(idx + 1))1\" t=\"inlineStr\"><is><t xml:space=\"preserve\">\(escapeCellXML(h))</t></is></c>"
    }.joined()

    let bodyRows = sheet.rows.enumerated().map { rIdx, row -> String in
      let rowNum = rIdx + 2
      let cells = (0..<colCount).map { cIdx -> String in
        let ref = "\(columnLetter(cIdx + 1))\(rowNum)"
        let cell = cIdx < row.count ? row[cIdx] : .empty
        switch cell {
        case .empty: return "<c r=\"\(ref)\" t=\"inlineStr\"><is><t></t></is></c>"
        case .integer(let n): return "<c r=\"\(ref)\" t=\"n\"><v>\(n)</v></c>"
        case .text(let s): return "<c r=\"\(ref)\" t=\"inlineStr\"><is><t xml:space=\"preserve\">\(escapeCellXML(s))</t></is></c>"
        }
      }.joined()
      return "<row r=\"\(rowNum)\">\(cells)</row>"
    }.joined(separator: "\n    ")

    let selectedAttr = isFirst ? " tabSelected=\"1\"" : ""
    return """
    <?xml version="1.0" encoding="UTF-8" standalone="yes"?>
    <worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
      <sheetViews>
        <sheetView\(selectedAttr) workbookViewId="0">
          <pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/>
        </sheetView>
      </sheetViews>
      <cols>\(colsXML)</cols>
      <sheetData>
        <row r="1">\(headerCells)</row>
        \(bodyRows)
      </sheetData>
      <autoFilter ref="A1:\(columnLetter(colCount))\(sheet.rows.count + 1)"/>
    </worksheet>
    """
  }

  /// 윈도우 엑셀 한글 깨짐 방지(UTF-8 BOM) 및 수식 인젝션 방어가 적용된 CSV 빌더
  public static func buildUTF8BomCSV(headers: [String], rows: [[String]]) -> Data {
    func esc(_ raw: String) -> String {
      let safe = neutralizeFormulaPrefix(raw)
      if safe.contains("\"") || safe.contains(",") || safe.contains("\n") || safe.contains("\r") {
        return "\"\(safe.replacingOccurrences(of: "\"", with: "\"\""))\""
      }
      return safe
    }
    var lines = [headers.map(esc).joined(separator: ",")]
    for row in rows {
      lines.append(row.map(esc).joined(separator: ","))
    }
    return Data(("\u{FEFF}" + lines.joined(separator: "\r\n")).utf8)
  }
}
```

====================================================================
[최종 완료 점검표]
====================================================================

엑셀 내보내기 및 백업 복원 구현을 마친 뒤 아래 5가지 기준을 검증시키십시오.

```text
5시트 엑셀 추출기 및 백업 복원 기능을 아래 5가지 기준으로 점검해 주세요.
1) 추출된 .xlsx 파일을 압축 해제(unzip -t)하고 내부 XML 구문(xmllint)을 검사했을 때 손상이나 복구 경고 없이 통과하는가?
2) 한글 음절 폭에 맞춰 열 너비가 넉넉히 잡히고 5개 시트 모두 첫 행 틀 고정과 자동 필터가 설정되어 있는가?
3) 메모 칸에 '=', '+', '-', '@'로 시작하는 문구가 들어 있어도 엑셀에서 수식으로 실행되지 않고 일반 문자열로 안전하게 표시되는가?
4) 단일 시트 CSV로 내보냈을 때 파일 맨 앞에 UTF-8 BOM이 포함되어 윈도우 엑셀에서 한글이 깨지지 않는가?
5) 잘못된 형식의 JSON 파일로 복원을 시도했을 때 기존 교적 데이터가 삭제되지 않고 트랜잭션 롤백으로 안전하게 보존되는가?
```
~~~~~
