# 원클릭 AI 학습 통합본 — 설교문 및 주보 칼럼용 한국어 번역투 교정 규칙과 자동 린터

> **Created**: 2026-12-01 15:24 KST  
> **Last updated**: 2026-12-11 01:20 KST  
> **Modified by**: Gemini 4 Carbon (High), Antigravity  
> **Version**: 2.0.0  

## 10초 복사 안내 (프로그램 설치 필요 없음 — 웹 채팅 즉시 실행형)

1. 바로 아래 회색 상자 **오른쪽 위의 네모 두 개 모양 복사 아이콘**을 한 번 누르십시오 (스마트폰과 PC 모두 상자 오른쪽 위에 복사 버튼이 나타납니다).
2. 평소 쓰시는 **`ChatGPT`, `Claude`, `Gemini` 채팅창** (또는 맞춤 지침창)을 열고 그대로 붙여넣은 뒤 엔터를 누르면 AI가 먼저 사역 환경 질문을 드립니다.

~~~~~text
[AI 전달용 시작 지시문]
아래에 포함된 [구현 명세서], [참조 원본 코드 및 규칙], [완료 점검표]를 모두 숙지한 뒤 우리 교회와 사역 환경에 맞게 적용해 주십시오.
1. 코드를 작성하거나 원고를 생성하기 전에 먼저 '사전 확인 질문' 항목을 저에게 한국어로 쉽게 물어봐 주십시오. 참조 코드가 macOS Native(Swift 등)인데 제가 윈도우(Windows) PC를 쓴다고 답하면 동일한 데이터베이스 설계와 보안 규칙을 윈도우 호환 기술(Electron, Tauri, 로컬 웹앱 등)로 자동 변환해 구현해 주십시오.
2. 제가 직접 알려 드리지 않은 교회 연혁, 연락처, 계좌번호, 성도 실명, 설교자 1인칭 개인 경험담은 절대 추측으로 지어내지 말고 빈칸 표시로 남겨 주십시오. 교적부나 홈페이지 예시를 만들 때도 가상의 인물 실명이나 실제로 전화를 걸 수 있는 임의 숫자 전화번호(010-XXXX-XXXX 등)는 단 1건도 넣지 말고 성도 0명 빈 상태 또는 010-****-**** 입력란으로 두십시오.
3. [필수 핵심] 보안 및 검증 장치는 임의로 생략하지 말고 모두 반영하며 작업이 끝나면 마지막 '완료 점검표' 5문항을 스스로 대조해 결과를 보고해 주십시오.

====================================================================
[구현 명세서]
====================================================================

## 1. 사전 확인 질문 (원고 교정 전 사역자에게 먼저 질문할 것)

1. **문서의 용도 및 종결 어미**: 강단 구어체 설교문(`~습니다` 하십시오체), 소그룹 나눔지(`~해요` 해요체), 개인 연구 노트(`~다` 해라체) 중 어느 어조로 통일할까요?
2. **성경 번역본 원문 보존**: 본문 속에 인용된 성경 구절(`개역개정`, `새한글성경`)은 토씨 하나 바꾸지 않고 원문 그대로 유지합니다.

---

## 2. `[필수 핵심]` 6대 한국어 번역투 해체 및 강단 산문 규칙

1. **성경 인용문 및 고유 사실 `100%` 보존**:
   - 문장을 자연스럽게 다듬더라도 성경 구절 직접 인용문, 숫자, 날짜, 고유명사는 절대 바꾸거나 덜어 내지 않습니다.
2. **이중 피동 및 피동 번역투 제거**:
   - `~되어지다`, `~어지게 되다`, `~되어져 있다` 같은 이중 피동을 능동문이나 단일 피동으로 바꿉니다(예: `기록되어졌다` -> `기록되었다` 또는 `기록했다`).
   - 영어 `by` 직역인 `~에 의해`를 행위자 주어나 수단 조사 `-로`로 풀어냅니다.
3. **무생물 영어 주어 구문 및 불필요한 대명사 해체**:
   - `"이 본문은 우리에게 소망을 제공합니다"` 대신 `"이 본문을 읽으면 소망을 얻습니다"`처럼 자연스러운 부사절로 바꿉니다.
   - 문맥상 자명한 주어(`우리는`, `그것은`, `그들은`) 반복을 덜어 냅니다.
4. **번역투 겹조사 및 장황한 경동사 축약**:
   - `~에 대하여`, `~에 대해서`는 목적격 `-를`이나 보조사 `-는`으로 줄입니다.
   - 습관적으로 남발되는 `~를 통해`는 `-로`, `-해서`, `-함으로써`로 나누어 씁니다.
   - `점검을 진행하다`, `결정을 내리다` 같은 군더더기 표현을 `점검하다`, `결정하다`로 간결히 줄입니다.
5. **AI 요약 상투어 및 연결어미 뒤 쉼표 제거**:
   - `결론적으로`, `요약하면`, `시사하는 바가 큽니다`, `주목할 만합니다` 같은 상투어를 삭제합니다.
   - 한국어 연결어미(`-고`, `-며`, `-지만`, `-면서`, `-아서`, `-어서`) 바로 뒤에 습관적으로 찍는 쉼표(`,`)를 제거합니다.
6. **문장 호흡 변화와 어조 통일**:
   - 똑같은 문장 끝맺음(`~습니다.`)만 네 번 이상 연달아 반복하지 않고 짧은 단문과 자연스러운 복문을 교차해 낭독 리듬을 살립니다.

====================================================================
[참조 원본 코드 및 규칙 모음]
====================================================================

### 참조 원본: `reference/korean-prose-rules.md`

```markdown
# [복사용 퇴고 지침] 설교문, 주보 칼럼, 목회 서신 자연 한국어 교정 프롬프트

제가 아래에 전달하는 원고의 **사실 관계와 성경 구절 인용문은 100% 그대로 보존**하면서 아래 6가지 기준에 따라 소리 내어 읽기 자연스러운 한국어로 다듬어 주십시오.

1. **이중 피동 제거**: `~되어지다`, `~어지게 되다`, `~에 의해`를 모두 자연스러운 능동문이나 단일 피동문으로 고치십시오.
2. **번역투 조사 및 경동사 정리**: `~에 대하여/대해서`, 습관적인 `~를 통해`, `-에서의`, `-으로의` 겹조사, 그리고 `~을 진행하다`, `결정을 내리다` 같은 군더더기 표현을 간결한 한국어 동사로 바꾸십시오.
3. **무생물 주어 및 대명사 생략**: 영어 직역투인 `"이 사건은 ~을 보여 줍니다"` 구문과 불필요하게 반복되는 `"그것은"`, `"그들은"`, `"우리는"`을 문맥에 맞게 덜어 내십시오.
4. **AI 상투어 및 과장 어휘 삭제**: `결론적으로`, `요약하면`, `시사하는 바가 크다`, `혁신적인`, `단순히 A가 아니라 B다`의 반복을 걷어 내십시오.
5. **연결어미 뒤 쉼표 및 문장부호 정리**: `-고`, `-며`, `-지만`, `-면서`, `-아서`, `-어서` 바로 뒤의 불필요한 쉼표를 지우고 마크다운 굵은 글씨(`**`) 바깥에 괄호를 두십시오(`**용어** (설명)`).
6. **낭독 호흡 조율**: 문서 전체의 높임법 어조를 하나로 통일하고 같은 종결어미가 4회 이상 기계적으로 반복되지 않게 다듬으십시오.
```

### 참조 원본: `reference/verify-korean-prose.mjs`

```js
#!/usr/bin/env node
/**
 * verify-korean-prose.mjs
 * 외부 패키지 설치 없이 바로 실행되는 한국어 목회 문서 및 마크다운 문체 점검기
 * 사용법: node verify-korean-prose.mjs <점검할_파일_또는_폴더>
 */

import fs from "node:fs";
import path from "node:path";

const TARGET_EXTS = new Set([".md", ".txt", ".html"]);
const SKIP_DIRS = new Set([".git", "node_modules", "__pycache__", ".next", "dist"]);

function maskCodeSpans(raw) {
  let masked = raw.replace(
    /^([ \t]*)(`{3,}|~{3,})[^\n]*\n[\s\S]*?^[ \t]*\2[ \t]*$/gm,
    (m) => m.replace(/[^\n]/g, " ")
  );
  masked = masked.replace(/`[^`\n]+`/g, (m) => " ".repeat(m.length));
  masked = masked.replace(/\]\(([^)\n]+)\)/g, (_, inner) =>
    "](" + " ".repeat(inner.length) + ")"
  );
  return masked;
}

const CHECKS = [
  {
    id: "double-passive",
    desc: "이중 피동 표현 (~되어지다, ~어지게 되다)",
    regex: /(되어지다|되어지는|되어진|되어졌|되어져\s*있|(?:쓰여|보여|만들어|바뀌어|나뉘어|열려|밝혀|알려)지게\s*(?:되|된|될|됩|됐))/g,
  },
  {
    id: "connective-comma",
    desc: "연결어미(-고, -며, -지만, -면서, -아서, -어서) 직후 불필요한 쉼표",
    regex: /[가-힣]+(고|며|지만|면서|아서|어서),\s/g,
  },
  {
    id: "ai-cliche",
    desc: "AI 요약 상투어 (결론적으로, 요약하면, 시사하는 바가 크다 등)",
    regex: /(결론적으로|요약하면|종합하면|정리하자면|시사하는\s*바가\s*크|주목할\s*만하|간과할\s*수\s*없)/g,
  },
  {
    id: "light-verb-bloat",
    desc: "장황한 경동사 번역투 (~을 진행하다/실시하다)",
    regex: /(?:점검|검증|수정|분석|작성|구현|검토)을\s*(?:진행|실시)(?:하|합|한|할|해|했)/g,
  },
  {
    id: "archaic-past",
    desc: "불필요한 과거형 부풀리기 (-하였습니다 -> -했습니다)",
    regex: /[가-힣]+하였습니다/g,
  },
];

function findBoldParen(line) {
  const hits = [];
  const re = /\*\*([^*\n]+)\*\*/g;
  let m;
  while ((m = re.exec(line)) !== null) {
    if (/\([^)\n]*\)/.test(m[1])) hits.push(m[0]);
  }
  return hits;
}

function collectTargetFiles(entryPath) {
  const st = fs.statSync(entryPath);
  if (st.isFile()) return [entryPath];
  const out = [];
  const stack = [entryPath];
  while (stack.length > 0) {
    const dir = stack.pop();
    for (const dirent of fs.readdirSync(dir, { withFileTypes: true })) {
      if (dirent.name.startsWith(".") || dirent.isSymbolicLink()) continue;
      const child = path.join(dir, dirent.name);
      if (dirent.isDirectory()) {
        if (!SKIP_DIRS.has(dirent.name)) stack.push(child);
      } else if (dirent.isFile() && TARGET_EXTS.has(path.extname(dirent.name).toLowerCase())) {
        out.push(child);
      }
    }
  }
  return out.sort();
}

const targetArg = process.argv[2];
if (!targetArg) {
  console.error("사용법: node verify-korean-prose.mjs <점검할_파일_또는_폴더>");
  process.exit(2);
}

const fullPath = path.resolve(targetArg);
const files = collectTargetFiles(fullPath);

let issueCount = 0;
for (const filePath of files) {
  const label = files.length > 1 ? `${path.relative(fullPath, filePath)}:` : "";
  const raw = fs.readFileSync(filePath, "utf8");
  const masked = maskCodeSpans(raw);
  const lines = masked.split(/\r?\n/);

  lines.forEach((line, idx) => {
    for (const chk of CHECKS) {
      chk.regex.lastIndex = 0;
      let m;
      while ((m = chk.regex.exec(line)) !== null) {
        issueCount += 1;
        console.log(`[${label}${idx + 1}행] ${chk.desc}: "${m[0].trim()}"`);
      }
    }
    for (const bp of findBoldParen(line)) {
      issueCount += 1;
      console.log(`[${label}${idx + 1}행] 굵은 글씨 내부 괄호 포함 오류: ${bp}`);
    }
  });
}

if (issueCount === 0) {
  console.log(`문체 점검 통과 (${files.length}개 파일): 발견된 번역투나 부호 오류가 없습니다.`);
} else {
  console.log(`총 ${issueCount}건의 교정 권장 지점을 찾았습니다.`);
  process.exit(1);
}
```

====================================================================
[최종 완료 점검표]
====================================================================

교정된 설교문이나 칼럼을 아래 5가지 기준으로 최종 확인시키십시오.

```text
다듬어진 원고를 아래 5가지 기준으로 최종 점검해 주세요.
1) 원고 안의 성경 구절 인용문, 숫자, 날짜, 고유명사가 단 한 글자도 왜곡되거나 누락되지 않았는가?
2) 이중 피동(~되어지다, ~어지게 되다)과 영어 수동태 직역(~에 의해)이 모두 자연스러운 한국어 동사로 고쳐졌는가?
3) 습관적인 '~에 대하여', '~를 통해', '~을 진행하다'와 AI 요약 상투어('결론적으로', '요약하면')가 모두 정리되었는가?
4) 연결어미(-고, -며, -지만, -면서, -아서, -어서) 바로 뒤에 붙은 어색한 쉼표가 제거되었는가?
5) 소리 내어 읽었을 때 한 문장이 숨차게 길어지지 않고 문서 전체의 높임법 어조가 일관되게 유지되었는가?
```
~~~~~
