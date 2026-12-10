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
