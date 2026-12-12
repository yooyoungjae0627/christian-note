// 19·20회차 합본 카드 빌드 (25회차 빌드를 본뜸): 23회차 HTML을 틀로, DATA 교체 + 교재 쪽 보기(PDF 구간 점프) 추가
import fs from "fs";
import path from "path";
const [,, srcHtml, dataJs, embDir, outHtml] = process.argv;
let h = fs.readFileSync(srcHtml, "utf8").split("\r\n").join("\n");
const data = fs.readFileSync(dataJs, "utf8").trim();
const FIRST = 10, LAST = 72;

function rep(a, b) { if (!h.includes(a)) throw new Error("못 찾음: " + a); h = h.split(a).join(b); }

rep("<title>밀크 9 구절 테스트 23회차</title>", "<title>밀크 8 구절 테스트 19·20회차</title>\n<meta name=\"claude:search\" content=\"성경 구절 암송 테스트 카드. 구절을 보고 책 이름과 장을 입력해 채점하는 퀴즈와, 소제목·형광펜이 칠해진 전체 구절 목록이 있다. 구절마다 교재 쪽의 슬라이드를 열어 볼 수 있다. 어두운 바탕의 플래시카드형 암기 도구.\">");
rep("Firstfruits · 밀크 9 주의 날 종류 — 주의 날1, 주의 날2", "Firstfruits · 밀크 8 7년 환란 1/3 · 2/3");
rep("구절 테스트 카드 — 11/15(일) 23회차", "구절 테스트 카드 — 10/18(일) 19회차 + 10/25(일) 20회차");
rep("VERSES · 밀크 9: 주의 날의 종류", "VERSES · 밀크 8: 7년 환란");
rep("· 총 <span", "· <b style=\"color:#7FBCFF\">📖 = 교재 그 쪽 보기</b> · 총 <span");

// 문항 수 표기 (23회차 틀은 26)
for (const id of ["total","totalCount","qTotal","footTotal"]) rep('id="' + id + '">26<', 'id="' + id + '">45<');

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
.pv-pages{max-width:720px; margin:0 auto; padding:14px 16px 60px; display:flex; flex-direction:column; gap:14px}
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
for (let p = FIRST; p <= LAST; p++) {
  const f = path.join(embDir, "p" + String(p).padStart(3, "0") + ".jpg");
  pages.push(`<div class="pv-page" id="pv${p}" data-p="${p}"><img alt="교재 ${p}쪽" loading="lazy" src="data:image/jpeg;base64,${fs.readFileSync(f).toString("base64")}"><span class="pv-mark"></span></div>`);
}
rep("<script>", `<div class="pv" id="pv" role="dialog" aria-modal="true" aria-label="밀크 8강 교재 보기">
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
rep("/* ---------- 공용 상태 ---------- */", `/* ---------- 교재 쪽 보기 (밀크 8강 PDF ${FIRST}~${LAST}쪽) ---------- */
const PDF_W = 420, PDF_H = 595;
function pdfHtml(item, i){
  if (!item.pg) return "";
  return '<button class="pdfbtn" type="button" data-pdf="' + i + '">📖 교재 ' + item.pg.p + '쪽 — 이 구절 슬라이드 보기</button>';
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
  pvTarget = document.getElementById("pv" + p);
  const m = pvTarget.querySelector(".pv-mark");
  m.style.left = (box[0] / PDF_W * 100) + "%";
  m.style.top = (box[1] / PDF_H * 100) + "%";
  m.style.width = (box[2] / PDF_W * 100) + "%";
  m.style.height = (box[3] / PDF_H * 100) + "%";
  pvTarget.classList.add("target");
  const img = pvTarget.querySelector("img"); img.loading = "eager";
  document.getElementById("pvTitle").innerHTML = "밀크 8강 교재 · <b>" + p + "쪽</b> · " + esc(item.cat || "");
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
  q.innerHTML = on ? pdfHtml(DATA[i], i) : "";
  q.style.display = on && DATA[i].pg ? "" : "none";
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
        (item.pg ? '<p class="pdf-row">' + pdfHtml(item, idx) + '</p>' : '') +`);

// 퀴즈는 소제목·형광펜 없이 순수 구절만 (사용자 지시 2026-11-28)
rep(`  el("qCat").outerHTML = catHtml(item).replace('class="cat', 'id="qCat" class="cat');\n`, `  el("qCat").style.display = "none";   /* 퀴즈는 소제목 없이 구절만 */\n`);
rep(`el("qVerse").innerHTML = paintItem(item, "n");   /* 퀴즈는 핵심(연두)만 */`, `el("qVerse").innerHTML = esc(item.t);   /* 퀴즈는 형광펜 없이 순수 구절만 (2026-11-28) */`);

fs.writeFileSync(outHtml, h);
console.log("written", outHtml, (fs.statSync(outHtml).size / 1048576).toFixed(2) + "MB");
