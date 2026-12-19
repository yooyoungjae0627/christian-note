// 밀크 8강 「7년 환란」 + 9-1강 「주의 날의 종류」 PPT 구절 전체 합본 카드 빌드 (사용자 지시 2026-12-19 「하나로 합쳐줘」)
// 19·20회차 빌드를 본뜸: 23회차 HTML 틀 + DATA 두 개(8강·9-1강) + 교재 두 권 쪽 보기 + 문항별 영상(vid) + 교재 설명(ex)
//   node tools/cards/build_milk8_9-1_all.mjs cards/verse-cards-milk9-23.html tools/cards/orig_milk8_all.js tools/cards/orig_milk9-1_all.js <emb8> <emb91> cards/verse-cards-milk8-9-1-all.html
import fs from "fs";
import path from "path";
import { applyVersions } from "./versions_milk8_9-1.mjs";
import { applyExEmphasis } from "./ex_emphasis_milk8_9-1.mjs";
import { applyChunks } from "./chunks_milk8_9-1.mjs";
import { applyTone } from "./tone_milk8_9-1.mjs";
const [,, srcHtml, data8Js, data91Js, emb8, emb91, outHtml, rangeIn, rangeOut] = process.argv;
let h = fs.readFileSync(srcHtml, "utf8").split("\r\n").join("\n");
const body = f => { const x = fs.readFileSync(f, "utf8").trim(); return x.slice(x.indexOf("[") + 1, x.lastIndexOf("]")).trim().replace(/,\s*$/, ""); };
const tag = (b, t) => b.split("\n{").join("\n{" + t).replace(/^\{/, "{" + t);
const d8 = tag(body(data8Js), 'lec:"밀크 8강", ');
const d91 = tag(body(data91Js), 'lec:"밀크 9-1강", pd:"q", ');
// 중복 구절 쳐내기 (사용자 지시 2026-12-19 「중복되는 구절은 쳐내는 거다」)
// 중복 = 구절뿐 아니라 PPT 내용(교재 설명 ex)까지 같은 것 (사용자 확인 2026-12-19 「ppt 내용까지 겹치는거」).
// 한 문항의 구절이 다른 문항에 전부 들어 있고 설명까지 같을 때만 뺀다. 구절만 겹치고 슬라이드가 다르면 둘 다 둔다.
const items = [...d8.split(/\n\s*\n(?=\{)/), ...d91.split(/\n\s*\n(?=\{)/)].map(x => x.trim().replace(/,\s*$/, ""));
const blocks = fs.readFileSync(rangeIn, "utf8").split(/\r?\n(?=\d+\. )/).map(x => x.trim()).filter(Boolean);
if (blocks.length !== items.length) throw new Error("범위 " + blocks.length + " ≠ 문항 " + items.length);
const vs = blocks.map(b => {
  const m = b.split("\n")[0].match(/^\d+\. (\S+) (\d+):([0-9 ,\-]+)/);
  const set = new Set();
  for (const part of m[3].split(",")) { const [a, z] = part.trim().split("-").map(Number); for (let v = a; v <= (z || a); v++) set.add(m[1] + " " + m[2] + ":" + v); }
  return set;
});
const sub = (A, B) => [...A].every(x => B.has(x));
const exOf = x => (x.match(/\bex:"((?:[^"\\]|\\.)*)"/) || [])[1] || "";
const drop = new Set();
vs.forEach((A, i) => vs.forEach((B, j) => { if (i !== j && !drop.has(j) && sub(A, B) && exOf(items[i]) === exOf(items[j]) && (A.size < B.size || i > j)) drop.add(i); }));
const keep = items.map((_, i) => i).filter(i => !drop.has(i));
console.log("중복 제거:", [...drop].map(i => blocks[i].split("\n")[0]).join(" | "));
if (rangeOut) fs.writeFileSync(rangeOut, keep.map((i, k) => blocks[i].replace(/^\d+\./, (k + 1) + ".")).join("\n\n") + "\n");
const data = "const VIDEO = \"https://www.youtube.com/watch?v=JWWtATCgDkg\";\nconst DATA = [\n" + keep.map(i => items[i]).join(",\n\n") + "\n];";
const N = (data.match(/\{lec:/g) || []).length;
const BOOKS = [{id:"pv", dir:emb8, first:10, last:105, name:"밀크 8강 교재"}, {id:"q", dir:emb91, first:10, last:66, name:"밀크 9-1강 교재"}];

function rep(a, b) { if (!h.includes(a)) throw new Error("못 찾음: " + a); h = h.split(a).join(b); }

rep("<title>밀크 9 구절 테스트 23회차</title>", "<title>밀크 8 + 밀크 9-1 구절 테스트</title>\n<meta name=\"claude:search\" content=\"성경 구절 암송 테스트 카드. 구절을 보고 책 이름과 장을 입력해 채점하는 퀴즈와, 소제목·형광펜이 칠해진 전체 구절 목록이 있다. 구절마다 교재 쪽의 슬라이드를 열어 볼 수 있다. 어두운 바탕의 플래시카드형 암기 도구.\">");
rep("Firstfruits · 밀크 9 주의 날 종류 — 주의 날1, 주의 날2", "Firstfruits · 밀크 8 7년 환란 + 밀크 9-1 주의 날의 종류");
rep("구절 테스트 카드 — 11/15(일) 23회차", "밀크 8 + 밀크 9-1 구절 테스트");
rep("VERSES · 밀크 9: 주의 날의 종류", "VERSES · 밀크 8: 7년 환란 · 밀크 9-1: 주의 날의 종류");
rep("· 총 <span", "· <b style=\"color:#7FBCFF\">📖 = 교재 그 쪽 보기</b> · 총 <span");

// 문항 수 표기 (23회차 틀은 26)
for (const id of ["total","totalCount","qTotal","footTotal"]) rep('id="' + id + '">26<', 'id="' + id + '">' + N + '<');

// DATA 교체
const s = h.indexOf("const DATA = [");
const e = h.indexOf("\n];\n", s) + 4;
if (s < 0 || e < 4) throw new Error("DATA 블록 못 찾음");
h = h.slice(0, s) + data + "\n" + h.slice(e);

// CSS
rep("</style>", `
/* ============ 교재 쪽 보기 ============ */
.pdf-row{margin:12px 0 0; line-height:1}
.pdfbtn{font-family:var(--sans); font-size:12.5px; font-weight:500; color:var(--hl-b); border:1px solid var(--edge-2); border-radius:99px; padding:5px 12px; background:rgba(127,188,255,.06)}
.pdfbtn:hover{border-color:var(--hl-b); background:rgba(127,188,255,.14)}
.pv{position:fixed; inset:0; z-index:60; display:none; flex-direction:column; background:rgba(4,6,9,.96)}
.pv.open{display:flex}
.pv-bar{display:flex; align-items:center; gap:8px; padding:10px 14px; border-bottom:1px solid var(--edge); max-width:860px; width:100%; margin:0 auto; box-sizing:border-box}
.pv-title{flex:1; font-size:13.5px; color:var(--ink); min-width:0; overflow:hidden; text-overflow:ellipsis; white-space:nowrap}
.pv-title b{color:var(--gold); font-family:var(--mono); font-weight:500}
.pv-bar button{padding:7px 11px; font-size:12.5px; color:var(--dim); border:1px solid var(--edge-2); background:transparent}
.pv-bar button:hover{color:var(--ink); border-color:var(--faint)}
.pv-body{flex:1; overflow-y:auto; -webkit-overflow-scrolling:touch}
.pv-pages{max-width:720px; margin:0 auto; padding:14px 16px 60px}
.pv-book{display:none; flex-direction:column; gap:14px}
.pv-book.on{display:flex}
/* ============ 교재 설명 ============ */
.ex{margin:14px 0 0; border-top:1px dashed var(--edge-2); padding-top:10px}
.ex summary{cursor:pointer; font-size:12.5px; color:var(--gold)}
.ex-body{margin:8px 0 0; font-size:14px; line-height:1.75; color:var(--dim); white-space:pre-line; font-family:var(--sans)}
/* ============ 퀴즈 카드: 흰 바탕 검은 글씨, 가운데 (사용자 지시 2026-12-19) ============ */
.quiz .slide{background:#fff; border-color:#d9d9d9; color:#111}
.quiz .cat, .quiz .verse{text-align:center; color:#111}
.quiz .verse{font-weight:500}
.quiz .rule{background:#e2e2e2}
.quiz .pagenum{color:#777}
.quiz input.ans{color:#111; background:#fff; border-color:#bbb}
.quiz input.ans::placeholder{color:#999}
.quiz .btn-check{color:#111; background:#f2f2f2; border-color:#999}
.quiz .btn-peek, .quiz .pdfbtn, .quiz .vlink{color:#1a4f8a; border-color:#c8c8c8; background:#fff}
.quiz .feedback.ok{color:#1d7a35} .quiz .feedback.no{color:#b3261e} .quiz .feedback.hint{color:#444}
.quiz .feedback .truth{color:#111}
.quiz .feedback .mark{background:#f2f2f2; border-color:#ccc}
.quiz .ex summary{color:#7a5a12} .quiz .ex-body{color:#333} .quiz .ex{border-color:#ddd}
.quiz .done h2, .quiz .done p{color:#111}
.pv-page{position:relative; background:#fff; border-radius:2px; box-shadow:0 10px 40px -20px #000}
.pv-page img{display:block; width:100%; height:auto}
.pv-mark{position:absolute; border:3px solid #B9E86B; border-radius:6px; box-shadow:0 0 0 9999px rgba(0,0,0,.0), 0 0 18px rgba(185,232,107,.75); pointer-events:none; display:none}
.pv-page.target .pv-mark{display:block}
body.pv-lock{overflow:hidden}
</style>`);

// 퀴즈 구절 밑 버튼 자리
rep('<p class="verse" id="qVerse"></p>', '<p class="verse" id="qVerse"></p>\n        <p class="pdf-row" id="qPdf" style="display:none"></p>');

// 뷰어 마크업
const pages = [];
for (const B of BOOKS) {
  const ps = [];
  for (let p = B.first; p <= B.last; p++) {
    const f = path.join(B.dir, "p" + String(p).padStart(3, "0") + ".jpg");
    ps.push(`<div class="pv-page" id="${B.id}${p}" data-p="${p}"><img alt="${B.name} ${p}쪽" loading="lazy" src="data:image/jpeg;base64,${fs.readFileSync(f).toString("base64")}"><span class="pv-mark"></span></div>`);
  }
  pages.push(`<div class="pv-book" data-book="${B.id}">\n${ps.join("\n")}\n</div>`);
}
rep("<script>", `<div class="pv" id="pv" role="dialog" aria-modal="true" aria-label="밀크 8강 · 9-1강 교재 보기">
  <div class="pv-bar">
    <span class="pv-title" id="pvTitle"></span>
    <button type="button" id="pvBack">↑ 슬라이드로</button>
    <button type="button" id="pvClose">닫기 ✕</button>
  </div>
  <div class="pv-body" id="pvBody"><div class="pv-pages">
${pages.join("\n")}
  </div></div>
</div>

<script>`);

// 로직: 버튼 그리기 + 뷰어
rep("/* ---------- 공용 상태 ---------- */", `/* ---------- 교재 쪽 보기 (밀크 8강 PDF 10~105쪽 · 9-1강 PDF 10~66쪽) ---------- */
const PDF_W = 420, PDF_H = 595;
function pdfHtml(item, i){
  if (!item.pg) return "";
  return '<button class="pdfbtn" type="button" data-pdf="' + i + '">📖 ' + esc(item.lec || "") + ' 교재 ' + item.pg.p + '쪽 — 이 구절 슬라이드 보기</button>';
}
function exHtml(item){
  if (!item.ex) return "";
  return '<details class="ex" open><summary>📘 교재 설명 (' + esc(item.lec || "") + ')</summary><div class="ex-body">' + esc(item.ex) + '</div></details>';
}
let pvTarget = null;
function pvScroll(){
  if (!pvTarget) return;
  const body = document.getElementById("pvBody");
  const mark = pvTarget.querySelector(".pv-mark");
  body.scrollTop += mark.getBoundingClientRect().top - body.getBoundingClientRect().top - 24;
}
function openPdf(i){
  const item = DATA[i]; if (!item || !item.pg) return;
  const {p, box} = item.pg;
  document.querySelectorAll(".pv-page.target").forEach(x => x.classList.remove("target"));
  const bid = item.pd || "pv";
  document.querySelectorAll(".pv-book").forEach(x => x.classList.toggle("on", x.dataset.book === bid));
  pvTarget = document.getElementById(bid + p);
  const m = pvTarget.querySelector(".pv-mark");
  m.style.left = (box[0] / PDF_W * 100) + "%";
  m.style.top = (box[1] / PDF_H * 100) + "%";
  m.style.width = (box[2] / PDF_W * 100) + "%";
  m.style.height = (box[3] / PDF_H * 100) + "%";
  pvTarget.classList.add("target");
  const img = pvTarget.querySelector("img"); img.loading = "eager";
  document.getElementById("pvTitle").innerHTML = esc(item.lec || "") + " 교재 · <b>" + p + "쪽</b> · " + esc(item.cat || "");
  document.getElementById("pv").classList.add("open");
  document.body.classList.add("pv-lock");
  if (img.complete) pvScroll(); else img.addEventListener("load", pvScroll, {once:true});
  requestAnimationFrame(pvScroll);
}
function closePdf(){
  document.getElementById("pv").classList.remove("open");
  document.body.classList.remove("pv-lock");
}
document.addEventListener("click", e => {
  const b = e.target.closest && e.target.closest("[data-pdf]");
  if (b) { openPdf(+b.dataset.pdf); return; }
  if (e.target.id === "pvClose") closePdf();
  else if (e.target.id === "pvBack") pvScroll();
});
document.addEventListener("keydown", e => {
  if (e.key === "Escape" && document.getElementById("pv").classList.contains("open")) closePdf();
});
function qPdfShow(on){
  const q = document.getElementById("qPdf"); if (!q) return;
  const i = order[quizPos];
  q.innerHTML = on ? pdfHtml(DATA[i], i) + exHtml(DATA[i]) : "";
  q.style.display = on ? "" : "none";
}

/* ---------- 공용 상태 ---------- */`);

// 퀴즈: 정답을 맞혔거나 정답 보기를 눌렀을 때만 버튼 (슬라이드에 책 이름이 보여서)
rep(`  if (solved.has(idx)) qSetFeedback("ok", "정답", '이미 맞힌 문제 · <span class="truth">' + answerOf(item) + "</span>");`,
    `  qPdfShow(solved.has(idx));
  if (solved.has(idx)) qSetFeedback("ok", "정답", '이미 맞힌 문제 · <span class="truth">' + answerOf(item) + "</span>");`);
rep(`    qSetFeedback("ok", "정답", '<span class="truth">' + answerOf(item) + "</span>");
    updateProgress();`,
    `    qSetFeedback("ok", "정답", '<span class="truth">' + answerOf(item) + "</span>");
    qPdfShow(true);
    updateProgress();`);
rep(`  else if (id === "qPeek") qSetFeedback("hint", "정답", '<span class="truth">' + answerOf(DATA[order[quizPos]]) + "</span>");`,
    `  else if (id === "qPeek") { qSetFeedback("hint", "정답", '<span class="truth">' + answerOf(DATA[order[quizPos]]) + "</span>"); qPdfShow(true); }`);

// 목록: 구절 바로 밑
rep(`        '<p class="verse">' + paintItem(item) + '</p>' +`,
    `        '<p class="verse">' + paintItem(item) + '</p>' +
        (item.pg ? '<p class="pdf-row">' + pdfHtml(item, idx) + '</p>' : '') +
        exHtml(item) +`);

// 퀴즈는 소제목·형광펜 없이 순수 구절만 (사용자 지시 2026-11-28)
rep(`  el("qCat").outerHTML = catHtml(item).replace('class="cat', 'id="qCat" class="cat');\n`, `  el("qCat").style.display = "none";   /* 퀴즈는 소제목 없이 구절만 */\n`);
rep(`el("qVerse").innerHTML = paintItem(item, "n");   /* 퀴즈는 핵심(연두)만 */`, `el("qVerse").innerHTML = esc(item.t);   /* 퀴즈는 형광펜 없이 순수 구절만 (2026-11-28) */`);

// 영상: 문항별 vid (9-1강은 다른 영상)
rep(`  return '<a class="vlink" href="' + VIDEO + '&t=' + toSec(item.v) + 's" target="_blank" rel="noopener">▶ 강의 영상 ' + esc(item.v) + '부터</a>';`,
    `  const url = item.vid ? "https://www.youtube.com/watch?v=" + item.vid : VIDEO;
  return '<a class="vlink" href="' + url + '&t=' + toSec(item.v) + 's" target="_blank" rel="noopener">▶ ' + esc(item.lec || "강의") + ' 영상 ' + esc(item.v) + '부터</a>';`);
// 역본 구분 + 퀴즈는 표준킹제임스성경으로만 (2026-12-19)
h = applyVersions(h);
// 교재 설명 크게 + 교재 강조 (2026-12-19)
h = applyExEmphasis(h);
h = applyChunks(h);   // 퀴즈·목록 20문제 구간 (2026-12-19, 12-20)
h = applyTone(h);     // 긍정(+)·부정(−) 뉘앙스 (2026-12-20) — 구조 도식은 사용자 지시로 뺌(2026-12-20)
fs.writeFileSync(outHtml, h);
console.log("written", outHtml, (fs.statSync(outHtml).size / 1048576).toFixed(2) + "MB");
