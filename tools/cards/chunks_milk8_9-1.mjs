// 밀크 8 + 9-1 카드: 퀴즈를 20문제씩 구간으로 나눈다 (사용자 지시 2026-12-19
// 「20문제씩 6덩이로 쪼개줘 버튼1,2,3,4,5,6, 누르면 해당 구간 문제들이 출제가 되고 / 6은 29문제 겠지」)
//   - 구간 = 강의 순서(DATA 순서) 기준 20문제씩. 나머지는 마지막 구간에 붙인다(129 → 20·20·20·20·20·29).
//   - 「순서 섞기」는 구간 안에서 섞인다.
//   - 「전체」 버튼은 두지 않는다(사용자 지시 2026-12-20 「버튼 전체는 빼라 퀴즈모드던 뭐던」). 처음 열면 1구간.
//   - 전체 구절 목록도 같은 구간 버튼 1~6으로 나눠 보인다(2026-12-20 「전체 구절 목록도 1~6단계로 버튼」).
//     목록 구간은 퀴즈 구간과 따로 고른다. 아래 「구간 채점」은 지금 보이는 목록 구간만 채점한다.
// build_milk8_9-1_all.mjs가 import해서 쓰고, 이미 만든 HTML에 덧입힐 수도 있다:
//   node tools/cards/chunks_milk8_9-1.mjs cards/verse-cards-milk8-9-1-all.html
import fs from "fs";
import { fileURLToPath } from "url";

export const CHUNK = 20;

const CSS = `
/* ---------- 퀴즈 구간 (2026-12-19) ---------- */
.qchunks{display:flex; flex-wrap:wrap; align-items:center; gap:6px; margin:0 4px 12px}
.qchunks .qch-lab{font-size:12.5px; color:var(--dim); margin-right:4px}
.qch{display:inline-flex; flex-direction:column; align-items:center; justify-content:center; min-width:62px; padding:6px 10px 5px;
  border:1px solid var(--edge-2); border-radius:12px; background:#0f141c; color:var(--ink); cursor:pointer; font-family:var(--sans); line-height:1.15}
.qch b{font-size:17px; font-weight:800}
.qch small{font:500 10.5px var(--mono); color:var(--dim); margin-top:2px; font-variant-numeric:tabular-nums}
.qch:hover{border-color:var(--gold)}
.qch.on{background:linear-gradient(180deg, rgba(216,179,107,.28), rgba(216,179,107,.10)); border-color:var(--gold); box-shadow:0 0 0 1px rgba(216,179,107,.35)}
.qch.on b{color:var(--gold)}
.qch.full small{color:#9BE07A}
.lchunks{margin:0 0 14px}
`;

const JS_STATE = `
/* ---------- 퀴즈 구간 (2026-12-19 「20문제씩 6덩이로」) — 강의 순서 기준, 나머지는 마지막 구간 ---------- */
const QCH = ${CHUNK};
const QNCH = Math.max(1, Math.floor(DATA.length / QCH));
let qChunk = 1;
let lChunk = 1;   /* 목록 구간 */
function qChOf(i){ return Math.min(QNCH, Math.floor(i / QCH) + 1); }
function qRange(c){ const s = (c - 1) * QCH; return [s, c === QNCH ? DATA.length : s + QCH]; }
function QO(){
  if (!qChunk) return order;
  const [s, e] = qRange(qChunk);
  return order.filter(i => i >= s && i < e);
}
function qChunkPaint(){
  [["qChunks", qChunk], ["lChunks", lChunk]].forEach(([id, cur]) => {
  const box = document.getElementById(id); if (!box) return;
  box.querySelectorAll(".qch").forEach(b => {
    const c = +b.dataset.c;
    b.classList.toggle("on", c === cur);
    const [s, e] = qRange(c);
    let n = 0; for (let i = s; i < e; i++) if (solved.has(i)) n++;
    b.querySelector("small").textContent = n ? n + " / " + (e - s) + " 맞힘" : (s + 1) + "–" + e;
    b.classList.toggle("full", n === e - s);
  });
  });
}
function lChunkGo(c){
  lChunk = c;
  deck.dataset.ch = c;
  qChunkPaint();
  const sb = document.getElementById("scoreBox"); if (sb) sb.classList.remove("show");
}
function qChunkGo(c){
  qChunk = c;
  const q = QO();
  const first = q.findIndex(i => !solved.has(i));
  quizPos = first < 0 ? 0 : first;
  renderQuiz();
  const i = el("qInput"); if (i) { i.focus({preventScroll:true}); }
}
function qChunkRestart(){
  QO().forEach(idx => {
    solved.delete(idx); attempted.delete(idx);
    const card = deck.querySelector('.card[data-idx="' + idx + '"]');
    if (card) { card.querySelector(".ans").value = ""; clearCard(card); }
  });
  quizPos = 0; renderQuiz(); updateProgress();
}
document.addEventListener("click", e => {
  const b = e.target.closest && e.target.closest(".qch");
  if (b) {
    if (b.closest("#lChunks")) { lChunkGo(+b.dataset.c); document.querySelector(".list-head").scrollIntoView({block:"start"}); }
    else qChunkGo(+b.dataset.c);
    return;
  }
  if (e.target.id === "qNextChunk") qChunkGo(qChunk + 1);
  else if (e.target.id === "qRestartChunk") qChunkRestart();
});
`;

export function applyChunks(h) {
  const rep = (a, b) => { if (!h.includes(a)) throw new Error("구간: 자리 못 찾음 — " + a.slice(0, 60)); h = h.replace(a, b); };
  rep("</style>", CSS + "</style>");
  // 버튼 줄 (퀴즈 머리 아래)
  rep(`<div id="quizBody">`, `<div class="qchunks" id="qChunks"><span class="qch-lab">구간</span></div>\n    <div id="quizBody">`);
  rep(`  <ol class="deck" id="deck"></ol>`, `  <div class="qchunks lchunks" id="lChunks"><span class="qch-lab">구간</span></div>\n  <ol class="deck" id="deck" data-ch="1"></ol>`);
  // 목록: 지금 구간만 보이게
  let hide = ""; for (let c = 1; c <= 9; c++) hide += `.deck[data-ch="${c}"] > .card:not([data-ch="${c}"]){display:none}\n`;
  rep("</style>", hide + "</style>");
  rep(`li.dataset.idx = idx;`, `li.dataset.idx = idx;\n    li.dataset.ch = qChOf(idx);`);
  // 채점: 보이는 구간만
  rep(`<button class="b-grade" id="btnGrade" type="button">전체 채점</button>`, `<button class="b-grade" id="btnGrade" type="button">구간 채점</button>`);
  rep(`  let right = 0, blank = 0;
  [...deck.children].forEach(c => {`, `  let right = 0, blank = 0;
  const GC = [...deck.children].filter(c => +c.dataset.ch === lChunk), GN = GC.length;
  GC.forEach(c => {`);
  rep(`  let msg = '<b>' + right + '</b> / ' + DATA.length + ' 정답';`, `  let msg = lChunk + '구간 · <b>' + right + '</b> / ' + GN + ' 정답';`);
  rep(`Math.round((right / DATA.length) * 100)`, `Math.round((right / GN) * 100)`);
  rep(`let order = DATA.map((_, i) => i);`, `let order = DATA.map((_, i) => i);` + JS_STATE);
  rep(`el("qTotal").textContent = DATA.length;`,
      `el("qTotal").textContent = DATA.length;
(function(){   /* 구간 버튼 */
  let s = '<span class="qch-lab">구간</span>';
  for (let c = 1; c <= QNCH; c++) s += '<button type="button" class="qch" data-c="' + c + '"><b>' + c + '</b><small></small></button>';
  el("qChunks").innerHTML = s;
  el("lChunks").innerHTML = s;
})();`);
  // 퀴즈 함수들: order → QO() (퀴즈 구역 안에서만)
  const a = h.indexOf("function qPdfShow(");
  const b = h.indexOf("/* ================= 전체 목록 ================= */");
  if (a < 0 || b < a) throw new Error("구간: 퀴즈 구역 못 찾음");
  let seg = h.slice(a, b);
  const before = (seg.match(/\border(\[|\.length)/g) || []).length;
  seg = seg.replace(/\border\[/g, "QO()[").replace(/\border\.length/g, "QO().length");
  if (before < 10) throw new Error("구간: 바꿀 자리 수가 이상함 " + before);
  h = h.slice(0, a) + seg + h.slice(b);
  rep(`function allSolved(){ return solved.size >= DATA.length; }`,
      `function allSolved(){ return QO().every(i => solved.has(i)); }`);
  rep(`  el("qPos").textContent = quizPos + 1;\n`, `  el("qPos").textContent = quizPos + 1;\n  el("qTotal").textContent = QO().length;\n`);
  rep(`  const total = DATA.length;
  qBody.innerHTML =`, `  const total = QO().length;
  const more = qChunk && qChunk < QNCH;
  qBody.innerHTML = qChunk ?
    '<div class="slide"><div class="done">' +
      '<h2>' + qChunk + '구간 ' + total + ' / ' + total + ' 정답</h2>' +
      '<p>' + (more ? '이 구간을 다 맞히셨습니다. 다음 구간으로 가 보세요.' : '마지막 구간까지 다 맞히셨습니다. 수고하셨습니다.') + '</p>' +
      '<div class="quiz-controls" style="justify-content:center; border:0; padding:0">' +
        (more ? '<button class="btn-peek" id="qNextChunk" type="button">' + (qChunk + 1) + '구간 풀기 →</button>' : '') +
        '<button class="btn-peek" id="qRestartChunk" type="button">이 구간 다시 풀기</button>' +
      '</div>' +
    '</div></div>' :`);
  rep(`  el("qPos").textContent = total;\n`, `  el("qPos").textContent = total;\n  el("qTotal").textContent = total;\n`);
  rep(`  progressBar.style.width = pct + "%";\n}`, `  progressBar.style.width = pct + "%";\n  qChunkPaint();\n}`);
  return h;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const f = process.argv[2];
  const h = fs.readFileSync(f, "utf8");
  if (h.includes('id="qChunks"')) throw new Error("이미 적용됨: " + f);
  fs.writeFileSync(f, applyChunks(h));
  console.log("퀴즈 구간 적용:", f);
}
