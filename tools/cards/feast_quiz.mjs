// 24회차 카드 맨 밑에 「유월절·무교절·초실절」 구절만 따로 푸는 퀴즈를 붙인다 (사용자 지시 2026-11-28)
// 사용: node tools/cards/feast_quiz.mjs cards/verse-cards-milk10-24.html   (build_milk10_24.mjs 다음에 실행)
// 문항은 DATA에서 레위기 23장·출애굽기 12장·출애굽기 23장 구절만 골라 쓴다(2026-11-29 변경, 처음엔 소제목 기준). 본퀴즈와 따로 채점, 소제목·형광펜 없이 순수 구절만.
import fs from "fs";
const f = process.argv[2];
let h = fs.readFileSync(f, "utf8");
if (h.includes('id="feastQuiz"')) { console.log("이미 있음", f); process.exit(0); }
function rep(a, b) { if (h.split(a).length !== 2) throw new Error("못 찾음/중복: " + a); h = h.replace(a, b); }

rep("</style>", `
/* ============ 절기 퀴즈 (유월절·무교절·초실절) ============ */
.fq{margin:34px 0 0}
.fq .quiz-top{display:flex; justify-content:space-between; align-items:baseline; padding:0 4px 10px}
.fq-title{font-size:17px; font-weight:700; color:var(--ink); margin:0}
.fq-sub{font-size:12.5px; color:var(--faint); margin:4px 4px 12px}
</style>`);

rep(`  <footer class="end">`, `  <section class="quiz fq" id="feastQuiz">
    <div class="quiz-top">
      <h2 class="fq-title">절기 퀴즈 · 유월절 · 무교절 · 초실절 · 오순절 · 추수절</h2>
      <span class="qcount"><b id="fPos">1</b> / <span id="fTotal">0</span> 문제</span>
    </div>
    <p class="fq-sub">절기 구절만 따로 모았습니다 · 위 점수와 따로 셉니다 · <b id="fDone">0</b>개 맞힘</p>
    <div id="fBody">
      <div class="slide">
        <p class="verse" id="fVerse"></p>
        <p class="pdf-row" id="fPdf" style="display:none"></p>
        <div class="rule"></div>
        <div class="slide-foot">
          <span class="pagenum" id="fNum">01</span>
          <div class="answer-row">
            <input class="ans" id="fInput" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="책 이름과 장 + Enter" aria-label="절기 퀴즈 답 입력">
            <button class="btn-check" id="fCheck" type="button">확인</button>
          </div>
        </div>
        <div class="feedback" id="fFeedback"><span class="mark"></span><span class="msg"></span></div>
      </div>
      <div class="quiz-controls">
        <button id="fPrev" type="button">← 이전</button>
        <button id="fSkip" type="button">건너뛰기 →</button>
        <span class="spacer"></span>
        <button id="fPeek" type="button">정답 보기</button>
        <button id="fShuffle" type="button">순서 섞기</button>
        <button id="fRestart" type="button">다시 풀기</button>
      </div>
    </div>
  </section>

  <footer class="end">`);

rep(`/* ================= 전체 목록 ================= */`, `/* ================= 절기 퀴즈 (유월절·무교절·초실절) ================= */
/* 레위기 23장 · 출애굽기 12장 · 출애굽기 23장 구절만 (사용자 지시 2026-11-29) */
const FEAST = [["레위기", 23], ["출애굽기", 12], ["출애굽기", 23]];
let fOrder = DATA.map((d, i) => FEAST.some(([b, c]) => d.b === b && d.c === c) ? i : -1).filter(i => i >= 0);
const fSolved = new Set();
let fPos = 0, fTimer = null;
el("fTotal").textContent = fOrder.length;
function fFeedback(kind, mark, msg){
  const fb = el("fFeedback");
  fb.className = kind ? "feedback show " + kind : "feedback";
  fb.querySelector(".mark").textContent = mark || "";
  fb.querySelector(".msg").innerHTML = msg || "";
}
function fPdf(on){
  const i = fOrder[fPos], q = el("fPdf");
  q.innerHTML = on ? pdfHtml(DATA[i], i) : "";
  q.style.display = on && DATA[i].pg ? "" : "none";
}
function fRender(focus){
  clearTimeout(fTimer);
  fPos = (fPos + fOrder.length) % fOrder.length;
  const i = fOrder[fPos], item = DATA[i];
  el("fVerse").innerHTML = esc(item.t);   /* 소제목·형광펜 없이 순수 구절만 */
  el("fNum").textContent = String(fPos + 1).padStart(2, "0");
  el("fPos").textContent = fPos + 1;
  el("fDone").textContent = fSolved.size;
  el("fInput").value = "";
  fFeedback();
  fPdf(fSolved.has(i));
  if (fSolved.size >= fOrder.length) fFeedback("ok", "완료", "절기 " + fOrder.length + "문제를 모두 맞혔습니다 · <b>다시 풀기</b>로 처음부터");
  else if (fSolved.has(i)) fFeedback("ok", "정답", '이미 맞힌 문제 · <span class="truth">' + answerOf(item) + "</span>");
  if (focus) el("fInput").focus({preventScroll:true});
}
function fNext(){
  for (let s = 1; s <= fOrder.length; s++) {
    const p = (fPos + s) % fOrder.length;
    if (!fSolved.has(fOrder[p])) { fPos = p; fRender(true); return; }
  }
  fRender(false);
}
function fCheck(){
  const input = el("fInput"), i = fOrder[fPos], item = DATA[i];
  if (fSolved.has(i) && !input.value.trim()) { fNext(); return; }
  const res = parseAnswer(input.value);
  if (!res.ok) { fFeedback("hint", "확인", whyText(res.why)); return; }
  if (res.book === item.b && res.chapter === item.c) {
    fSolved.add(i); el("fDone").textContent = fSolved.size;
    fFeedback("ok", "정답", '<span class="truth">' + answerOf(item) + "</span>");
    fPdf(true);
    clearTimeout(fTimer); fTimer = setTimeout(fNext, 800);
  } else {
    fFeedback("no", "오답", '다시 입력해 보세요. 정답을 보시려면 아래 <b>정답 보기</b>를 누르세요.');
    input.focus({preventScroll:true}); input.select();
  }
}
el("fBody").addEventListener("keydown", e => { if (e.key === "Enter" && e.target.id === "fInput") { e.preventDefault(); fCheck(); } });
el("fBody").addEventListener("input", e => { if (e.target.id === "fInput" && el("fFeedback").classList.contains("no")) fFeedback(); });
el("fBody").addEventListener("click", e => {
  const id = e.target.id;
  if (id === "fCheck") fCheck();
  else if (id === "fPrev") { fPos--; fRender(true); }
  else if (id === "fSkip") { fPos++; fRender(true); }
  else if (id === "fPeek") { fFeedback("hint", "정답", '<span class="truth">' + answerOf(DATA[fOrder[fPos]]) + "</span>"); fPdf(true); }
  else if (id === "fShuffle") { for (let k = fOrder.length - 1; k > 0; k--) { const j = Math.floor(Math.random() * (k + 1)); [fOrder[k], fOrder[j]] = [fOrder[j], fOrder[k]]; } fPos = 0; fRender(true); }
  else if (id === "fRestart") { fSolved.clear(); fPos = 0; fRender(true); }
});
fRender(false);

/* ================= 전체 목록 ================= */`);

fs.writeFileSync(f, h);
console.log("절기 퀴즈 추가", f);
