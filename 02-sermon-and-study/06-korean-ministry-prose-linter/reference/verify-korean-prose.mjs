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
