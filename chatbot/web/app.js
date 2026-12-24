const $ = id => document.getElementById(id);
const el = (tag, cls, text) => {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (text) node.textContent = text;
  return node;
};

// 모델 응답은 글자와 미리 정한 그림 이름만 사용한다.
const shapes = {
  plus: "M12 5v14M5 12h14",
  up: "M12 20V4m-7 7 7-7 7 7",
  help: "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 1 1 4 2.8c-1 .4-1 1-1 2.2M12 17v.1",
  info: "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 11v6m0-10v.1",
  spark: "M10 3Q10 12 2 13q8 1 8 9 1-8 8-9-7-1-8-10Zm9-2v7m-3.5-3.5h7M19 17v4m-2-2h4",
  search: "M17.5 10.5a7 7 0 1 1-14 0 7 7 0 1 1 14 0ZM16 16l5.5 5.5",
  refresh: "M3 11a9 9 0 0 1 15-6l3 3m0-6v6h-6m6 5a9 9 0 0 1-15 6l-3-3m0 6v-6h6",
  arrow: "M4 12h16m-6-6 6 6-6 6",
  jump: "M5 19 18 6M6 6h12v12",
  close: "M5 5l14 14M5 19 19 5",
  copy: "M10 8h9q2 0 2 2v10q0 2-2 2h-9q-2 0-2-2V10q0-2 2-2ZM15 5V4q0-2-2-2H5q-2 0-2 2v10q0 2 2 2h.5",
  play: "M6 4v16l13-8z",
  bible: "M12 6Q7 3 2 5v14q6-2 10 1 4-3 10-1V5q-5-2-10 1v14",
  seed: "M12 22v-6Q2 16 2 7q10 1 10 9m0-3Q12 3 22 2q0 10-10 11Z",
  path: "M3 19q0-2 3-2h11a3 3 0 0 0 0-6H8a3 3 0 0 1 0-6h8m-3-3 3 3-3 3M5 20a2 2 0 1 1-4 0 2 2 0 1 1 4 0",
  ring: "M9 3h6l2 3-5 4-5-4ZM8 8a7.5 7.5 0 1 0 8 0",
  boat: "M3 15h18l-4 5H7ZM11 15V2L3 12h8m3-7 6 7h-6Z",
  home: "M2 11 12 3l10 8M5 9v12h5v-7h4v7h5V9",
  sun: "M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0ZM12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4m11.2 11.2L19 19M5 19l1.4-1.4M17.6 6.4 19 5",
  heart: "M12 21C9 18 2 14 2 8a5.5 5.5 0 0 1 10-3 5.5 5.5 0 0 1 10 3c0 6-7 10-10 13Z",
  dove: "M3 19q7 2 13-2 3-2 4-7l3-1-3-2q-2-3-5 0l-2 4L2 4q1 9 6 11l-5 4Z",
  wheat: "M3 22l15-16M6 18q-5-3-2-9 4 3 2 9Zm5-6Q6 9 9 4q4 3 2 8Zm4-4q0-6 7-6-1 6-7 6ZM6 18q4-2 9 1-5 3-9-1Zm5-5q5-3 9 0-5 4-9 0Z",
  person: "M17 7a5 5 0 1 1-10 0 5 5 0 1 1 10 0ZM3 22q0-7 9-7t9 7Z",
  church: "M2 21h20M5 21V11l7-5 7 5v10M10 21v-5a2 2 0 1 1 4 0v5",
  water: "M12 2C9 6 4 11 4 15a8 7 0 1 0 16 0q0-4-8-13ZM8 15q0 3 3 3",
  gift: "M3 10v11h18V10M2 6h20v4H2zM12 6v15M12 6C2 6 6-4 12 6c10 0 6-10 0 0",
  crown: "M3 17 1 5l6 6 5-9 5 9 6-6-2 12zM4 21h16",
  people: "M15 8a3 3 0 1 1-6 0 3 3 0 1 1 6 0ZM6 21q0-7 6-7t6 7ZM5 6a3 3 0 0 0 0 6m14-6a3 3 0 0 1 0 6M1 20q0-5 4-5m14 0q4 0 4 5",
  light: "M9 17C9 14 5 14 5 8a7 7 0 1 1 14 0c0 6-4 6-4 9ZM9 20h6m-5 3h4M12 17V9m0 2-3-3m3 3 3-3",
  scroll: "M5 2h13a3 3 0 0 1 3 3v2h-5V5a3 3 0 0 1 3-3M16 6v13a3 3 0 0 1-3 3H4q-3 0-3-5h10q0 5 3 5M4 17V4q0-2 2-2m1 5h6m-6 5h6",
  tree: "M12 22V10m0 5-4-4m4 2 4-4M9 17a6 6 0 0 1-4-10 7 7 0 0 1 14 0 6 6 0 0 1-4 10M7 22h10",
};
function svgElement(tag, attrs) {
  const node = document.createElementNS("http://www.w3.org/2000/svg", tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
  return node;
}
function icon(name) {
  const image = svgElement("svg", { viewBox: "0 0 24 24", "aria-hidden": true, class: "icon" });
  image.append(svgElement("path", { d: Object.hasOwn(shapes,name) ? shapes[name] : shapes.bible, "stroke-width":"1.8" }));
  return image;
}

document.querySelectorAll("[data-icon]").forEach(node => node.append(icon(node.dataset.icon)));

const samples = [
  [["bible","구원과 거듭남은 어떻게 다른가요?"],["wheat","첫열매들은 무슨 뜻인가요?"],["dove","성령은 누구신가요?"],["seed","믿음은 어떻게 생기나요?"]],
  [["heart","교회에서 말하는 교제란 무엇인가요?"],["sun","성경에서 말하는 부활이란 무엇인가요?"],["bible","두 복음의 차이는 무엇인가요?"],["person","영과 혼은 어떻게 다른가요?"]],
  [["tree","아담과 이브는 왜 선악과를 먹었나요?"],["gift","믿음을 선물로 받는다는 뜻은 뭔가요?"],["water","침례는 왜 받나요?"],["path","징계와 가시는 어떻게 다른가요?"]],
];
let page = 0, mode = "ai", info, code = "", sessionId, pending = false, queued;
const q = $("q");
function newSession() {
  sessionId = Array.from(crypto.getRandomValues(new Uint8Array(16)), n => n.toString(16).padStart(2,"0")).join("");
  document.body.classList.remove("chat");
  $("log").replaceChildren();
  q.rows = 2;
  q.value = "";
  selectMode(info?.backend === "search" ? "search" : "ai");
  window.scrollTo(0, 0);
}
function button(text, shape, action) {
  const b = el("button");
  b.type = "button";
  b.append(icon(shape), text);
  b.onclick = action;
  return b;
}
function examples() {
  $("cards").replaceChildren(...samples[page].map(([symbol, text]) => {
    const b = el("button");
    const badge = el("span", "badge");
    badge.append(icon(symbol));
    b.append(badge, text, icon("jump"));
    b.onclick = () => ask(text);
    return b;
  }));
}
function size() {
  q.style.height = "auto";
  q.style.height = q.scrollHeight + "px";
  $("count").hidden = q.value.length < 850;
  $("count").textContent = q.value.length + "/1000";
  $("send").disabled = pending || !q.value.trim();
}
function selectMode(next) {
  mode = next;
  $("ai").setAttribute("aria-pressed", mode === "ai");
  $("search").setAttribute("aria-pressed", mode === "search");
  q.placeholder = mode === "search" ? "찾고 싶은 강의 주제나 구절을 적어 주세요" :
    $("log").childElementCount ? "이어서 질문해 보세요" : "성경 구절이나 궁금한 내용을 적어 주세요";
  $("note").textContent = mode === "search" ? "AI를 사용하지 않고 강의 원문에서 직접 찾습니다." : "AI가 정리한 설명은 출처의 강의 원문과 함께 확인해 주세요.";
  size();
}
function diagram(data, question) {
  const figure = el("figure");
  const timeline = data.type === "timeline";
  const floor = lessonArt.plan(data, question);
  const tree = !floor && data.type === "structure";
  const row = el(timeline ? "ol" : tree ? "ul" : "div", "diagram " + (floor ? "group" : data.type) +
    (timeline && data.items.length > 3 ? " long" : ""));
  const kinds = { timeline:"시간 순서", structure:"구조도", flow:"흐름", compare:"비교", group:"핵심 요소" };
  figure.setAttribute("aria-label", kinds[data.type] + " · " + data.title);
  if (tree) figure.classList.add("tree-figure");
  data.items.forEach(({ label, detail }, i) => {
    if (i && data.type === "flow") row.append(icon("arrow"));
    const box = el(timeline || tree ? "li" : "div", "node");
    if (timeline) box.append(el("em", "step", String(i + 1)));
    const name = timeline ? label.replace(/^[①-⑥]\s*/, "") : label;
    if (!floor) box.append(paintScene(data.items[i]) ?? lessonArt.scene(data, i, question));
    box.append(el("b","",name), el("span","",detail));
    row.append(box);
  });
  const caption = el("figcaption","",data.title);
  figure.append(caption);
  if (floor) figure.append(floor);
  figure.append(row);
  return figure;
}
function link(url, label) {
  const a = el("a");
  a.target = "_blank"; a.rel = "noopener noreferrer";
  a.href = url;
  a.append(icon("play"), label);
  return a;
}
function sourceBox(s) {
  const box = el("div", "source");
  const head = el("div", "source-links");
  head.append(el("strong","",s.title));
  if (s.url) {
    const a = link(s.url, s.time);
    a.setAttribute("aria-label", s.title + " " + s.time + "부터 재생");
    head.append(a);
  } else if (s.time) head.append(el("time","",s.time));
  box.append(head, el("p","",s.quote));
  if (s.original) {
    const more = el("small");
    more.append("본 강의 추정 구간 · ",link(s.original.url,s.original.title + " " + s.original.time));
    box.append(more);
  }
  return box;
}
function sources(data, search) {
  const section = el("section", "sources");
  section.append(el("h3","",search ? "강의 검색 결과" : "답변의 근거"));
  const rest = el("details");
  const visible = search ? data.length : 2;
  rest.append(el("summary","", "출처 " + (data.length - visible) + "개 더 보기"));
  data.forEach((s,i) => (i < visible ? section : rest).append(sourceBox(s)));
  if (data.length > visible) section.append(rest);
  return section;
}
function emphasize(parent, text, phrases = []) {
  const ranges = [];
  for (let level = 3; level > 0; level--) {
    const phrase = phrases[level-1];
    if (!phrase) continue;
    const start = text.indexOf(phrase), end = start + phrase.length;
    if (start < 0 || ranges.some(r=>start < r.end && end > r.start)) continue;
    ranges.push({start,end,level});
  }
  let cursor = 0;
  for (const {start,end,level} of ranges.sort((a,b)=>a.start-b.start)) {
    parent.append(text.slice(cursor,start),el("strong","focus f"+level,text.slice(start,end)));
    cursor = end;
  }
  parent.append(text.slice(cursor));
}
function showAnswer(box, data, search, question) {
  box.replaceChildren();
  const p = el("div","answer");
  for (const part of data.text.split(/(https:\/\/(?:youtu\.be\/[\w-]{11}\?t=\d+|www\.biblestudytools\.com\/[^\s)]+))/g)) {
    if (/^https:\/\/(youtu\.be|www\.biblestudytools\.com)\//.test(part)) p.append(link(part,part));
    else emphasize(p,part,data.focus);
  }
  if (!search || !data.sources?.length) box.append(p);
  if (data.verse) {
    const v = el("div","verse");
    const {title,quote,english,original,lexicon,key} = data.verse;
    v.append(el("div","verse-title",title));
    emphasize(v,quote, key ? ["","",key[0]] : data.focus);
    if (english) {
      const en = el("div","english");
      en.lang = "en";
      en.append(el("div","verse-title","King James Version · KJV"));
      emphasize(en,english,["","",key?.[1]]);
      v.append(en);
    }
    if (original) {
      const note = el("div","original",original);
      const source = link(lexicon,"원어 대조");
      source.replaceChildren("원어 대조");
      note.append(" ",source);
      v.append(note);
    }
    box.append(v);
  }
  if (data.diagram) box.append(diagram(data.diagram, question));
  if (data.sources?.length) box.append(sources(data.sources, search));
  if (data.background) {
    const section = el("section","sources");
    section.append(el("h3","","함께 볼 강의 · 배경 설명"),sourceBox(data.background));
    box.append(section);
  }
  const tools = el("div","tools");
  const copy = button(search ? "검색 결과 복사" : "답변 복사","copy",async () => {
    const lines = [data.text];
    if (data.verse) {
      const {title,quote,english,original,lexicon} = data.verse;
      lines.push([title,quote,english && "King James Version · KJV",english,original,lexicon].filter(Boolean).join("\n"));
    }
    for (const s of data.sources ?? []) lines.push([s.title,s.time,s.url,search ? s.quote : ""].filter(Boolean).join(" "));
    if(data.background) lines.push(["함께 볼 강의",data.background.title,data.background.time,data.background.url].join(" "));
    try {
      await navigator.clipboard.writeText(lines.join("\n\n"));
      copy.textContent = "복사했어요";
    } catch { copy.textContent = "길게 눌러 복사해 주세요"; }
  });
  tools.append(copy);
  box.append(tools);
}
async function loadInfo() {
  try {
    const response = await fetch("/api/info");
    if (!response.ok) throw Error();
    info = await response.json();
    $("ai").hidden = info.backend === "search";
    $("lead").textContent = info.backend === "search" ? "첫열매들 강의에서 관련 대목을 찾아 드려요." : "첫열매들 강의와 밀크 교재를 바탕으로 쉽게 설명해 드려요.";
    const names = {codex:"개인 GPT · 이 PC 전용",cloud:"교회 AI",search:"강의 검색 전용",api:"Claude API","claude-code":"개인 Claude · 이 PC 전용"};
    $("connection").textContent = names[info.backend] + " · 첫열매들 강의와 쇼츠 " + info.lectures + "편";
    $("privacy").textContent = (info.backend === "search" ? "검색은 이 서버에서 처리합니다." : "AI 답변은 질문과 대화 맥락, 관련 자료를 " +
      ({codex:"OpenAI",cloud:"교회 AI 서버"}[info.backend] || "Anthropic") + "에 보냅니다. 개인 정보는 적지 마세요.") + " 대화는 마지막 질문 후 30분 동안 이어집니다.";
    $("status").hidden = true;
    if (info.backend === "search") selectMode("search");
  } catch {
    $("status").textContent = "서버에 연결되지 않았어요. 잠시 뒤 다시 시도해 주세요.";
    $("status").hidden = false;
  }
}
function authenticate(text,mode,note) {
  queued = {text,mode};
  if (note) $("access-note").textContent = note;
  $("code").value = "";
  $("gate").showModal();
  $("code").focus();
}
async function ask(message, selected = mode) {
  const text = message.trim();
  if (!text || pending) return;
  if (!info) await loadInfo();
  if (!info || pending) return;
  if (info.needCode && !code) return authenticate(text,selected);
  pending = true;
  $("reset").disabled = true;
  const search = selected === "search" || info.backend === "search";
  document.body.classList.add("chat");
  const turn = el("article","turn");
  const title = el("div","identity");
  title.append(icon(search ? "search" : "bible"), search ? "첫열매들 강의" : "성경 공부 도우미");
  const answer = el("div");
  const wait = el("div","wait","강의에서 관련 대목을 찾고 있어요");
  answer.append(wait);
  turn.append(el("div","question",text),title,answer);
  $("log").append(turn);
  q.value = ""; q.rows = 1; q.blur();
  selectMode(selected);
  const scroll = $("scroll");
  scroll.scrollTop = scroll.scrollHeight;
  const timer = setTimeout(() => { if (!search) wait.textContent = "강의 내용을 그림과 함께 정리하고 있어요"; }, 2700);
  try {
    const response = await fetch("/api/chat", {
      method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify({message:text,sessionId,code,mode:selected}),
    });
    const data = await response.json();
    if (response.status === 401) {
      code = ""; turn.remove(); q.value = text;
      if (!$("log").childElementCount) document.body.classList.remove("chat");
      return authenticate(text,selected,data.text);
    }
    if (!response.ok) {
      answer.replaceChildren(el("p","error",data.text));
      if (response.status >= 500) answer.append(button("다시 시도","refresh",() => ask(text,selected)));
    } else showAnswer(answer, data, search, text);
    scroll.scrollTop = turn.getBoundingClientRect().top - scroll.getBoundingClientRect().top + scroll.scrollTop;
  } catch {
    answer.replaceChildren(el("p","error","연결이 끊어졌어요. 잠시 후 다시 시도해 주세요."),button("다시 시도","refresh",() => ask(text,selected)));
  } finally {
    clearTimeout(timer);
    pending = false;
    $("reset").disabled = false;
    size();
  }
}
$("auth").onsubmit = e => {
  e.preventDefault();
  code = $("code").value.trim();
  if (code) { $("gate").close(); ask(queued.text, queued.mode); }
};
$("form").onsubmit = e => { e.preventDefault(); ask(q.value); };
q.oninput = size;
q.onkeydown = e => {
  if (e.key === "Enter" && !e.shiftKey && !e.isComposing && e.keyCode !== 229 && !matchMedia("(pointer: coarse)").matches) {
    e.preventDefault();
    ask(q.value);
  }
};
$("more").onclick = () => { page = (page+1) % samples.length; examples(); };
$("search").onclick = () => selectMode("search");
$("ai").onclick = () => selectMode("ai");
$("reset").onclick = newSession;
$("help").onclick = () => $("guide").showModal();
document.querySelectorAll(".close").forEach(b => b.onclick = () => b.closest("dialog").close());
$("resize").onclick = () => {
  const large = document.documentElement.classList.toggle("large");
  $("resize").setAttribute("aria-pressed",large);
  $("resize").setAttribute("aria-label",large ? "글자 크기 원래대로" : "글자 크게 보기");
  $("resize").querySelector("b span").textContent = large ? "−" : "+";
  size();
};
newSession();
examples();
loadInfo();
