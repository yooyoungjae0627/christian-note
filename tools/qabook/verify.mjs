// PDF 검사: node tools/qabook/verify.mjs [원본 폴더] — 지침 §3. mupdf는 저장소 밖 임시 폴더(%TEMP%/topicbook/node_modules)에서 불러온다.
// 쪽 그림은 --png <폴더> 를 주면 모든 쪽을 72dpi PNG로 찍는다.
import fs from "fs";
import os from "os";
import path from "path";
import { fileURLToPath, pathToFileURL } from "url";
import { verses } from "../kjv.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const args = process.argv.slice(2);
const pngDir = args.includes("--png") ? args[args.indexOf("--png") + 1] : null;
const SRC = path.resolve(args.find((a, i) => !a.startsWith("--") && args[i - 1] !== "--png") || path.join(ROOT, "04_성경_Q&A/원본"));
const book = JSON.parse(fs.readFileSync(path.join(SRC, "qa.json"), "utf8"));
const pdf = path.join(path.dirname(SRC), book.pdf);
const mupdf = await import(pathToFileURL(process.env.MUPDF || path.join(os.tmpdir(), "topicbook/node_modules/mupdf/dist/mupdf.js")).href);
const doc = mupdf.Document.openDocument(fs.readFileSync(pdf), "application/pdf");
const N = doc.countPages();
const bad = [];
let text = "", internal = 0, external = 0, brokenLinks = 0;
// 바깥 링크는 링크를 받은 질문의 구간 점프만 허용한다(원고 video + jumps)
const secOf = (t) => t.split(":").reduce((a, x) => a * 60 + +x, 0);
const allowed = new Set(book.items.filter((it) => it.video).flatMap((it) => [...(it.jumps || []), ...(it.tails || []).flatMap((t) => t.jumps || [])].map((j) => `https://youtu.be/${it.video}?t=${secOf(j.t)}`)));
const got = new Set();
for (let i = 0; i < N; i++) {
  const page = doc.loadPage(i);
  const st = page.toStructuredText(); text += st.asText() + "\n"; st.destroy();
  for (const l of page.getLinks()) {
    if (l.isExternal()) { external++; const u = l.getURI(); if (!allowed.has(u)) bad.push(`${i + 1}쪽: 원고에 없는 바깥 링크 ${u}`); else got.add(u); }
    else { internal++; const r = doc.resolveLink(l.getURI()); if (r == null || r < 0) brokenLinks++; }
  }
  if (pngDir) { fs.mkdirSync(pngDir, { recursive: true }); const pm = page.toPixmap(mupdf.Matrix.scale(1, 1), mupdf.ColorSpace.DeviceRGB); fs.writeFileSync(path.join(pngDir, `p${String(i + 1).padStart(2, "0")}.png`), pm.asPNG()); pm.destroy(); }
}
const flat = (s) => s.replace(/==|__|\*\*/g, "").replace(/\s+/g, "");
const T = flat(text);
let nVerse = 0;
const seen = new Set();
const refsOf = (it) => [...(it.concept?.verses || []), ...it.verses, ...(it.tails || []).flatMap((t) => t.verses || [])].map((v) => (typeof v === "string" ? v : v.ref));
for (const it of book.items) {
  if (!T.includes(flat(it.q))) bad.push(`질문 제목이 PDF에 없음: ${it.q}`);
  if (!T.includes(flat(it.answer).slice(0, 40))) bad.push(`Q${it.id}: 1분 답변 첫머리가 PDF에 없음`);
  for (const ref of refsOf(it)) {
    for (const v of await verses(ref)) {
      const key = `${v.book}${v.ref}`;
      if (seen.has(key)) continue; seen.add(key); nVerse++;
      if (!T.includes(flat(v.ko))) bad.push(`Q${it.id}: 한글 본문이 PDF와 다름 ${key}`);
      if (!T.includes(flat(v.en))) bad.push(`Q${it.id}: 영어 본문이 PDF와 다름 ${key}`);
    }
  }
}
for (const u of allowed) if (!got.has(u)) bad.push(`구간 점프 링크가 PDF에 없음 ${u}`);
if (internal < book.items.length * 2) bad.push(`차례·「차례로」 링크가 모자람 ${internal}`);
if (brokenLinks) bad.push(`이동하지 않는 내부 링크 ${brokenLinks}개`);
if (/youtu|https?:\/\//.test(text)) bad.push("PDF 글자에 링크 주소가 있음");
if (/강의 근거|근거 강의/.test(text)) bad.push("PDF에 강의 근거 표기가 남아 있음(2026-12-19 지시로 빼기로 함)");
console.log(`${pdf}\n쪽 ${N} · 질문 ${book.items.length} · 대조한 구절(한글+영어) ${nVerse} · 내부 링크 ${internal}(깨짐 ${brokenLinks}) · 바깥 링크 ${external}`);
if (bad.length) { console.log(`문제 ${bad.length}건`); bad.slice(0, 40).forEach((b) => console.log(" - " + b)); process.exit(1); }
console.log("문제 0건");
