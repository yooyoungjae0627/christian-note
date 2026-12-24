// 주간 자료 추가, 수정, 삭제를 감지한다. 변경이 없으면 원문을 다시 읽지 않는다.
import fs from "node:fs";
import path from "node:path";
import { loadCorpus } from "./corpus.mjs";
import { buildIndex } from "./search.mjs";
import { buildSystem } from "./prompt.mjs";

function fingerprint(root) {
  const entries = ["docs/policy/성경해석_지침.md"];
  for (const folder of ["docs/doctrine", "memory-bank/첫열매들_강의스크립트", "memory-bank/이단_판정"]) {
    const dir = path.join(root, folder);
    if (!fs.existsSync(dir)) continue;
    for (const file of fs.readdirSync(dir, { recursive: true })) {
      if (file.endsWith(".md") && path.basename(file) !== "README.md") entries.push(path.join(folder, file));
    }
  }
  return entries.sort().map(file => {
    const st = fs.statSync(path.join(root, file));
    return [file, st.size, st.mtimeMs].join("|");
  }).join("\n");
}

export function openLibrary(root) {
  let version, current;
  return function refresh() {
    const next = fingerprint(root);
    if (next === version) return current;
    const chunks = loadCorpus(root);
    const lectures = new Set(chunks.filter(c => c.tier === "1순위").map(c => c.file)).size;
    if (!lectures) throw new Error("강의 자료가 없습니다.");
    const index = buildIndex(chunks);
    const system = buildSystem(root, { passages: true });
    current = { index, system, lectures, version: Symbol() };
    version = next;
    return current;
  };
}
