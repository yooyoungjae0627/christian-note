// 밀크 7년 환란 구절 테스트 — 퀴즈 전용 카드 빌드 (사용자 지시 2026-12-20)
//   「퀴즈 모드만 남기고 없애라 구간은 3번 버튼(60번)까지만」 「밀크 7년 환란 구절 테스트라고 제목」
//   「확인을 누르고 바로 넘어가게 하지 말고 다음 버튼을 눌러서 넘어가게」 「엔터 = 확인, 또 엔터 = 다음」
//   「확인을 누르면 채점에 그 구절에 대한 개념을 볼 수 있게」(concept_milk8_quiz.mjs)
//   「중요 = 굵게, 더 중요 = +밑줄, 더더 중요 = +형광펜」 「+, − 는 다른 색」 「지도가 필요하면 지도」
// node tools/cards/build_milk8_quiz.mjs <pages dir(p010.jpg…)> "밀크(첫열매들)/원본/7년환란_밀크8강/slides" cards/verse-cards-milk8.html
//   milk8_quiz_style.css·milk8_quiz_alias.js = 이전 카드(verse-cards-milk8-9-1-all.html)의 <style>·약어 사전을 그대로 떼어 둔 것
//   pages dir = 밀크 8강 교재 PDF 쪽 그림(render_pages.mjs, 배율 1.5·품질 70)
import fs from "fs";
import path from "path";
import { execFileSync } from "child_process";
import { STAGES, IMGS, CONCEPTS } from "./concept_milk8_quiz.mjs";
const [,, pagesDir, slidesDir, outHtml] = process.argv;
const here = path.dirname(new URL(import.meta.url).pathname);
const styleCss = path.join(here, "milk8_quiz_style.css"), aliasJs = path.join(here, "milk8_quiz_alias.js");
const dataJs = fs.readFileSync(path.join(here, "orig_milk8_quiz.js"), "utf8");
const DATA = new Function(dataJs + "\nreturn DATA;")();
if (DATA.length !== 60 || CONCEPTS.length !== 60) throw new Error("문항 " + DATA.length + " / 개념 " + CONCEPTS.length);

/* ---- 개념 글 표기 → HTML: {1:} {2:} {3:} {+:} {-:} ---- */
const esc = s => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const CLS = {"1":"c1", "2":"c2", "3":"c3", "+":"cp", "-":"cn"};
function rich(s) {
  let out = "", i = 0;
  const stack = [];
  while (i < s.length) {
    const ch = s[i];
    if (ch === "{" && CLS[s[i + 1]] && s[i + 2] === ":") { stack.push(s[i + 1]); out += '<span class="' + CLS[s[i + 1]] + '">'; i += 3; continue; }
    if (ch === "}" && stack.length) { stack.pop(); out += "</span>"; i++; continue; }
    if (ch === "{" || ch === "}") throw new Error("괄호 오류: " + s.slice(Math.max(0, i - 20), i + 20));
    out += esc(ch); i++;
  }
  if (stack.length) throw new Error("닫히지 않음: " + s.slice(0, 40));
  return out;
}
const usedImgs = new Set();
const CON = CONCEPTS.map((c, k) => {
  for (const st of c.st) if (!STAGES[st]) throw new Error((k + 1) + "번 단계 키 " + st);
  for (const n of c.img || []) { if (!IMGS[n]) throw new Error((k + 1) + "번 그림 " + n); usedImgs.add(n); }
  return {st: c.st, img: c.img || [], sit: rich(c.sit), mean: rich(c.mean), key: rich(c.key)};
});

/* ---- 강의 슬라이드 그림(지도·도식): 1000px · JPEG 품질 72 ---- */
const tmp = fs.mkdtempSync("/tmp/milk8q-");
const IMG = {};
for (const n of [...usedImgs].sort()) {
  const src = path.join(slidesDir, n + ".jpg"), dst = path.join(tmp, n + ".jpg");
  execFileSync("python3", ["-c", "import sys;from PIL import Image;im=Image.open(sys.argv[1]).convert('RGB');im.thumbnail((1000,1000));im.save(sys.argv[2],quality=72,optimize=False)", src, dst]);
  IMG[n] = {cap: IMGS[n], src: "data:image/jpeg;base64," + fs.readFileSync(dst).toString("base64")};
}

/* ---- 교재 쪽(밀크 8강 PDF 10~88쪽) ---- */
const P_FIRST = 10, P_LAST = 88;
const pages = [];
for (let p = P_FIRST; p <= P_LAST; p++) {
  const f = path.join(pagesDir, "p" + String(p).padStart(3, "0") + ".jpg");
  pages.push(`<div class="pv-page" id="pv${p}" data-p="${p}"><img alt="밀크 8강 교재 ${p}쪽" loading="lazy" src="data:image/jpeg;base64,${fs.readFileSync(f).toString("base64")}"><span class="pv-mark"></span></div>`);
}
for (const d of DATA) if (d.pg.p < P_FIRST || d.pg.p > P_LAST) throw new Error("교재 쪽 범위 밖: " + d.pg.p);

const style = fs.readFileSync(styleCss, "utf8").replace("</style>", `
/* ============ 밀크 7년 환란 구절 테스트 (퀴즈 전용, 2026-12-20) ============ */
.qnext{font-family:var(--sans); font-size:15px; font-weight:700; padding:0 18px; color:#fff !important; background:#1a4f8a !important; border:1px solid #1a4f8a !important; border-radius:3px; display:none}
.qnext.show{display:inline-block}
.quiz .btn-check[disabled]{opacity:.35; cursor:default}
.quiz input.ans[readonly]{background:#f4f4f4}
.keyhint{font-size:12.5px; color:#666; text-align:right; margin:8px 0 0}
.keyhint kbd{font-family:var(--mono); font-size:11px; border:1px solid #bbb; border-bottom-width:2px; border-radius:4px; padding:0 5px; background:#fafafa; color:#333}
.concept{display:none; margin:18px 0 0; border-top:2px solid #1a4f8a; padding-top:14px; text-align:left; color:#1d1d1d; font-family:var(--sans)}
.concept.show{display:block}
.cc-head{display:flex; flex-wrap:wrap; align-items:center; gap:8px; margin:0 0 10px}
.cc-title{font-size:16px; font-weight:800; color:#1a4f8a}
.cc-stage{font-size:13px; font-weight:700; color:#5a3b00; background:#FFE9A8; border:1px solid #E5C25A; border-radius:99px; padding:2px 10px}
.cc-legend{font-size:12px; color:#555; margin:0 0 10px; line-height:2}
.cc-legend span{margin-right:6px}
.tl{display:block; width:100%; height:auto; margin:2px 0 12px; background:#fbfaf6; border:1px solid #e6e2d6; border-radius:6px}
.cc-sec{margin:0 0 12px}
.cc-sec h4{margin:0 0 4px; font-size:13px; font-weight:800; color:#1a4f8a; letter-spacing:.02em}
.cc-sec p{margin:0; font-size:16px; line-height:1.9; word-break:keep-all}
.cc-key{background:#F3F7FC; border-left:4px solid #1a4f8a; padding:8px 12px; border-radius:0 4px 4px 0}
.cc-key p{font-size:16px}
.c1{font-weight:800}
.c2{font-weight:800; text-decoration:underline; text-decoration-thickness:2px; text-underline-offset:4px; text-decoration-skip-ink:none}
.c3{font-weight:800; text-decoration:underline; text-decoration-thickness:2px; text-underline-offset:4px; text-decoration-skip-ink:none; background:linear-gradient(transparent 38%, #FFE54D 38%, #FFE54D 92%, transparent 92%); padding:0 1px}
.cp{color:#0B4DA2; background:#DDEEFF; border-radius:3px; padding:0 2px}
.cn{color:#B3140B; background:#FFE1DD; border-radius:3px; padding:0 2px}
.cp::before{content:"+"; font-size:.72em; font-weight:800; color:#fff; background:#2F7FE0; border-radius:99px; padding:0 4px; margin-right:3px; vertical-align:.15em}
.cn::before{content:"−"; font-size:.72em; font-weight:800; color:#fff; background:#D2382C; border-radius:99px; padding:0 4px; margin-right:3px; vertical-align:.15em}
.c3 .cp, .c3 .cn{background:transparent}
.cc-figs{display:grid; gap:10px; margin:4px 0 12px}
.cc-figs figure{margin:0}
.cc-figs img{display:block; width:100%; height:auto; border-radius:4px; border:1px solid #ddd}
.cc-figs figcaption{font-size:12.5px; color:#555; margin:4px 0 0}
.cc-src{font-size:12px; color:#777; margin:8px 0 0}
.qch small{display:block}
.qtop-r{display:inline-flex; align-items:center; gap:10px}
.qreset{font-family:var(--sans); font-size:12.5px; font-weight:600; color:var(--dim); background:transparent; border:1px solid var(--edge-2); border-radius:99px; padding:4px 11px}
.qreset:hover{color:var(--ink); border-color:var(--faint)}
.qreset.arm{color:#fff; background:#C9271C; border-color:#C9271C}
.feedback .mark{flex:none; white-space:nowrap}
.quiz .done .stat{font-size:14px; color:#333; margin:-8px 0 18px}
</style>`);

const alias = fs.readFileSync(aliasJs, "utf8");
const h = `<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>밀크 7년 환란 구절 테스트</title>
<meta name="claude:search" content="밀크 8강 7년 환란 성경 구절 암송 퀴즈. 구절을 보고 책 이름과 장을 입력해 채점하고, 확인하면 그 구절이 7년 환란의 어느 단계에 어떤 상황인지 개념 풀이와 타임라인, 강의 지도·도식이 나온다. 엔터로 확인, 한 번 더 엔터로 다음 문제.">
${style}
</head>
<body data-quiz-only="20">
<header class="top">
  <div class="top-inner">
    <p class="brand">Firstfruits · 밀크 8 · 7년 환란</p>
    <h1>밀크 7년 환란 구절 테스트</h1>
    <p class="sub">시험 본문 = 표준킹제임스성경 · <b style="color:#B9E86B">Enter</b> 확인 → 채점과 구절 개념 · 한 번 더 <b style="color:#B9E86B">Enter</b> 다음 문제 · 틀린 문제는 구간을 한 바퀴 돈 뒤 다시 나옵니다</p>
    <div class="meter">
      <span class="bar"><i id="progressBar"></i></span>
      <span class="count"><b id="doneCount">0</b> / <span id="totalCount">${DATA.length}</span> 맞힘</span>
    </div>
  </div>
</header>

<div class="wrap">
  <section class="quiz" id="quiz">
    <div class="quiz-top">
      <span class="quiz-label">퀴즈</span>
      <span class="qtop-r"><span class="qcount"><b id="qPos">1</b> / <span id="qTotal">20</span> 문제</span>
      <button class="qreset" id="qReset" type="button" title="맞힌 기록을 모두 지우고 1구간 1번부터">↺ 전체 초기화</button></span>
    </div>
    <div class="qchunks" id="qChunks"></div>
    <div id="quizBody"></div>
  </section>
  <footer class="end">${DATA.length} VERSES · 밀크 8: 7년 환란 — 유대인 시대의 재시작</footer>
</div>

<div class="pv" id="pv" role="dialog" aria-modal="true" aria-label="밀크 8강 교재 보기">
  <div class="pv-bar">
    <span class="pv-title" id="pvTitle"></span>
    <button type="button" id="pvBack">↑ 슬라이드로</button>
    <button type="button" id="pvClose">닫기 ✕</button>
  </div>
  <div class="pv-body" id="pvBody"><div class="pv-pages"><div class="pv-book on" data-book="pv">
${pages.join("\n")}
  </div></div></div>
</div>

<script>
${dataJs}
const CON = ${JSON.stringify(CON)};
const STAGES = ${JSON.stringify(STAGES)};
const FIG = ${JSON.stringify(IMG)};
${alias}
function answerOf(item){ return item.b + " " + item.c + "장"; }
function whyText(why){
  return why === "empty" ? "답을 입력해 주세요."
    : why === "nochapter" ? "장 번호까지 함께 적어 주세요. 예: 마태복음 24"
    : "책 이름을 알아볼 수 없어요. 예: 마태복음 24 · 마24 · 단 9";
}
function esc(s){ return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;"); }
const STD = "표준킹제임스성경";
function stdText(t){
  const k = t.indexOf("〔" + STD + "〕");
  return k < 0 ? t : t.slice(k + STD.length + 2).replace(/^\\n/, "");
}
function toSec(v){ return v.split(":").reduce((a, n) => a * 60 + parseInt(n, 10), 0); }
function linkHtml(item){
  if (!item.v) return "";
  return '<a class="vlink" href="' + VIDEO + '&t=' + toSec(item.v) + 's" target="_blank" rel="noopener">▶ 밀크 8강 영상 ' + esc(item.v) + '부터</a>';
}

/* ---------- 교재 설명(교재 강조 그대로) ---------- */
function exPaint(item){
  const ex = item.ex, ranges = [];
  for (const [para, marks] of EMPH8) {
    let at = ex.indexOf(para);
    while (at !== -1) {
      for (const [lv, s, e] of marks) ranges.push({s: at + s, e: at + e, lv});
      at = ex.indexOf(para, at + para.length);
    }
  }
  ranges.sort((a, b) => a.s - b.s);
  let out = "", pos = 0;
  for (const r of ranges) {
    if (r.s < pos) continue;
    out += esc(ex.slice(pos, r.s)) + '<span class="em' + r.lv + '">' + esc(ex.slice(r.s, r.e)) + "</span>";
    pos = r.e;
  }
  return out + esc(ex.slice(pos));
}
function exHtml(item){
  if (!item.ex) return "";
  return '<details class="ex"><summary>📘 교재 설명 (강의 원문)<span class="exlegend">— 눌러서 펼치기</span></summary><div class="ex-body">' + exPaint(item) + '</div></details>';
}

/* ---------- 타임라인 그림 ---------- */
const TL_P = ["P0","P1","P2","P3","P4","P5","P6"];
const TL_PL = {P0:["성막·","솔로몬 성전"],P1:["첫째 성전","멸망 B.C.586"],P2:["페르시아","귀환"],P3:["그리스·","로마"],P4:["예수님·","둘째 성전"],P5:["둘째 성전","멸망 A.D.70"],P6:["1948·","지금"]};
function timeline(st){
  const on = k => st.includes(k) || (st.includes("ALL") && /^T[1-5]$/.test(k));
  const anyP = TL_P.some(on), anyT = ["T0","T1","T2","T3","T4","T5"].some(on);
  let s = '<svg class="tl" viewBox="0 0 440 236" role="img" aria-label="단계 타임라인: ' + esc(st.map(k => STAGES[k]).join(", ")) + '" font-family="Noto Sans KR, Malgun Gothic, sans-serif">';
  s += '<text x="14" y="19" font-size="13.5" font-weight="800" fill="' + (anyP ? "#1a4f8a" : "#9a9a9a") + '">① 역사 속 그림자 — 두 성전의 멸망과 회복</text>';
  s += '<line x1="30" y1="44" x2="410" y2="44" stroke="#c9c3b3" stroke-width="2"/>';
  TL_P.forEach((k, i) => {
    const x = 30 + i * 63.3, a = on(k);
    s += '<circle cx="' + x + '" cy="44" r="' + (a ? 9 : 5) + '" fill="' + (a ? "#F2B705" : "#cfcfcf") + '" stroke="' + (a ? "#B3140B" : "#aaa") + '" stroke-width="' + (a ? 3 : 1) + '"/>';
    TL_PL[k].forEach((t, j) => s += '<text x="' + x + '" y="' + (71 + j * 14) + '" font-size="11.5" text-anchor="middle" font-weight="' + (a ? 800 : 400) + '" fill="' + (a ? "#111" : "#8a8a8a") + '">' + t + '</text>');
  });
  s += '<text x="14" y="118" font-size="13.5" font-weight="800" fill="' + (anyT ? "#1a4f8a" : "#9a9a9a") + '">② 실체 — 7년 환란 (제3성전)</text>';
  const seg = (x, w, fill, k, label, lc) => {
    const a = on(k);
    s += '<rect x="' + x + '" y="134" width="' + w + '" height="30" rx="4" fill="' + fill + '" opacity="' + (a ? 1 : .28) + '"' + (a ? ' stroke="#B3140B" stroke-width="3"' : '') + '/>';
    s += '<text x="' + (x + w / 2) + '" y="154" font-size="12.5" text-anchor="middle" font-weight="' + (a ? 800 : 500) + '" fill="' + (a ? lc : "#777") + '">' + label + '</text>';
  };
  seg(14, 62, "#B9B1A0", "T0", "직전", "#111");
  seg(84, 150, "#E8C25A", "T2", "전반 3년 반", "#3b2a00");
  seg(250, 150, "#E08A2C", "T4", "후반 3년 반", "#2b1200");
  const tick = (x, k, l1, l2, color) => {
    const a = on(k);
    s += '<line x1="' + x + '" y1="126" x2="' + x + '" y2="172" stroke="' + (a ? "#B3140B" : color) + '" stroke-width="' + (a ? 4 : 2) + '"/>';
    if (a) s += '<circle cx="' + x + '" cy="126" r="6" fill="#F2B705" stroke="#B3140B" stroke-width="2.5"/>';
    s += '<text x="' + x + '" y="188" font-size="11.5" text-anchor="middle" font-weight="' + (a ? 800 : 500) + '" fill="' + (a ? "#111" : "#777") + '">' + l1 + '</text>';
    s += '<text x="' + x + '" y="202" font-size="11.5" text-anchor="middle" font-weight="' + (a ? 800 : 500) + '" fill="' + (a ? "#111" : "#777") + '">' + l2 + '</text>';
  };
  tick(84, "T1", "시작", "평화협정", "#8a6d1c");
  tick(242, "T3", "중간", "우상·짐승 성전에", "#C9271C");
  tick(404, "T5", "끝", "예수님 오심", "#3d7f2a");
  s += '<rect x="410" y="134" width="22" height="30" rx="4" fill="#7cc242" opacity=".55"/><text x="421" y="153" font-size="9" text-anchor="middle" fill="#1f4d0a" font-weight="700">천년</text>';
  s += '<text x="14" y="225" font-size="11" fill="#666">아이보리 = 전반(유대인 교회) · 주황 = 후반(이방인 성도) · 연두 = 천년왕국</text>';
  return s + '</svg>';
}
function conceptHtml(i){
  const c = CON[i]; if (!c) return "";
  let h = '<div class="cc-head"><span class="cc-title">📍 구절 개념</span>' + c.st.map(k => '<span class="cc-stage">' + esc(STAGES[k]) + '</span>').join("") + '</div>';
  h += '<p class="cc-legend"><span class="c1">굵게 = 중요</span><span class="c2">밑줄 = 더 중요</span><span class="c3">형광 = 가장 중요</span><span class="cp">긍정</span><span class="cn">부정</span></p>';
  h += timeline(c.st);
  h += '<div class="cc-sec"><h4>어느 단계 · 어떤 상황</h4><p>' + c.sit + '</p></div>';
  h += '<div class="cc-sec"><h4>이 구절이 말하는 것</h4><p>' + c.mean + '</p></div>';
  h += '<div class="cc-sec cc-key"><h4>기억할 것</h4><p>' + c.key + '</p></div>';
  if (c.img.length) h += '<div class="cc-figs">' + c.img.map(n => '<figure><img loading="lazy" alt="' + esc(FIG[n].cap) + '" src="' + FIG[n].src + '"><figcaption>강의 슬라이드 · ' + esc(FIG[n].cap) + '</figcaption></figure>').join("") + '</div>';
  h += '<p class="cc-src">근거: 밀크 8강 「7년 환란」 강의 원고 · 교재 · 슬라이드</p>';
  return h;
}

/* ---------- 교재 쪽 보기 ---------- */
const PDF_W = 420, PDF_H = 595;
function pdfHtml(item, i){
  return '<button class="pdfbtn" type="button" data-pdf="' + i + '">📖 밀크 8강 교재 ' + item.pg.p + '쪽 — 이 구절 슬라이드 보기</button>';
}
let pvTarget = null;
function pvScroll(){
  if (!pvTarget) return;
  const body = document.getElementById("pvBody");
  const mark = pvTarget.querySelector(".pv-mark");
  body.scrollTop += mark.getBoundingClientRect().top - body.getBoundingClientRect().top - 24;
}
function pvOpen(){ return document.getElementById("pv").classList.contains("open"); }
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
  const i = el("qInput"); if (i) i.focus({preventScroll:true});
}

/* ---------- 상태 ---------- */
const el = id => document.getElementById(id);
const solved = new Set();     /* 맞힌 문항 */
const firstTry = new Map();   /* 처음 제출 결과: true = 한 번에 맞힘 */
const QCH = 20, QNCH = 3;     /* 20문제씩 3구간 (2026-12-20 「3번 버튼(60번)까지」) */
let qChunk = 1;
let order = DATA.map((_, i) => i);
let quizPos = 0;
let graded = false;           /* 확인을 눌러 채점·개념이 보이는 상태 → 다음 Enter는 「다음」 */
function qRange(c){ const s = (c - 1) * QCH; return [s, s + QCH]; }
function QO(){ const [s, e] = qRange(qChunk); return order.filter(i => i >= s && i < e); }

function chunkButtons(){
  let s = '<span class="qch-lab">구간</span>';
  for (let c = 1; c <= QNCH; c++) s += '<button type="button" class="qch" data-c="' + c + '"><b>' + c + '</b><small></small></button>';
  el("qChunks").innerHTML = s;
}
function paintChunks(){
  el("qChunks").querySelectorAll(".qch").forEach(b => {
    const c = +b.dataset.c, [s, e] = qRange(c);
    let n = 0; for (let i = s; i < e; i++) if (solved.has(i)) n++;
    b.classList.toggle("on", c === qChunk);
    b.classList.toggle("full", n === e - s);
    b.querySelector("small").textContent = n ? n + " / " + (e - s) + " 맞힘" : (s + 1) + "–" + e;
  });
}
function updateProgress(){
  el("doneCount").textContent = solved.size;
  el("progressBar").style.width = (solved.size / DATA.length * 100) + "%";
  paintChunks();
}

const QUIZ_MARKUP = \`
  <div class="slide">
    <p class="vlink-row" id="qLink"></p>
    <p class="verse" id="qVerse"></p>
    <div class="rule"></div>
    <div class="slide-foot">
      <span class="pagenum" id="qNum">01</span>
      <div class="answer-row">
        <input class="ans" id="qInput" type="text" enterkeyhint="go" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="책 이름과 장 + Enter" aria-label="퀴즈 답 입력">
        <button class="btn-check" id="qCheck" type="button">확인</button>
        <button class="qnext" id="qNext" type="button">다음 →</button>
      </div>
    </div>
    <div class="feedback" id="qFeedback"><span class="mark"></span><span class="msg"></span></div>
    <p class="keyhint" id="qHint"><kbd>Enter</kbd> 확인</p>
    <div class="concept" id="qConcept"></div>
    <p class="pdf-row" id="qPdf" style="display:none"></p>
  </div>
  <div class="quiz-controls">
    <button id="qPrev" type="button">← 이전</button>
    <button id="qSkip" type="button">건너뛰기 →</button>
    <span class="spacer"></span>
    <button id="qPeek" type="button">정답 보기</button>
    <button id="qShuffle" type="button">순서 섞기</button>
  </div>\`;

function setFeedback(kind, mark, msg){
  const fb = el("qFeedback");
  fb.className = "feedback show " + kind;
  fb.querySelector(".mark").textContent = mark;
  fb.querySelector(".msg").innerHTML = msg;
}
function clearFeedback(){ const fb = el("qFeedback"); fb.className = "feedback"; fb.querySelector(".mark").textContent = ""; fb.querySelector(".msg").innerHTML = ""; }

/* 채점된 화면: 개념 · 교재 설명 · 교재 쪽 + 「다음」 */
function showGraded(idx){
  graded = true;
  const inp = el("qInput"); inp.readOnly = true;
  el("qCheck").disabled = true;
  el("qNext").classList.add("show");
  el("qHint").innerHTML = "<kbd>Enter</kbd> 다음 문제";
  const c = el("qConcept"); c.innerHTML = conceptHtml(idx); c.classList.add("show");
  const p = el("qPdf"); p.innerHTML = pdfHtml(DATA[idx], idx) + exHtml(DATA[idx]); p.style.display = "";
  inp.focus({preventScroll:true});
}
function renderQuiz(){
  const q = QO();
  if (q.every(i => solved.has(i))) { renderDone(); return; }
  if (!el("qVerse")) el("quizBody").innerHTML = QUIZ_MARKUP;
  if (quizPos < 0) quizPos = q.length - 1;
  if (quizPos >= q.length) quizPos = 0;
  const idx = q[quizPos], item = DATA[idx];
  graded = false;
  el("qLink").innerHTML = linkHtml(item);
  el("qVerse").innerHTML = '<span class="qtag">' + STD + '</span>\\n' + esc(stdText(item.t));
  el("qNum").textContent = String(idx + 1).padStart(2, "0");
  el("qPos").textContent = quizPos + 1;
  el("qTotal").textContent = q.length;
  const inp = el("qInput"); inp.value = ""; inp.readOnly = false;
  el("qCheck").disabled = false;
  el("qNext").classList.remove("show");
  el("qHint").innerHTML = "<kbd>Enter</kbd> 확인";
  el("qConcept").classList.remove("show"); el("qConcept").innerHTML = "";
  el("qPdf").style.display = "none"; el("qPdf").innerHTML = "";
  clearFeedback();
  if (solved.has(idx)) { setFeedback("ok", "정답", '이미 맞힌 문제 · <span class="truth">' + answerOf(item) + "</span>"); showGraded(idx); }
  updateProgress();
}
function renderAndFocus(){
  renderQuiz();
  const i = el("qInput"); if (i) { i.focus({preventScroll:true}); }
  const top = el("quiz"); if (top && top.getBoundingClientRect().top < 0) top.scrollIntoView({block:"start"});
}
function renderDone(){
  const q = QO(), total = q.length, more = qChunk < QNCH;
  const once = q.filter(i => firstTry.get(i) === true).length;
  graded = false;
  el("quizBody").innerHTML = '<div class="slide"><div class="done">' +
    '<h2>' + qChunk + '구간 ' + total + ' / ' + total + ' 정답</h2>' +
    '<p class="stat">한 번에 맞힌 문제 ' + once + ' / ' + total + '</p>' +
    '<p>' + (more ? '이 구간을 다 맞히셨습니다. 다음 구간으로 가 보세요.' : '마지막 구간까지 다 맞히셨습니다. 수고하셨습니다.') + '</p>' +
    '<div class="quiz-controls" style="justify-content:center; border:0; padding:0">' +
      (more ? '<button class="btn-peek" id="qNextChunk" type="button">' + (qChunk + 1) + '구간 풀기 →</button>' : '') +
      '<button class="btn-peek" id="qRestartChunk" type="button">이 구간 다시 풀기</button>' +
    '</div></div></div>';
  el("qPos").textContent = total; el("qTotal").textContent = total;
  updateProgress();
  const b = el("qNextChunk") || el("qRestartChunk"); if (b) b.focus({preventScroll:true});
}
function quizNext(){
  const q = QO();
  for (let step = 1; step <= q.length; step++) {
    const p = (quizPos + step) % q.length;
    if (!solved.has(q[p])) { quizPos = p; renderAndFocus(); return; }
  }
  renderDone();
}
function quizCheck(){
  const inp = el("qInput"); if (!inp || graded) return;
  const idx = QO()[quizPos], item = DATA[idx];
  const res = parseAnswer(inp.value);
  if (!res.ok) { setFeedback("hint", "확인", whyText(res.why)); return; }
  const right = res.book === item.b && res.chapter === item.c;
  if (!firstTry.has(idx)) firstTry.set(idx, right);
  if (right) {
    solved.add(idx);
    setFeedback("ok", "정답", '<span class="truth">' + answerOf(item) + "</span>");
  } else {
    setFeedback("no", "오답", '입력 ' + esc(res.book + " " + res.chapter + "장") + ' → 정답 <span class="truth">' + answerOf(item) + '</span> · 이 문제는 나중에 다시 나옵니다');
  }
  updateProgress();
  showGraded(idx);
}
function quizPeek(){
  if (!el("qInput") || graded) return;
  const idx = QO()[quizPos];
  if (!firstTry.has(idx)) firstTry.set(idx, false);
  setFeedback("hint", "정답", '<span class="truth">' + answerOf(DATA[idx]) + '</span> · 이 문제는 나중에 다시 나옵니다');
  showGraded(idx);
}
function shuffleChunk(){
  const [s, e] = qRange(qChunk);
  const part = order.filter(i => i >= s && i < e);
  for (let k = part.length - 1; k > 0; k--) { const j = Math.floor(Math.random() * (k + 1)); [part[k], part[j]] = [part[j], part[k]]; }
  let n = 0; order = order.map(i => (i >= s && i < e) ? part[n++] : i);
}
function chunkGo(c){
  qChunk = c;
  const q = QO(), first = q.findIndex(i => !solved.has(i));
  quizPos = first < 0 ? 0 : first;
  renderAndFocus();
}
/* 전체 초기화 (사용자 지시 2026-12-20 「초기화 버튼도」) — 한 번 누르면 확인 상태, 3초 안에 한 번 더 누르면 초기화 */
let resetTimer = null;
function resetAsk(b){
  if (b.classList.contains("arm")) { clearTimeout(resetTimer); b.classList.remove("arm"); b.textContent = "↺ 전체 초기화"; resetAll(); return; }
  b.classList.add("arm"); b.textContent = "한 번 더 누르면 초기화";
  resetTimer = setTimeout(() => { b.classList.remove("arm"); b.textContent = "↺ 전체 초기화"; }, 3000);
}
function resetAll(){
  solved.clear(); firstTry.clear();
  order = DATA.map((_, i) => i);
  qChunk = 1; quizPos = 0;
  el("quizBody").innerHTML = QUIZ_MARKUP;
  renderAndFocus();
}
function chunkRestart(){
  QO().forEach(i => { solved.delete(i); firstTry.delete(i); });
  quizPos = 0; renderAndFocus();
}

/* ---------- 입력: Enter = 확인 → 한 번 더 Enter = 다음 (2026-12-20) ---------- */
document.addEventListener("keydown", e => {
  if (e.key === "Escape" && pvOpen()) { closePdf(); return; }
  if (e.key !== "Enter" || e.isComposing || e.keyCode === 229 || pvOpen()) return;
  const t = e.target;
  if (t.tagName === "BUTTON" || t.tagName === "SUMMARY" || t.tagName === "A") return;   /* 버튼 위 Enter는 그 버튼이 처리 */
  if (t.id === "qInput" || graded) {
    e.preventDefault();
    if (graded) quizNext(); else quizCheck();
  }
});
document.addEventListener("click", e => {
  const t = e.target.closest ? e.target.closest("button, [data-pdf]") : null;
  if (!t) return;
  if (t.dataset.pdf !== undefined) { openPdf(+t.dataset.pdf); return; }
  if (t.classList.contains("qch")) { chunkGo(+t.dataset.c); return; }
  switch (t.id) {
    case "qCheck": quizCheck(); break;
    case "qNext": quizNext(); break;
    case "qPrev": quizPos = (quizPos - 1 + QO().length) % QO().length; renderAndFocus(); break;
    case "qSkip": quizPos = (quizPos + 1) % QO().length; renderAndFocus(); break;
    case "qPeek": quizPeek(); break;
    case "qShuffle": shuffleChunk(); quizPos = 0; renderAndFocus(); break;
    case "qNextChunk": chunkGo(qChunk + 1); break;
    case "qReset": resetAsk(t); break;
    case "qRestartChunk": chunkRestart(); break;
    case "pvClose": closePdf(); break;
    case "pvBack": pvScroll(); break;
  }
});
el("quizBody").addEventListener("input", e => {
  if (e.target.id === "qInput" && el("qFeedback").classList.contains("hint") && !graded) clearFeedback();
});

chunkButtons();
el("quizBody").innerHTML = QUIZ_MARKUP;
renderQuiz();
el("qInput").focus({preventScroll:true});
</script>
</body>
</html>
`;
fs.writeFileSync(outHtml, h);
fs.rmSync(tmp, {recursive: true, force: true});
console.log("written", outHtml, (fs.statSync(outHtml).size / 1048576).toFixed(2) + "MB", "· 그림", [...usedImgs].sort().join(","));
