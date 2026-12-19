// 원고 검사: node tools/qabook/check.mjs [원본 폴더] — 지침 §3. 문제가 있으면 exit 1.
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { verses } from "../kjv.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const SRC = path.resolve(process.argv[2] || path.join(ROOT, "성경 Q&A/원본"));
const book = JSON.parse(fs.readFileSync(path.join(SRC, "qa.json"), "utf8"));
const MB = path.join(ROOT, book.scripts);
const len = (s) => s.replace(/\s/g, "").length;
const bad = [];
let nV = 0, nTs = 0, nTail = 0;
const ids = new Set();
const bigrams = (s) => { const t = s.replace(/\s/g, ""), m = new Set(); for (let i = 0; i < t.length - 1; i++) m.add(t.slice(i, i + 2)); return m; };
const sim = (a, b) => { const A = bigrams(a), B = bigrams(b); let n = 0; for (const x of A) if (B.has(x)) n++; return n / Math.max(1, Math.min(A.size, B.size)); };
const allQ = [];
for (const it of book.items) {
  const tag = `Q${it.id}`;
  if (ids.has(it.id)) bad.push(`${tag}: id 중복`); ids.add(it.id);
  const files = [].concat(it.file);
  const text = files.map((f) => { const p = path.join(MB, f); if (!fs.existsSync(p)) { bad.push(`${tag}: 스크립트 없음 ${f}`); return ""; } return fs.readFileSync(p, "utf8"); });
  const hasTs = (t) => {
    nTs++;
    const m = t.match(/^(?:(\d)편 )?(\d+:\d\d)$/);
    if (!m) return bad.push(`${tag}: 시각 형식 이상 ${t}`);
    const body = files.length > 1 ? text[(+m[1] || 1) - 1] : text[0];
    if (!body.includes(`\n- ${m[2]} `)) bad.push(`${tag}: 스크립트에 없는 시각 ${t}`);
  };
  const checkV = async (v) => {
    const ref = typeof v === "string" ? v : v.ref;
    nV++;
    try { for (const x of await verses(ref)) if (/[가-힣]\d/.test(x.ko)) bad.push(`${tag}: 각주 번호가 섞인 구절 ${ref}`); }
    catch (e) { bad.push(`${tag}: 구절을 받지 못함 ${ref} — ${e.message}`); }
  };
  const L = len(it.answer);
  if (L < 260 || L > 480) bad.push(`${tag}: 답변 분량 ${L}자(260~480)`);
  if (!it.verses?.length || it.verses.length > 4) bad.push(`${tag}: 근거 구절 수 ${it.verses?.length}`);
  if (!it.ts?.length) bad.push(`${tag}: 근거 시각 없음`);
  if (/https?:|youtu/.test(JSON.stringify(it))) bad.push(`${tag}: 링크가 들어 있음(링크를 받지 않음)`);
  for (const v of it.verses) await checkV(v);
  it.ts.forEach(hasTs);
  if (it.concept) { for (const v of it.concept.verses) await checkV(v); it.concept.ts.forEach(hasTs); }
  allQ.push({ tag, q: it.q, a: it.answer });
  for (const [j, t] of (it.tails || []).entries()) {
    nTail++;
    const l = len(t.a);
    if (l < 100 || l > 280) bad.push(`${tag} 꼬리${j + 1}: 답 분량 ${l}자`);
    if (!t.ts?.length) bad.push(`${tag} 꼬리${j + 1}: 근거 시각 없음`);
    (t.ts || []).forEach(hasTs);
    for (const v of t.verses || []) await checkV(v);
    allQ.push({ tag: `${tag} 꼬리${j + 1}`, q: t.q, a: t.a });
  }
}
for (let i = 0; i < allQ.length; i++) for (let j = i + 1; j < allQ.length; j++) {
  const a = allQ[i], b = allQ[j];
  if (sim(a.q, b.q) >= 0.85) bad.push(`질문 중복: ${a.tag} / ${b.tag}`);
  if (sim(a.a, b.a) >= 0.5) bad.push(`답 중복: ${a.tag} / ${b.tag}`);
}
console.log(`질문 ${book.items.length} · 꼬리 질문 ${nTail} · 구절 ${nV} · 시각 ${nTs}`);
if (bad.length) { console.log(`문제 ${bad.length}건`); bad.forEach((b) => console.log(" - " + b)); process.exit(1); }
console.log("문제 0건");
