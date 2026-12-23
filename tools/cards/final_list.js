/* 전체 구절 목록. 배열과 채점 기록은 원래 문항 번호 순서로 유지한다. */
const deck = el("deck");
let pdfOpener = null;
const cards = DATA.map((item, idx) => {
  const n = idx + 1;
  const card = document.createElement("li");
  card.className = "card";
  card.dataset.idx = idx;
  card.innerHTML = `
    <div class="slide">
      <div class="card-head">
        <span class="pagenum">${n}번</span>
        ${linkHtml(item)}
        ${catHtml(item)}
      </div>
      <div class="verse">${verHtml(paintItem(item))}</div>
      <p class="pdf-row">${pdfHtml(item, idx)}</p>
      ${exHtml(item)}
      <div class="rule"></div>
      <div class="answer-row">
        <input class="ans" type="text" autocomplete="off" spellcheck="false" enterkeyhint="done"
          placeholder="책 이름과 장 + Enter" aria-label="${n}번 답 입력">
        <button class="btn-check" type="button">확인</button>
        <button class="btn-peek" type="button" aria-pressed="false">정답</button>
      </div>
      <div class="feedback" role="status"><span class="mark"></span><span class="msg"></span></div>
      <div class="list-ref" hidden>${esc(answerOf(item))} ${esc(VERSE_NUMBERS[idx])}절</div>
    </div>`;
  return card;
});

function arrangeList(shuffle) {
  const button = el("btnShuffle");
  button.setAttribute("aria-pressed", String(shuffle));
  button.textContent = shuffle ? "번호순으로" : "목록 섞기";
  for (let c = 1; c <= QNCH; c++) {
    const [s, e] = qRange(c);
    const group = cards.slice(s, e);
    for (const card of group) card.removeAttribute("id");
    if (shuffle) {
      for (let i = group.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [group[i], group[j]] = [group[j], group[i]];
      }
    }
    group[0].id = "list" + c;
    deck.append(...group);
  }
}

function listFeedback(card, kind, label, message = "") {
  card.classList.toggle("correct", kind === "ok");
  card.classList.toggle("wrong", kind === "no");
  const feedback = card.querySelector(".feedback");
  feedback.className = kind ? "feedback show " + kind : "feedback";
  feedback.querySelector(".mark").textContent = label;
  feedback.querySelector(".msg").textContent = message;
  el("scoreBox").classList.remove("show");
}

function revealCard(card, show) {
  const button = card.querySelector(".btn-peek");
  button.setAttribute("aria-pressed", String(show));
  button.textContent = show ? "숨기기" : "정답";
  card.querySelector(".list-ref").hidden = !show;
  if (!show && el("btnRevealAll").getAttribute("aria-pressed") === "true") setRevealButton(false);
}

function setRevealButton(show) {
  const button = el("btnRevealAll");
  button.setAttribute("aria-pressed", String(show));
  button.textContent = show ? "정답 숨기기" : "전체 정답 보기";
}

function revealList(show) {
  setRevealButton(show);
  cards.forEach(card => revealCard(card, show));
}

function clearListCard(idx) {
  const card = cards[idx];
  card.querySelector(".ans").value = "";
  listFeedback(card, "", "");
  revealCard(card, false);
}

function resetList() {
  cards.forEach((_, idx) => clearListCard(idx));
  arrangeList(false);
}

// 퀴즈와 목록 중 어느 쪽에서 제출하든 같은 문제는 한 번만 센다.
function recordAnswer(idx, value, right) {
  if (!firstTry.has(idx)) firstTry.set(idx, right);
  if (right) solved.add(idx);
  else solved.delete(idx);
  const card = cards[idx];
  card.querySelector(".ans").value = value;
  listFeedback(card, right ? "ok" : "no", right ? "정답" : "오답");
  revealCard(card, true);
}

// 목록에서 현재 문제의 결과가 바뀔 때만 위쪽을 갱신한다. 다른 문제의 작성 중인 답은 보존한다.
function syncQuiz() {
  const current = QO()[quizPos];
  if (!el("qInput") || solved.has(current) !== el("qFeedback").classList.contains("ok")) {
    renderQuiz();
  } else updateProgress();
}

function checkListCard(idx) {
  const card = cards[idx];
  const value = card.querySelector(".ans").value;
  const result = parseAnswer(value);
  if (!result.ok) {
    listFeedback(card, "hint", "확인", whyText(result.why));
    return;
  }
  const item = DATA[idx];
  recordAnswer(idx, value, result.book === item.b && result.chapter === item.c);
}

deck.addEventListener("input", e => {
  if (!e.target.matches(".ans")) return;
  const card = e.target.closest(".card");
  const idx = +card.dataset.idx;
  listFeedback(card, "", "");
  revealCard(card, false);
  if (solved.delete(idx)) syncQuiz();
});

deck.addEventListener("keydown", e => {
  if (e.key !== "Enter" || e.isComposing || e.keyCode === 229 || !e.target.matches(".ans")) return;
  e.preventDefault();
  e.target.closest(".card").querySelector(".btn-check").click();
});

deck.addEventListener("click", e => {
  const button = e.target.closest(".btn-check, .btn-peek");
  if (!button) return;
  const card = button.closest(".card");
  const idx = +card.dataset.idx;
  if (button.classList.contains("btn-peek")) {
    const show = card.querySelector(".list-ref").hidden;
    if (show && !firstTry.has(idx)) firstTry.set(idx, false);
    revealCard(card, show);
    return;
  }
  checkListCard(idx);
  syncQuiz();
});

el("btnGrade").addEventListener("click", () => {
  let blank = 0;
  cards.forEach((card, idx) => {
    if (card.querySelector(".ans").value.trim()) checkListCard(idx);
    else blank++;
  });
  syncQuiz();
  const score = el("scoreBox");
  score.textContent = `정답 ${solved.size} / ${DATA.length} · 오답 ${DATA.length - solved.size - blank} · 미입력 ${blank}`;
  score.classList.add("show");
});
el("btnRevealAll").addEventListener("click", e => revealList(e.currentTarget.getAttribute("aria-pressed") !== "true"));
el("btnShuffle").addEventListener("click", e => {
  arrangeList(e.currentTarget.getAttribute("aria-pressed") !== "true");
  el("list").scrollIntoView();
});
el("btnReset").addEventListener("click", e => resetAsk(e.currentTarget));

arrangeList(false);
const header = document.querySelector("header.top");
new ResizeObserver(() => {
  document.documentElement.style.setProperty("--header-height", header.offsetHeight + "px");
}).observe(header);
new IntersectionObserver(([entry]) => {
  el("listDock").hidden = !entry.isIntersecting;
}, {rootMargin:"0px 0px -150px 0px"}).observe(deck);
