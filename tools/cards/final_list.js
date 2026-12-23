/* 구간별 구절 목록. 배열과 채점 기록은 원래 문항 번호 순서로 유지한다. */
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

// 문항을 새로 그리지 않고 같은 카드를 옮겨 입력한 답과 펼친 설명을 보존한다.
const listGroups = Array.from({length: QNCH}, (_, i) => ({
  link: el("list" + (i + 1)),
  items: cards.slice(...qRange(i + 1)),
  shuffled: false
}));
let listGroup;

function renderList() {
  const {items, shuffled} = listGroup;
  for (const group of listGroups) {
    group.link.setAttribute("aria-current", String(group === listGroup));
  }
  deck.replaceChildren(...items);
  el("total").textContent = items.length;
  el("scoreBox").classList.remove("show");
  setRevealButton(items.every(card => !card.querySelector(".list-ref").hidden));
  const button = el("btnShuffle");
  button.setAttribute("aria-pressed", String(shuffled));
  button.textContent = shuffled ? "번호순으로" : "목록 섞기";
}

function selectListFromHash() {
  const group = listGroups.find(g => g.link.hash === location.hash);
  if (!group && listGroup) return; // 퀴즈와 목록 사이를 오갈 때는 선택 유지
  listGroup = group || listGroups[0];
  renderList();
}

function toggleListOrder() {
  const {items, shuffled} = listGroup;
  if (shuffled) {
    items.sort((a, b) => a.dataset.idx - b.dataset.idx);
  } else {
    for (let i = items.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [items[i], items[j]] = [items[j], items[i]];
    }
  }
  listGroup.shuffled = !shuffled;
  renderList();
  el("list").scrollIntoView();
}

function listFeedback(card, kind, label, message = "") {
  card.classList.toggle("correct", kind === "ok");
  card.classList.toggle("wrong", kind === "no");
  const feedback = card.querySelector(".feedback");
  feedback.className = kind ? "feedback show " + kind : "feedback";
  feedback.querySelector(".mark").textContent = label;
  feedback.querySelector(".msg").textContent = message;
  if (deck.contains(card)) el("scoreBox").classList.remove("show");
}

function revealCard(card, show) {
  const button = card.querySelector(".btn-peek");
  button.setAttribute("aria-pressed", String(show));
  button.textContent = show ? "숨기기" : "정답";
  card.querySelector(".list-ref").hidden = !show;
  if (!show && deck.contains(card) && el("btnRevealAll").getAttribute("aria-pressed") === "true") setRevealButton(false);
}

function setRevealButton(show) {
  const button = el("btnRevealAll");
  button.setAttribute("aria-pressed", String(show));
  button.textContent = show ? "정답 숨기기" : "구간 정답 보기";
}

function revealList(show) {
  setRevealButton(show);
  listGroup.items.forEach(card => revealCard(card, show));
}

function clearListCard(idx) {
  const card = cards[idx];
  card.querySelector(".ans").value = "";
  listFeedback(card, "", "");
  revealCard(card, false);
}

function resetAll() {
  solved.clear();
  firstTry.clear();
  order = DATA.map((_, i) => i);
  qChunk = 1;
  quizPos = 0;

  // 화면에서 분리된 구간에도 입력한 답과 펼친 설명이 남아 있다.
  cards.forEach((card, idx) => {
    clearListCard(idx);
    card.querySelector("details[open]")?.removeAttribute("open");
  });
  listGroups.forEach((group, i) => {
    group.items = cards.slice(...qRange(i + 1));
    group.shuffled = false;
  });
  listGroup = listGroups[0];
  el("scoreBox").textContent = "";
  renderList();
  renderQuiz();

  // 새로고침하거나 2구간을 다시 눌러도 이전 #list2가 선택을 덮어쓰지 않도록 한다.
  if (location.hash) history.replaceState(history.state, "", location.href.split("#")[0]);
  window.scrollTo(0, 0);
  el("qInput").focus({preventScroll:true});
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
  const {items} = listGroup;
  let blank = 0, right = 0;
  for (const card of items) {
    if (!card.querySelector(".ans").value.trim()) { blank++; continue; }
    const idx = +card.dataset.idx;
    checkListCard(idx);
    if (solved.has(idx)) right++;
  }
  syncQuiz();
  const score = el("scoreBox");
  score.textContent = `정답 ${right} / ${items.length} · 오답 ${items.length - right - blank} · 미입력 ${blank}`;
  score.classList.add("show");
});
el("btnRevealAll").addEventListener("click", e => revealList(e.currentTarget.getAttribute("aria-pressed") !== "true"));
el("btnShuffle").addEventListener("click", toggleListOrder);

window.addEventListener("hashchange", selectListFromHash);
selectListFromHash();
const header = document.querySelector("header.top");
new ResizeObserver(() => {
  document.documentElement.style.setProperty("--header-height", header.offsetHeight + "px");
}).observe(header);
