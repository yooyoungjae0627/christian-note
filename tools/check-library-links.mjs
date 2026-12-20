// 저장소 루트에서 node tools/check-library-links.mjs. Git에 추가한 경로만 유효한 대상으로 본다.
import fs from "node:fs";
import { posix as path } from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { shelves } from "./library-paths.mjs";

process.chdir(fileURLToPath(new URL("../", import.meta.url)));
const git = (...args) => execFileSync("git", args, { encoding: "utf8", maxBuffer: 16e6 }).split("\0").filter(Boolean);
const files = new Set(git("ls-files", "-z"));
const dirs = new Set();
for (const f of files) {
  for (let d = path.dirname(f); d !== "."; d = path.dirname(d)) dirs.add(d);
}

const errors = [], links = new Map(), anchors = new Map();
const pdfs = new Set([...files].filter(f => /^0[1-6]_.*\.pdf$/.test(f)));
const cited = new Set();
let local = 0;
for (const file of files) {
  if (!file.endsWith(".md")) continue;
  const md = fs.readFileSync(file, "utf8").replace(/\r/g, "").replace(/```[\s\S]*?```/g, "");
  const ids = new Set();
  for (const [, title] of md.matchAll(/^#{1,6}\s+(.+)$/gm)) {
    ids.add(title.trim().toLowerCase().replace(/[^\p{L}\p{M}\p{N}_ -]/gu, "").replace(/ /g, "-"));
  }
  for (const [, id] of md.matchAll(/<a\s+(?:id|name)="([^"]+)"/g)) ids.add(id);
  anchors.set(file, ids);
  const list = [];
  for (const [, raw] of md.matchAll(/\]\((<[^>\n]+>|(?:[^()\n]|\([^()\n]*\))+)\)/g)) {
    if (/^(?:[a-z]+:|\/\/)/i.test(raw)) continue;
    const [p, id] = raw.replace(/^<|>$/g, "").split("#");
    const target = p ? path.join(path.dirname(file), decodeURIComponent(p)).replace(/\/$/, "") : file;
    local++;
    if (!files.has(target) && !dirs.has(target)) errors.push(file + " → " + raw);
    if (file.endsWith("README.md") && pdfs.has(target)) cited.add(target);
    list.push({target, id});
  }
  links.set(file, list);
}
for (const [file, list] of links) for (const {target, id} of list) {
  if (id && anchors.has(target) && !anchors.get(target).has(decodeURIComponent(id)))
    errors.push(file + " → " + target + "#" + id);
}
const seen = new Set();
function visit(file) {
  if (seen.has(file)) return;
  seen.add(file);
  for (const {target} of links.get(file) ?? []) {
    if (target.endsWith("README.md") || pdfs.has(target)) visit(target);
  }
}
visit("README.md");
for (const file of pdfs) if (!cited.has(file) || !seen.has(file)) errors.push("목차에서 찾을 수 없는 PDF " + file);
for (const file of git("ls-tree", "-rz", "--name-only", "HEAD")) {
  if (!/\.(pdf|epub)$/.test(file) || !Object.hasOwn(shelves, file.split("/")[0])) continue;
  if (!files.has(file)) errors.push("기존 주소 삭제 " + file);
}
console.log(`문서 ${links.size}개 · 내부 링크 ${local}개 · 교재 ${pdfs.size}권 · 오류 ${errors.length}건`);
if (errors.length) {
  console.error(errors.join("\n"));
  process.exitCode = 1;
}
