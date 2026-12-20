// 「성경 Q&A」 빌드: node tools/qabook/build.mjs [원본 폴더] — 원고(qa.json) → HTML → PDF(Edge 명령줄, 샌드박스 밖에서 실행)
// 지침: docs/policy/성경QA_교재_지침.md. 구절은 손으로 옮기지 않고 tools/kjv.mjs로 받아 넣는다(한글 + 영어 KJV).
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { verses } from "../kjv.mjs";
import { edgePrint } from "../../03_주제별_성경해석/첫열매들/원본/tools/edge.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "../..");
const SRC = path.resolve(process.argv[2] || path.join(ROOT, "04_성경_Q&A/원본"));
const book = JSON.parse(fs.readFileSync(path.join(SRC, "qa.json"), "utf8"));
const OUT = path.join(path.dirname(SRC), book.pdf);
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

// 구절 하나(범위 포함) → 한글·영어 본문
export async function getRef(ref) {
  const vs = await verses(ref);
  return { ref, ko: vs.map((v) => v.ko), en: vs.map((v) => v.en), nums: vs.map((v) => v.ref) };
}
// 강조 3단계(지침 §1-4): **굵게** → __굵게+밑줄__ → ==굵게+밑줄+형광펜==
const fmt = (s) => esc(s).replace(/==(.+?)==/g, '<b class="e3">$1</b>').replace(/__(.+?)__/g, '<b class="e2">$1</b>').replace(/\*\*(.+?)\*\*/g, '<b class="e1">$1</b>');
const label = (ref) => ref.replace(/(\d+):(\d+)(?:-(\d+))?$/, (_, c, a, z) => `${c}:${a}${z ? "-" + z : ""}`);

// 구절 강조: 원고 구절 항목의 ko/en = [[문구, 단계 1~3], …]. 본문 글자는 그대로 두고 첫 번째로 나오는 그 문구에만 표시를 얹는다.
const MK = { 1: "**", 2: "__", 3: "==" };
export const markVerse = (text, marks = []) => { let t = text; for (const [p, l] of marks) { const i = t.indexOf(p); if (i >= 0) t = t.slice(0, i) + MK[l] + p + MK[l] + t.slice(i + p.length); } return t; };
async function verseBox(v) {
  const r = await getRef(v.ref);
  const multi = r.ko.length > 1;
  const ko = r.ko.map((t, i) => `${multi ? `<sup>${r.nums[i].split(":")[1]}</sup>` : ""}${fmt(markVerse(t, v.ko))}`).join(" ");
  const en = r.en.map((t, i) => `${multi ? `<sup>${r.nums[i].split(":")[1]}</sup>` : ""}${fmt(markVerse(t, v.en))}`).join(" ");
  return `<div class="vb"><div class="vh"><b>${esc(label(v.ref))}</b>${v.why ? `<span>${esc(v.why)}</span>` : ""}</div>
<p class="ko">${ko}</p><p class="en">${en}</p><p class="src">${esc(label(v.ref))} · 표준킹제임스성경</p></div>`;
}
// 강의 근거 분:초는 책에 찍지 않는다(사용자 지시 2026-12-19 「강의 근거 표기 다빼버리라고」). 원고의 ts는 검사용으로만 남긴다.
const tsLine = () => "";
// 영상 구간 점프는 사용자가 링크를 준 질문에만(2026-12-19 「이거는 링크가 있으니까 핵심 근거 부분 구간 점프해도 된다」): it.video + jumps[{t,label}]
const sec = (t) => t.split(":").reduce((a, x) => a * 60 + +x, 0);
const jumpLine = (it, js) => (it.video && js?.length ? `<p class="jump"><span>▶ 영상으로 보기</span>${js.map((j) => `<a href="https://youtu.be/${it.video}?t=${sec(j.t)}">${esc(j.label)} <i>${j.t}</i></a>`).join("")}</p>` : "");

const parts = [];
parts.push(`<section class="cover"><div class="frame"></div>
<div class="head"><div class="ser">${esc(book.series)}</div><h1>${esc(book.title)}</h1><div class="sub">${esc(book.subtitle)}</div></div>
<div class="mid"><div class="mark">?</div><div class="cnt">질문 <b>${book.items.length}</b>가지</div><div class="how">근거 구절 · 1분 답변 · 꼬리 질문</div></div>
<div class="foot">${esc(book.source)}</div></section>`);
parts.push(`<section class="intro"><h2>이 책을 읽는 법</h2>${book.intro.map((p) => `<p>${esc(p)}</p>`).join("")}</section>`);
parts.push(`<section class="toc" id="toc"><h2>차례</h2><ol>${book.items.map((it, i) => `<li><a href="#q${it.id}"><span class="n">Q${i + 1}</span>${esc(it.q)}</a></li>`).join("")}</ol></section>`);
for (const [i, it] of book.items.entries()) {
  let h = `<section class="qa" id="q${it.id}"><div class="qn">Q${i + 1}</div><h2>${esc(it.q)}</h2>
<p class="lec"><a class="back" href="#toc">◀ 차례로</a></p>`;
  if (it.concept) {
    h += `<h3>먼저 알아 둘 것 — ${esc(it.concept.title)}</h3><div class="ans">${it.concept.body.split("\n").map((p) => `<p>${fmt(p)}</p>`).join("")}</div>${tsLine(it.concept.ts)}`;
    for (const v of it.concept.verses) h += await verseBox(v);
  }
  h += `<h3>핵심 근거 구절</h3>`;
  for (const v of it.verses) h += await verseBox(v);
  h += `<h3>1분 답변</h3><div class="ans">${it.answer.split("\n").map((p) => `<p>${fmt(p)}</p>`).join("")}</div>${tsLine(it.ts)}${jumpLine(it, it.jumps)}`;
  if (it.tails?.length) {
    h += `<h3>꼬리 질문</h3>`;
    for (const t of it.tails) {
      h += `<div class="tail"><p class="tq">Q. ${esc(t.q)}</p><p class="ta">${fmt(t.a)}</p>${tsLine(t.ts)}${jumpLine(it, t.jumps)}`;
      for (const r of t.verses || []) h += await verseBox(typeof r === "string" ? { ref: r } : r);
      h += `</div>`;
    }
  }
  parts.push(h + `</section>`);
}
const css = fs.readFileSync(path.join(HERE, "qa.css"), "utf8");
const html = `<!doctype html><html lang="ko"><head><meta charset="utf-8"><title>${esc(book.title)}</title><style>${css}</style></head><body>${parts.join("\n")}</body></html>`;
const tmp = path.join(process.env.TEMP || "/tmp", "qabook");
fs.mkdirSync(tmp, { recursive: true });
const hf = path.join(tmp, "qa.html");
fs.writeFileSync(hf, html);
if (process.argv.includes("--html")) { console.log(hf); process.exit(0); }
edgePrint(hf, OUT);
console.log("PDF:", OUT, fs.statSync(OUT).size, "바이트");
