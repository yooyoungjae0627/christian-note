"use strict";
const $ = id => document.getElementById(id);
const synth = window.speechSynthesis;
const params = new URLSearchParams(location.search);
const storage = "christian-note.english.v1.";
function load(key, fallback) {
  try { return JSON.parse(localStorage.getItem(storage + key)) ?? fallback; }
  catch { return fallback; }
}
function save(key, value) {
  try { localStorage.setItem(storage + key, JSON.stringify(value)); }
  catch { $("status").textContent = "이 브라우저에서는 연습 기록을 저장할 수 없습니다."; }
}
const pad = n => String(n).padStart(2,"0");
const pressed = (el, state) => el.setAttribute("aria-pressed", String(state));
const options = (id, list) => $(id).replaceChildren(...list.map((text,i) => new Option(text,i+1)));
async function json(path) {
  const r = await fetch(path, {cache:"no-cache"});
  if (!r.ok) throw Error(String(r.status));
  return r.json();
}
const last = load("last",{unit:1,lesson:1});
let unit = Number(params.get("u") || last.unit);
let lesson = Number(params.get("k")?.split("-")[0] || (params.has("u") ? 1 : last.lesson));
let guide, data, current, record, lines = [], index = 0, mode = "echo", review = false;
let generation = 0, timer, active = false, fetchNumber = 0;
const lessonKey = () => "genesis-" + unit + "-" + lesson;
const groups = { et:["et"], er:["er"], ep:["ek","ep"], ev:["ev"] };
const normalize = text => text.normalize("NFKC").toLowerCase().replace(/[’‘']/g,"").replace(/[^a-z0-9]+/g," ").trim();
const report = message => { $("status").textContent = message; };
function stop(message = "") {
  generation++;
  clearTimeout(timer);
  if (active) synth?.cancel();
  active = false;
  $("play").textContent = "▶ 듣기";
  $("all").textContent = "연속 듣기";
  report(message);
}
function voice() {
  const voices = synth?.getVoices().filter(v => /^en[-_]/i.test(v.lang)) || [];
  let saved;
  try { saved = localStorage.getItem("listen.voice.en"); } catch {}
  return voices.find(v => v.name === saved) || voices.find(v => /natural|neural/i.test(v.name))
    || voices.find(v => v.lang === "en-US") || voices[0];
}
function play(all = false) {
  if (active) return stop();
  stop();
  if (!synth || !window.SpeechSynthesisUtterance) return report("이 브라우저는 기기 음성을 지원하지 않습니다.");
  const token = generation;
  const rate = Number($("rate").value), loops = Number($("loops").value), gap = Number($("gap").value);
  active = true;
  $("play").textContent = "■ 멈춤";
  if (all) $("all").textContent = "멈춤";
  const requested = performance.now();
  function speak(turn) {
    if (token !== generation) return;
    const selected = voice();
    if (!selected) {
      if (performance.now() - requested > 3000) return stop("영어 음성이 없습니다. 기기의 영어 음성을 설치한 뒤 다시 열어 주세요.");
      report("영어 음성을 찾는 중입니다.");
      timer = setTimeout(() => speak(turn), 150);
      return;
    }
    const item = lines[index], u = new SpeechSynthesisUtterance(item.say);
    u.voice = selected;
    u.lang = selected.lang;
    u.rate = rate;
    let start = performance.now();
    u.onstart = () => { start = performance.now(); };
    report("듣는 중　" + turn + (loops ? " / " + loops : "") + "회");
    u.onerror = () => {
      if (token === generation) stop("재생하지 못했습니다. 기기 음성을 확인하고 다시 눌러 주세요.");
    };
    u.onend = () => {
      if (token !== generation) return;
      const pause = gap ? Math.max(900, performance.now() - start) * gap : 240;
      const repeat = !loops || turn < loops;
      record.listens++;
      persist();
      report(gap ? "지금 따라 말해 보세요." : "");
      timer = setTimeout(() => {
        if (token !== generation) return;
        if (repeat) return speak(turn+1);
        if (!all || index === lines.length-1) return stop("듣기를 마쳤습니다.");
        index++;
        draw();
        speak(1);
      }, pause);
    };
    synth.speak(u);
  }
  speak(1);
}
function persist() {
  save(lessonKey(), record);
  $("history").textContent = "이 레슨에서 " + record.listens + "회 듣기 · " + record.completed.length + "개 완료 · 복습 " + record.stars.length + "개";
  $("starCount").textContent = record.stars.length;
  $("review").disabled = !record.stars.length;
}
function move(to) {
  stop();
  index = Math.min(lines.length-1, Math.max(to,0));
  draw();
}
function range(targetId) {
  if (!record.stars.length) review = false;
  pressed($("review"), review);
  $("track").disabled = review;
  $("topic").textContent = review ? "이 레슨의 복습 목록" : "레슨 문장";
  const type = $("track").value;
  lines = current.items.filter(x => x.lang === "en" && (review ? record.stars.includes(x.id) : groups[type].includes(x.id.split("-")[1])));
  $("scene").textContent = review ? "별표를 누른 표현을 모았습니다." :
    {et:current.enScene + " · 연습용 대화", er:"창세기 " + current.enRef, ep:"회화 표현과 구문 예문", ev:"본문과 대화에 나온 단어"}[type];
  move(Math.max(0, lines.findIndex(it => it.id === targetId)));
}
function draw() {
  const item = lines[index];
  const n = index+1;
  const echo = mode === "echo", dictate = mode === "write";
  $("kind").textContent = echo ? item.kind : item.kind.split(" · ")[0];
  $("pos").textContent = pad(n) + " / " + pad(lines.length);
  $("bar").style.width = (100*n/lines.length) + "%";
  $("phrase").lang = echo ? "en" : "ko";
  $("phrase").textContent = echo ? item.show : dictate ? "음성을 듣고 받아쓰세요." : item.ko;
  $("sound").textContent = item.snd;
  $("meaning").textContent = item.ko;
  $("answer").hidden = !echo;
  $("reveal").hidden = echo;
  $("reveal").textContent = "정답 보기";
  $("dictation").hidden = !dictate;
  $("input").value = "";
  $("feedback").textContent = "";
  $("prev").disabled = index===0;
  $("next").disabled = n===lines.length;
  const starred = record.stars.includes(item.id);
  pressed($("star"),starred);
  $("star").textContent = starred ? "★ 복습 해제" : "☆ 복습에 추가";
  const done = record.completed.includes(item.id);
  pressed($("done"),done);
  $("done").textContent = done ? "✓ 완료됨" : "✓ 연습 완료";
  $("lines").replaceChildren(...lines.map((x,i) => {
    const button = document.createElement("button");
    button.setAttribute("aria-current",String(index===i));
    const number = document.createElement("span");
    number.textContent = record.completed.includes(x.id) ? "✓" : pad(i+1);
    button.append(number, document.createTextNode(echo ? x.show : dictate ? "문항 " + (i+1) : x.ko));
    button.onclick = () => move(i);
    return button;
  }));
  const list = $("lines"), row = list.children[index];
  if (row.offsetTop-list.firstElementChild.offsetTop < list.scrollTop ||
      row.offsetTop-list.firstElementChild.offsetTop+row.offsetHeight > list.scrollTop+list.clientHeight)
    list.scrollTop = row.offsetTop-list.firstElementChild.offsetTop;
}
function reveal(show) {
  const it = lines[index];
  $("answer").hidden = !show;
  $("phrase").textContent = show ? it.show : mode === "write" ? "음성을 듣고 받아쓰세요." : it.ko;
  $("phrase").lang = show ? "en" : "ko";
  $("reveal").textContent = show ? "정답 가리기" : "정답 보기";
}
function toggle(field) {
  const id = lines[index].id;
  const had = record[field].includes(id);
  record[field] = had ? record[field].filter(x => x !== id) : [...record[field],id];
  persist();
  if (review && field==="stars") range();
  else move(index);
}
async function change(u, n, targetId) {
  stop();
  const seq = ++fetchNumber;
  $("study").hidden = true;
  $("loading").hidden = false;
  $("loading").textContent = "레슨을 불러오는 중입니다.";
  $("lesson").disabled = true;
  try {
    if (!guide[u-1]) u=1;
    const result = data?.unit===u ? data : await json("../data/genesis-"+u+".json");
    if (seq !== fetchNumber) return;
    data = result;
    unit = u;
    lesson = n===-1 ? data.lessons.length : data.lessons[n-1] ? n : 1;
    current = data.lessons[lesson-1];
    $("unit").value = unit;
    options("lesson",data.lessons.map(x => pad(x.no) + "　" + x.title + "  (" + x.ref + ")"));
    $("lesson").value = lesson;
    $("lesson").disabled = false;
    const query = "?b=genesis&u="+unit+"&k="+lesson;
    $("listen").href = "../"+query;
    history.replaceState(null,"",query);
    save("last",{unit,lesson});
    review=false;
    record=load(lessonKey(), {completed:[],stars:[],note:"",listens:0});
    $("note").value = record.note;
    persist();
    const grammar = guide[unit-1].grammar[lesson-1];
    $("explain").replaceChildren(...grammar.map(g => {
      const p = document.createElement("p"), b = document.createElement("b");
      b.textContent = g.name;
      p.append(b,document.createTextNode(g.text));
      return p;
    }));
    $("before").disabled = unit===1 && lesson===1;
    $("after").disabled = unit===guide.length && lesson===data.lessons.length;
    $("total").textContent = unit + "단원 · " + lesson + "레슨";
    if (targetId) {
      const kind = targetId.split("-")[1];
      $("track").value = Object.keys(groups).find(k => groups[k].includes(kind)) || "et";
    }
    $("loading").hidden = true;
    $("study").hidden = false;
    range(targetId);
  } catch (e) {
    if (seq !== fetchNumber) return;
    $("loading").hidden=false;
    $("loading").textContent = "레슨을 불러오지 못했습니다. 단원을 다시 선택해 주세요.";
    console.error(e);
  }
}
$("unit").onchange=() => change(Number($("unit").value),1);
$("lesson").onchange=() => change(unit, Number($("lesson").value));
$("track").onchange=() => range();
$("review").onclick=() => { review=!review; range(); };
$("star").onclick=() => toggle("stars");
$("done").onclick=() => toggle("completed");
$("note").oninput=() => { record.note=$("note").value; persist(); };
$("reveal").onclick=() => reveal($("answer").hidden);
$("play").onclick=() => play();
$("all").onclick=() => play(true);
$("prev").onclick=() => move(index-1);
$("next").onclick=() => move(index+1);
$("before").onclick=() => lesson>1 ? change(unit,lesson-1) : change(unit-1,-1);
$("after").onclick=() => lesson<data.lessons.length ? change(unit,lesson+1) : change(unit+1,1);
for (const b of $("modes").children) b.onclick=() => {
  mode = b.dataset.mode;
  for (const el of $("modes").children) pressed(el,el===b);
  $("grammar").open=false;
  move(index);
};
$("dictation").onsubmit=e => {
  e.preventDefault();
  const text = normalize($("input").value);
  if (!text) { $("feedback").textContent = "영어로 답을 입력해 주세요."; return; }
  const item = lines[index];
  const ok = text === normalize(item.say) || text === normalize(item.show);
  if(ok) {
    if(!record.completed.includes(lines[index].id)) toggle("completed");
    reveal(true);
  }
  $("feedback").textContent = ok ? "정답입니다. 소리 내어 한 번 더 읽어 보세요." : "다시 들어 보세요. ‘정답 보기’로 원문을 확인할 수 있습니다.";
};
for (const [id, value] of Object.entries({rate:"0.85",loops:"3",gap:"1"})) {
  $(id).value = load(id,value);
  $(id).onchange = () => { stop(); save(id,$(id).value); };
}
addEventListener("pagehide",() => stop());
addEventListener("keydown",e => {
  if ($("study").hidden || e.target.matches("input,textarea,select,button,summary,a") || e.altKey || e.metaKey || e.ctrlKey) return;
  if(e.key===" ") { e.preventDefault(); play(); }
  if(e.key==="ArrowRight") move(index+1);
  if(e.key==="ArrowLeft") move(index-1);
});
$("review").disabled=true;
json("guide.json").then(g => {
  guide=g;
  options("unit",guide.map(x => pad(x.unit)+"　"+x.title));
  change(unit,lesson,params.get("k")?.includes("-") ? params.get("k") : null);
}).catch(() => { $("loading").textContent="목차를 불러오지 못했습니다. 새로고침해 주세요."; });
