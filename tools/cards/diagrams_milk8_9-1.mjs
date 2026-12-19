// 밀크 8 + 9-1 카드: 전체 구조 도식 + 개념별 구조 도식 (사용자 지시 2026-12-19 「각 개념의 구조 도식도를 아주 이쁜 디자인으로 추가 — 전체 구조 도식도 개별 구조 도식도」)
//   - 내용은 교재 정리 문서에서만: docs/doctrine/milk08.md(핵심 명제·장별 요지·핵심 구분·도식 1~5),
//     docs/doctrine/milk09-1.md(핵심 명제·핵심 구분·도식 1~8). 새 주장을 지어 넣지 않는다.
//   - 색은 교재 「이 책을 읽는 법」 색 약속: 노랑·아이보리 = 유대인의 시대 · 주황 = 이방인의 시대 · 연두 = 천년왕국 · 파랑 = 새 하늘 새 땅 · 빨강 = 짐승·멸망.
//   - 힌트 금지: 도식 글자에 성경 책 이름·바울/13통/53권/할례자 표현을 넣지 않는다(「에스겔 성전」은 정책 §2 선례대로 「셋째 하늘 성전」). 빌드할 때 검사한다.
//   - 자리: 퀴즈 아래 · 전체 구절 목록 위. 목록의 각 카드에 「🧭 구조 도식」 버튼(퀴즈에는 넣지 않음).
// build_milk8_9-1_all.mjs가 import해서 쓰고, 이미 만든 HTML에 덧입힐 수도 있다:
//   node tools/cards/diagrams_milk8_9-1.mjs cards/verse-cards-milk8-9-1-all.html
import fs from "fs";
import { fileURLToPath } from "url";

/* ---------------- 그리기 도구 ---------------- */
const C = {
  jew: {f: "#262113", s: "#E8CF84", t: "#F7E7B0"},
  gen: {f: "#2b1a0e", s: "#F29A4A", t: "#FFD3A6"},
  mil: {f: "#16240e", s: "#A9DD5E", t: "#DDF5B8"},
  nhe: {f: "#0e1d30", s: "#6FB3FF", t: "#C9E4FF"},
  red: {f: "#2a110f", s: "#FF6B5E", t: "#FFC6C0"},
  neu: {f: "#131a25", s: "#475468", t: "#E3E9F1"},
  gold: {f: "#221c0f", s: "#D8B36B", t: "#F3DDA8"},
  pur: {f: "#1c1430", s: "#B48CFF", t: "#E0D2FF"},
  lit: {f: "#2a2608", s: "#FFE14D", t: "#FFF2A8"},
};
const X = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const FS = 1.14;   // 글씨 배율 (2026-12-19 「도식 글씨 좀 더 크게 — 가독성」)
const LH = 20.5;   // 줄 간격
const TH = 25;     // 제목 줄
const TEXTS = [];   // 힌트 검사용
const tx = (x, y, s, o = {}) => { TEXTS.push(s); return `<text x="${x}" y="${y}" text-anchor="${o.a || "middle"}" font-size="${(o.fs || 12.5) * FS}" font-weight="${o.fw || 400}" fill="${o.c || "#C9D2DE"}"${o.op ? ` opacity="${o.op}"` : ""}>${X(s)}</text>`; };
function box({x, y, w, h, k = "neu", title, lines = [], ts = 14.5, ls = 12.5, dash = false}) {
  const c = C[k];
  const H = Math.max(h || 0, 16 + (title ? TH : 0) + lines.length * LH + 6);
  let s = `<g filter="url(#sh)"><rect x="${x}" y="${y}" width="${w}" height="${H}" rx="13" fill="url(#g-${k})" stroke="${c.s}" stroke-width="1.6"${dash ? ' stroke-dasharray="6 4"' : ""}/></g>`;
  const ch = (title ? TH : 0) + lines.length * LH;
  const top = y + (H - ch) / 2;
  if (title) s += tx(x + w / 2, top + 17, title, {fs: ts, fw: 700, c: c.t});
  let yy = top + (title ? TH : 0) + 14.5;
  for (const l of lines) { s += tx(x + w / 2, yy, l, {fs: ls, c: "#D3DAE4", op: .92}); yy += LH; }
  return s;
}
const hOf = (title, lines) => 16 + (title ? TH : 0) + lines.length * LH + 6;
function arrow(x1, y1, x2, y2, k = "neu", label, o = {}) {
  const c = k === "neu" ? "#7C8799" : C[k].s;
  let s = `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="1.8"${o.dash ? ' stroke-dasharray="5 4"' : ""} marker-end="url(#ah-${k})"/>`;
  if (label) s += tx((x1 + x2) / 2 + (o.dx || 0), (y1 + y2) / 2 + (o.dy || -6), label, {fs: 11.5, c: o.lc || "#AEB8C6", fw: 500});
  return s;
}
function pill(cx, y, text, k = "neu", w) {
  const c = C[k]; const W = w || Math.max(60, text.length * 12.5 * FS + 26);
  return `<rect x="${cx - W / 2}" y="${y}" width="${W}" height="28" rx="14" fill="${c.f}" stroke="${c.s}" stroke-width="1.3"/>` + tx(cx, y + 19, text, {fs: 12, fw: 700, c: c.t});
}
function flow(x, y, w, gap, items, h) {   // 가로 화살표 흐름
  const n = items.length, bw = (w - gap * (n - 1)) / n;
  const H = Math.max(h || 0, ...items.map(it => hOf(it.title, it.lines || [])));
  let s = "";
  items.forEach((it, i) => {
    const bx = x + i * (bw + gap);
    s += box({x: bx, y, w: bw, h: H, ...it});
    if (i < n - 1) s += arrow(bx + bw + 2, y + H / 2, bx + bw + gap - 3, y + H / 2, it.ak || "neu");
  });
  return s;
}
function svg(W, H, body, label) {
  const defs = Object.entries(C).map(([k, c]) =>
    `<linearGradient id="g-${k}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c.s}" stop-opacity=".20"/><stop offset=".55" stop-color="${c.f}"/><stop offset="1" stop-color="${c.f}"/></linearGradient>` +
    `<marker id="ah-${k}" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill="${k === "neu" ? "#7C8799" : c.s}"/></marker>`).join("");
  return `<svg class="dg-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${X(label)}" xmlns="http://www.w3.org/2000/svg"><defs>${defs}<filter id="sh" x="-10%" y="-10%" width="120%" height="140%"><feDropShadow dx="0" dy="3" stdDeviation="4" flood-color="#000" flood-opacity=".45"/></filter></defs>${body}</svg>`;
}

/* ---------------- 전체 구조 도식 ---------------- */
function overview() {
  const W = 980; let s = "";
  // 시대 띠
  const ages = [
    {x: 20, w: 150, k: "jew", title: "유대인의 시대", lines: ["오순절 — 교회 시작", "제사장 + 신부 교회"]},
    {x: 176, w: 240, k: "gen", title: "이방인의 시대", lines: ["우리 시대 신부 교회", "유대인이 거부 → 이방인이 채움"]},
    {x: 422, w: 220, k: "jew", title: "7년 환란", lines: ["유대인의 시대 재시작", "평화협정으로 시작"]},
    {x: 648, w: 150, k: "mil", title: "천년왕국", lines: ["제사장들의 왕국", "셋째 하늘 성전"]},
    {x: 804, w: 156, k: "nhe", title: "새 하늘 새 땅", lines: ["신부 · 혼인 잔치", "어린양의 생명책"]},
  ];
  s += tx(20, 22, "시대의 흐름", {a: "start", fs: 13, fw: 700, c: "#D8B36B"});
  for (const a of ages) s += box({...a, y: 32, h: 84});
  // 날 표지
  const days = [
    {x: 419, k: "gen", title: "주 예수의 날", lines: ["끌어올림 · 구름 속 심판", "칭찬의 양을 정함"]},
    {x: 645, k: "jew", title: "주의 날 1", lines: ["감람산에 오심", "유대인 시대 성도 심판"]},
    {x: 801, k: "mil", title: "주의 날 2", lines: ["천년왕국 끝", "천년왕국 출생자 심판"]},
  ];
  for (const d of days) {
    s += `<line x1="${d.x}" y1="118" x2="${d.x}" y2="140" stroke="${C[d.k].s}" stroke-width="2" stroke-dasharray="3 3"/><circle cx="${d.x}" cy="118" r="5" fill="${C[d.k].s}"/>`;
    s += box({x: d.x - 76, y: 140, w: 152, k: d.k, title: d.title, lines: d.lines, ts: 13.5, ls: 12});
  }
  // 7년 환란 확대
  s += `<path d="M532 116 V232 M20 240 Q20 232 28 232 H952 Q960 232 960 240" fill="none" stroke="#E8CF84" stroke-width="1.4" stroke-dasharray="4 4" opacity=".7"/>`;
  s += pill(532, 222, "7년 환란 확대", "jew", 120);
  const tri = [
    {x: 20, w: 300, k: "jew", title: "전반 3년 반 — 유대인 교회", lines: ["평화협정 = 7년 환란 시작", "제3성전 제사 · 두 증인", "유대인 교회 · 14만 4천", "핍박: 종교 지도자 → 북쪽 세력"]},
    {x: 330, w: 300, k: "red", title: "중간 — 짐승이 성전에", lines: ["협정 파기 · 제사 중단 · 가증한 우상", "짐승이 앉아 \u201C내가 하나님이다\u201D", "두 증인 죽음 → 3일 반 후 승천", "14만 4천 들림 · 성도들 예루살렘 탈출"]},
    {x: 640, w: 320, k: "gen", title: "후반 3년 반 — 이방인의 구원", lines: ["사탄이 셋째 하늘에서 쫓겨남", "제3성전 불탐 · 짐승의 우상과 표", "성도는 숨겨짐 · 성도 돌보미", "천사가 복음 전함 · 유대인 말씀 기근"]},
  ];
  for (const t of tri) s += box({...t, y: 256, h: 128, ts: 14});
  s += arrow(321, 320, 329, 320, "red"); s += arrow(631, 320, 639, 320, "gen");
  // 환란 끝 흐름
  s += tx(20, 414, "환란 끝 → 주의 날 1", {a: "start", fs: 13, fw: 700, c: "#D8B36B"});
  s += flow(20, 424, 940, 12, [
    {k: "neu", title: "징조", lines: ["해·달·별", "하늘의 권능"]},
    {k: "jew", title: "단계적 모임", lines: ["성도들이", "예루살렘으로"]},
    {k: "red", title: "짐승 침공", lines: ["짐승의 군대가", "쳐들어옴"]},
    {k: "jew", title: "감람산에 오심", lines: ["아마겟돈", "짐승 제국 멸망"]},
    {k: "jew", title: "성도를 모음", lines: ["천사들이", "데려옴"]},
    {k: "neu", title: "민족 심판", lines: ["성도 돌보미", "심판"]},
    {k: "mil", title: "천년왕국", lines: ["제사장들의", "왕국 시작"]},
  ], 80);
  // 우리 시대 성도의 길
  s += tx(20, 536, "우리 시대 성도의 길", {a: "start", fs: 13, fw: 700, c: "#D8B36B"});
  s += flow(20, 546, 940, 12, [
    {k: "red", title: "죽음", lines: ["몸은 땅으로", "영은 하나님께로"]},
    {k: "nhe", title: "낙원에서 대기", lines: ["혼(나 자신)이", "하나님 곁에서"]},
    {k: "pur", title: "소생", lines: ["흙으로 다시 만든", "몸에 들어감"]},
    {k: "lit", title: "부활", lines: ["하늘의 몸이", "그 몸을 삼킴"]},
    {k: "gen", title: "구름 속 심판", lines: ["주 예수의 날", "칭찬의 양"]},
    {k: "nhe", title: "새 하늘 새 땅", lines: ["신부로서", "영원히"]},
  ], 80);
  // 색 약속
  const lg = [["jew", "유대인의 시대"], ["gen", "이방인의 시대"], ["mil", "천년왕국"], ["nhe", "새 하늘 새 땅"], ["red", "짐승 · 멸망"]];
  let lx = 20;
  s += tx(lx, 664, "색 약속", {a: "start", fs: 12, fw: 700, c: "#94A0B2"}); lx += 58;
  for (const [k, n] of lg) { s += `<rect x="${lx}" y="652" width="16" height="16" rx="4" fill="${C[k].f}" stroke="${C[k].s}" stroke-width="1.6"/>` + tx(lx + 22, 664, n, {a: "start", fs: 12, c: "#C9D2DE"}); lx += 30 + n.length * 12.5; }
  s += tx(20, 694, "밀크 8강 = 7년 환란 · 밀크 9-1강 = 죽음과 주 예수의 날", {a: "start", fs: 12, c: "#94A0B2"});
  return svg(W, 708, s, "전체 구조 도식");
}

/* ---------------- 개념별 도식 ---------------- */
const W = 760;
const PARTS = [
  // ---------- 밀크 9-1강 ----------
  {id: "dg-death", lec: "밀크 9-1강", title: "죽음 → 대기 → 회복 → 심판 → 부활", draw() {
    let s = flow(20, 16, 720, 14, [
      {k: "red", title: "죽음"}, {k: "nhe", title: "대기"}, {k: "pur", title: "회복"}, {k: "gold", title: "심판"}, {k: "lit", title: "부활"}], 44);
    s += box({x: 280, y: 104, w: 200, h: 92, k: "neu", title: "사람 = 영 · 혼 · 몸", lines: ["혼 = 나 자신(의식)"]});
    s += box({x: 20, y: 200, w: 220, k: "pur", title: "몸(진토) → 땅으로", lines: ["흙으로 돌아감"]});
    s += box({x: 520, y: 92, w: 220, k: "gold", title: "영 → 하나님께로", lines: ["하나님께로 이끄는 무의식의 힘", "양심의 근원 · 인생의 블랙박스"]});
    s += box({x: 520, y: 208, w: 220, k: "nhe", title: "혼 → 대기소로", lines: ["낙원 또는 음부", "심판 날까지 기다림"]});
    s += arrow(280, 172, 200, 198, "pur"); s += arrow(480, 136, 518, 126, "gold"); s += arrow(480, 176, 518, 226, "nhe");
    s += box({x: 20, y: 304, w: 720, h: 44, k: "neu", lines: ["의인(선을 행한 자) → 생명의 부활    ·    죄인(악을 행한 자) → 심판의 부활"]});
    return svg(W, 360, s, this.title);
  }},
  {id: "dg-paradise", lec: "밀크 9-1강", title: "낙원 vs. 음부 — 나누는 기준", draw() {
    let s = box({x: 20, y: 16, w: 310, h: 108, k: "nhe", title: "낙원", lines: ["하나님 곁 · 셋째 하늘", "행복하고 포근함", "지식과 지혜"]});
    s += box({x: 430, y: 16, w: 310, h: 108, k: "red", title: "음부 (하데스)", lines: ["지구 한가운데 뜨거운 곳", "고통", "육신적 생각 · 무지"]});
    s += `<line x1="380" y1="20" x2="380" y2="120" stroke="#5D6878" stroke-width="2" stroke-dasharray="2 5"/>`;
    s += pill(380, 57, "건널 수 없는 구렁", "neu", 132);
    s += box({x: 20, y: 140, w: 720, k: "gold", title: "나누는 기준 = 모세의 율법", lines: ["한 번이라도 어기면 죄인 → 음부", "예수님이 대신 벌 받으셨다는 약속을 온전히 믿으면 율법으로 죄인 아님 → 낙원"]});
    s += box({x: 20, y: 240, w: 300, k: "red", title: "음부 (하데스)", lines: ["심판 전에 기다리는 곳"]});
    s += box({x: 440, y: 240, w: 300, k: "red", title: "불연못 (게헤나)", lines: ["심판 후에 던져지는 곳"], dash: true});
    s += arrow(322, 270, 438, 270, "red", "심판");
    return svg(W, 312, s, this.title);
  }},
  {id: "dg-days", lec: "밀크 9-1강", title: "세 가지 주의 날", draw() {
    const segs = [[20, 200, "gen", "이방인의 시대"], [200, 400, "jew", "7년 환란"], [400, 600, "mil", "천년왕국"], [600, 740, "nhe", "새 하늘 새 땅"]];
    let s = "";
    for (const [a, b, k, n] of segs) s += `<rect x="${a}" y="24" width="${b - a}" height="34" rx="${a === 20 || b === 740 ? 10 : 0}" fill="url(#g-${k})" stroke="${C[k].s}" stroke-width="1.3"/>` + tx((a + b) / 2, 46, n, {fs: 12.5, fw: 700, c: C[k].t});
    const ds = [[200, "gen", "주 예수의 날", ["우리 시대 신부 교회 완성", "구름 속 · 칭찬의 양", "day + Jesus · Christ"]],
                [400, "jew", "주의 날 1", ["7년 환란 끝 · 감람산", "유대인 시대 교회 성도", "Lord만 있음"]],
                [600, "mil", "주의 날 2", ["천년왕국 끝", "천년왕국 출생자", "Lord만 있음"]]];
    for (const [x, k, t, l] of ds) {
      s += `<circle cx="${x}" cy="58" r="6" fill="${C[k].s}"/><line x1="${x}" y1="64" x2="${x}" y2="84" stroke="${C[k].s}" stroke-width="2"/>`;
      s += box({x: x - 92, y: 84, w: 184, h: 100, k, title: t, lines: l, ls: 12});
    }
    s += `<path d="M108 198 v8 h184 v-8" fill="none" stroke="${C.gen.s}" stroke-width="1.5"/>` + tx(200, 228, "우리 교회의 날", {fs: 12.5, fw: 700, c: C.gen.t});
    s += `<path d="M308 198 v8 h384 v-8" fill="none" stroke="${C.jew.s}" stroke-width="1.5"/>` + tx(500, 228, "왕국 복음 안의 주의 날", {fs: 12.5, fw: 700, c: C.jew.t});
    return svg(W, 244, s, this.title);
  }},
  {id: "dg-gospels", lec: "밀크 9-1강", title: "두 복음, 두 심판 — 거대한 사람", draw() {
    let s = box({x: 20, y: 16, w: 345, h: 128, k: "jew", title: "주의 날 1 · 2 — 개인 자격 심판", lines: ["죄를 예수님께 떠넘김", "예수님만 죽으심", "영적 능력으로 구원을 지킴", "각 사람이 개인으로 심판받음"], ts: 14});
    s += box({x: 395, y: 16, w: 345, h: 128, k: "gen", title: "주 예수의 날 — 한 사람으로 받는 심판", lines: ["주의 만찬 언약으로 정혼(Betrothed)", "예수님(머리) + 성도(몸)", "= 한 거대한 사람 · 부부", "개인으로 심판받지 않음"], ts: 14});
    s += tx(20, 176, "하나님의 눈에 보이는 거대한 사람", {a: "start", fs: 13, fw: 700, c: "#D8B36B"});
    s += flow(20, 186, 720, 12, [
      {k: "neu", title: "율법 아래", lines: ["함께 죽음"]}, {k: "red", title: "음부", lines: ["죗값을 치름"]}, {k: "gold", title: "머리가 의인", lines: ["음부에서 나옴"]},
      {k: "lit", title: "부활", lines: ["함께 살아남"]}, {k: "nhe", title: "하늘에", lines: ["함께 앉아 있음"]}], 64);
    s += box({x: 250, y: 274, w: 260, k: "gold", title: "어린양의 생명책", lines: ["조건 = 예수 그리스도의 믿음"]});
    s += box({x: 20, y: 290, w: 190, k: "nhe", title: "새 하늘 새 땅", lines: ["믿은 대로 됨"]});
    s += box({x: 550, y: 290, w: 190, k: "red", title: "불연못", lines: [""]});
    s += arrow(250, 316, 212, 316, "nhe"); s += arrow(510, 316, 548, 316, "red");
    return svg(W, 358, s, this.title);
  }},
  {id: "dg-rise", lec: "밀크 9-1강", title: "주 예수의 날: 소생과 부활", draw() {
    let s = flow(20, 16, 720, 16, [
      {k: "nhe", title: "낙원의 영혼", lines: ["하나님 곁에서", "기다리던 혼"]},
      {k: "pur", title: "소생", lines: ["흙으로 다시 만든", "저주받은 몸에 들어감"]},
      {k: "lit", title: "부활", lines: ["하늘의 몸이 내려와", "그 몸을 삼킴"]},
      {k: "gen", title: "입양", lines: ["공식적으로", "하나님의 자녀"]}], 84);
    s += box({x: 20, y: 124, w: 345, k: "pur", title: "저주받은 흙의 몸 (보라 테두리)", lines: ["썩음 · 죄짓게 함"], ts: 13.5});
    s += box({x: 395, y: 124, w: 345, k: "lit", title: "빛의 몸 · 하늘 재질 (노랑 테두리)", lines: ["썩지 않음 · 죄짓지 않음 · 시공간 초월"], ts: 13.5});
    s += arrow(367, 152, 393, 152, "lit");
    s += box({x: 20, y: 208, w: 345, k: "gen", title: "결혼", lines: ["주 예수의 날 · 구름 속"]});
    s += box({x: 395, y: 208, w: 345, k: "nhe", title: "혼인 잔치", lines: ["새 하늘 새 땅"]});
    return svg(W, 280, s, this.title);
  }},
  {id: "dg-judge", lec: "밀크 9-1강", title: "주 예수의 날: 심판의 방식과 칭찬의 양", draw() {
    let s = flow(20, 16, 720, 18, [
      {k: "gen", title: "구름 속 심판", lines: ["천국·지옥 심판 없음", "자기 입으로 고백"]},
      {k: "gold", title: "칭찬의 양", lines: ["교회 완성에 기여한 정도", "의도 · 구원 전 일도 포함"]},
      {k: "lit", title: "빛나는 몸", lines: ["칭찬받은 만큼", "영원히 밝게 빛남"]}], 84);
    s += pill(380, 122, "상황에 맞춘 평가 — 하나님은 세상처럼 평가하지 않으신다", "neu", 430);
    s += box({x: 20, y: 162, w: 345, k: "red", title: "감점 쪽 상황", lines: ["건강 · 부유", "부모의 지원 · 성공"]});
    s += box({x: 395, y: 162, w: 345, k: "nhe", title: "가점 쪽 상황", lines: ["아픈 몸 · 힘든 부모", "서러운 위치"]});
    s += box({x: 170, y: 262, w: 420, h: 46, k: "gold", lines: ["핍박의 양 = 칭찬의 양"], ls: 15});
    return svg(W, 322, s, this.title);
  }},
  {id: "dg-when", lec: "밀크 9-1강", title: "주 예수의 날: 시기 — 막는 자", draw() {
    let s = flow(20, 16, 720, 16, [
      {k: "gen", title: "막는 자", lines: ["첫열매들 그리스도", "(우리 시대 교회)"]},
      {k: "gen", title: "옮겨짐", lines: ["주 예수의 날", "끌어올림"]},
      {k: "red", title: "죄의 사람", lines: ["= 멸망의 아들 = 짐승", "그 뒤에 나타남"]},
      {k: "jew", title: "주께서 제거", lines: ["입의 영으로 소멸", "찬란한 오심 = 주의 날 1"]}], 84, );
    s += box({x: 20, y: 118, w: 720, h: 46, k: "neu", lines: ["죄의 사람이 나타나기 전에는 주의 날이 오지 않는다 — 막는 자가 옮겨질 때까지만 막는다"]});
    return svg(W, 176, s, this.title);
  }},
  // ---------- 밀크 8강 ----------
  {id: "dg-why", lec: "밀크 8강", title: "7년 환란은 왜 '환란'인가", draw() {
    let s = box({x: 20, y: 16, w: 345, h: 104, k: "red", title: "세상 = 완벽한 평화", lines: ["사탄이 이끄는 통치자들", "전에 없던 평화 · 편리 · 풍요", "전쟁이 없음"]});
    s += box({x: 395, y: 16, w: 345, h: 104, k: "jew", title: "성도 = 환란", lines: ["교회 성도들만", "무시무시한 핍박", "부자 동네에서 혼자 가난한 것"]});
    s += tx(20, 150, "구두를 닦게 하시는 아버지", {a: "start", fs: 13, fw: 700, c: "#D8B36B"});
    s += flow(20, 160, 720, 16, [
      {k: "neu", title: "구두를 닦음", lines: ["자녀가 받는", "핍박과 환란"]},
      {k: "gold", title: "상 주실 근거", lines: ["그냥 줄 수 없어서"]},
      {k: "lit", title: "용돈 = 상", lines: ["아버지가 주고 싶으신 것"]}], 70);
    return svg(W, 264, s, this.title);
  }},
  {id: "dg-temples", lec: "밀크 8강", title: "성전의 멸망과 회복 — 그림자와 실체", draw() {
    const cols = [
      {k: "neu", title: "모세 장막", lines: ["B.C.1500경", "건물이 되기 전"]},
      {k: "jew", title: "솔로몬 성전", lines: ["B.C.1000", "첫째 성전"]},
      {k: "jew", title: "스룹바벨·헤롯", lines: ["둘째 성전", "예수님이 오신 성전"]},
      {k: "red", title: "제3성전", lines: ["환란 직전", "성령 없는 껍데기"]},
      {k: "mil", title: "셋째 하늘 성전", lines: ["천년왕국", "예수님이 앉아 통치"]}];
    const bw = 136, gap = 10, x0 = 20, X0 = i => x0 + i * (bw + gap);
    let s = flow(20, 16, 720, gap, cols, 74);
    const row = (y, i, k, lines) => box({x: X0(i), y, w: bw, h: 64, k, lines, ls: 12});
    s += pill(X0(0) + bw / 2, 132, "멸망", "red", 70); s += pill(X0(0) + bw / 2, 216, "회복", "mil", 70);
    s += row(118, 1, "red", ["B.C.586 · 5월 10일", "바빌론이 불태움"]);
    s += row(118, 2, "red", ["A.D.70 · 5월 10일", "티투스 · 단계적"]);
    s += row(118, 3, "red", ["환란 후반 초", "짐승이 불태움"]);
    s += row(202, 1, "mil", ["키루스 칙령", "세 번 나눠 귀환"]);
    s += row(202, 2, "mil", ["흩어짐 → 알리야", "1948 건국"]);
    s += row(202, 3, "mil", ["단계적 모임", "→ 예수님 재림"]);
    s += `<path d="M${X0(1) + 4} 280 v8 h${bw * 2 + gap - 8} v-8" fill="none" stroke="${C.jew.s}" stroke-width="1.5"/>` + tx(X0(1) + bw + gap / 2, 312, "패턴 · 그림자", {fs: 13, fw: 700, c: C.jew.t});
    s += `<path d="M${X0(3) + 4} 280 v8 h${bw - 8} v-8" fill="none" stroke="${C.red.s}" stroke-width="1.5"/>` + tx(X0(3) + bw / 2, 312, "진짜 멸망 · 진짜 회복", {fs: 12.5, fw: 700, c: C.red.t});
    s += arrow(X0(4) + 20, 118, X0(3) + bw - 4, 140, "mil", "", {dash: true});
    s += tx(X0(4) + bw / 2, 152, "모양만 본뜬 것이", {fs: 11.5, c: "#AEB8C6"}) + tx(X0(4) + bw / 2, 170, "제3성전", {fs: 11.5, c: "#AEB8C6"});
    return svg(W, 330, s, this.title);
  }},
  {id: "dg-empires", lec: "밀크 8강", title: "두 제국과 짐승의 제국", draw() {
    let s = pill(380, 14, "중동의 큰 전쟁 → 이슬람 사원 자리에 제3성전 → 세상이 두 제국으로", "neu", 520);
    s += box({x: 20, y: 56, w: 320, h: 96, k: "jew", title: "남서제국", lines: ["예루살렘 중심 · 이스라엘 포함", "남쪽 왕 (언약의 통치자)"]});
    s += box({x: 420, y: 56, w: 320, h: 96, k: "red", title: "북동제국", lines: ["바빌론 중심 · 시날 평야", "이란 · 이라크 포함", "짐승 — 말(아첨)로 왕이 됨"]});
    s += arrow(342, 104, 418, 104, "neu", "평화협정"); s += arrow(418, 116, 342, 116, "red", "", {dash: true});
    s += flow(20, 172, 720, 16, [
      {k: "jew", title: "평화협정", lines: ["북쪽이 남쪽을 꺾은 뒤", "= 7년 환란 시작"]},
      {k: "red", title: "환란 중간", lines: ["협정 파기", "남쪽 군대가 짐승에게"]},
      {k: "red", title: "짐승의 제국", lines: ["두 제국이 한 제국", "42개월 완벽한 평화"]},
      {k: "jew", title: "아마겟돈", lines: ["짐승의 군대 침공", "짐승 제국 멸망"]}], 70);
    s += box({x: 20, y: 276, w: 720, k: "neu", title: "환란 전 세상의 그림자", lines: ["그리스 = 언어·문화 통일   ·   로마 = 지리·제도 통일(팍스 로마나)", "→ \u201C로마 제국보다 더 로마 제국다운\u201D 짐승의 제국"]});
    return svg(W, 380, s, this.title);
  }},
  {id: "dg-seven", lec: "밀크 8강", title: "7년 환란 연표 — 전반 · 중간 · 후반", draw() {
    let s = `<rect x="20" y="30" width="330" height="36" rx="10" fill="url(#g-jew)" stroke="${C.jew.s}"/>` + tx(185, 53, "전반 3년 반", {fs: 13.5, fw: 700, c: C.jew.t});
    s += `<rect x="352" y="30" width="56" height="36" rx="8" fill="url(#g-red)" stroke="${C.red.s}"/>` + tx(380, 53, "중간", {fs: 13, fw: 700, c: C.red.t});
    s += `<rect x="410" y="30" width="330" height="36" rx="10" fill="url(#g-gen)" stroke="${C.gen.s}"/>` + tx(575, 53, "후반 3년 반 (42개월)", {fs: 13.5, fw: 700, c: C.gen.t});
    s += tx(20, 20, "▶ 평화협정", {a: "start", fs: 11.5, fw: 700, c: C.jew.t}) + tx(740, 20, "징조 ▶", {a: "end", fs: 11.5, fw: 700, c: "#AEB8C6"});
    s += box({x: 20, y: 82, w: 233, h: 152, k: "jew", title: "유대인 교회의 시기", lines: ["제3성전 제사", "두 증인이 인도 (1,260일)", "14만 4천 명 선발", "오순절 재현 · 일곱 성령", "핍박: 종교 지도자 →", "북쪽 제국 세력"], ls: 12, ts: 13.5});
    s += box({x: 263, y: 82, w: 234, h: 152, k: "red", title: "사탄의 왕국 완성", lines: ["협정 파기 · 제사 중단", "가증한 우상 (1,290일)", "짐승이 성전에 앉음", "두 증인 죽음 → 승천", "14만 4천 들림", "성도들 예루살렘 탈출"], ls: 12, ts: 13.5});
    s += box({x: 507, y: 82, w: 233, h: 152, k: "gen", title: "이방인의 구원 시기", lines: ["사탄이 쫓겨남 · 성전 불탐", "짐승의 우상 · 짐승의 표", "거짓 선지자의 이적", "성도는 숨겨짐 · 돌보미", "천사가 복음 · 목 베임", "유대인 말씀 기근"], ls: 12, ts: 13.5});
    s += tx(20, 286, "환란 끝", {a: "start", fs: 13, fw: 700, c: "#D8B36B"});
    s += flow(20, 296, 720, 8, [
      {k: "neu", title: "징조", lines: ["해·달·별"]}, {k: "jew", title: "모임", lines: ["예루살렘으로"]}, {k: "red", title: "침공", lines: ["짐승의 군대"]},
      {k: "jew", title: "감람산", lines: ["예수님 오심"]}, {k: "jew", title: "성도 모음", lines: ["천사들이"]}, {k: "neu", title: "민족 심판", lines: ["돌보미 심판"]}, {k: "mil", title: "천년왕국", lines: ["시작"]}], 64);
    return svg(W, 380, s, this.title);
  }},
  {id: "dg-churches", lec: "밀크 8강", title: "두 오순절 · 두 교회 · 교회의 두 역할", draw() {
    let s = flow(20, 16, 720, 12, [
      {k: "jew", title: "첫 오순절", lines: ["교회 시작", "제사장 + 신부"]},
      {k: "neu", title: "유대인 거부", lines: ["교회를", "채우지 않음"]},
      {k: "gen", title: "이방인 교회", lines: ["우리 시대", "신부 역할만"]},
      {k: "gen", title: "끌어올림", lines: ["주 예수의 날"]},
      {k: "jew", title: "오순절 재현", lines: ["일곱 교회에", "일곱 성령"]}], 84);
    s += box({x: 20, y: 124, w: 345, h: 96, k: "mil", title: "제사장 역할", lines: ["천년왕국에서 율법을 집행", "7년 환란 교회 성도", "= 동료 제사장 · 통치자"]});
    s += box({x: 395, y: 124, w: 345, h: 96, k: "nhe", title: "신부 역할", lines: ["새 하늘 새 땅", "이방인 교회(우리)가 맡음"]});
    s += box({x: 20, y: 236, w: 720, h: 46, k: "neu", lines: ["성도 돌보미 = 성도를 돌봐 면죄받는 사람들 · 천년왕국 백성 · 자식을 낳음"]});
    return svg(W, 296, s, this.title);
  }},
];

/* ---------------- 문항 → 도식 ---------------- */
const MAP = [   // [강, 소제목에 들어 있는 말, 도식 id] — 위에서부터 먼저 맞는 것
  ["밀크 9-1강", "주 예수의 날: 시기", "dg-when"],
  ["밀크 9-1강", "심판", "dg-judge"], ["밀크 9-1강", "평가", "dg-judge"], ["밀크 9-1강", "핍박의 양", "dg-judge"],
  ["밀크 9-1강", "소생", "dg-rise"], ["밀크 9-1강", "부활", "dg-rise"],
  ["밀크 9-1강", "세 가지 주의 날", "dg-days"],
  ["밀크 9-1강", "두 복음", "dg-gospels"], ["밀크 9-1강", "[그리스도]", "dg-gospels"], ["밀크 9-1강", "모세의 율법", "dg-gospels"], ["밀크 9-1강", "믿음", "dg-gospels"],
  ["밀크 9-1강", "음부", "dg-paradise"], ["밀크 9-1강", "대기 장소", "dg-paradise"],
  ["밀크 9-1강", "", "dg-death"],
  ["밀크 8강", "환란이 필요한", "dg-why"], ["밀크 8강", "완벽한 평화", "dg-why"],
  ["밀크 8강", "두 오순절", "dg-churches"], ["밀크 8강", "유대인 교회", "dg-churches"], ["밀크 8강", "제사장", "dg-churches"],
  ["밀크 8강", "멸망", "dg-temples"], ["밀크 8강", "회복", "dg-temples"], ["밀크 8강", "예언의 실체", "dg-temples"], ["밀크 8강", "성전", "dg-temples"],
  ["밀크 8강", "환란 전 세상", "dg-empires"], ["밀크 8강", "환란 직전", "dg-empires"], ["밀크 8강", "짐승의 처소", "dg-empires"], ["밀크 8강", "한 주간의 언약", "dg-empires"], ["밀크 8강", "제국 통일", "dg-empires"],
  ["밀크 8강", "", "dg-seven"],
];
// 「단계별 회복」「예루살렘 단계적 회복」「회복 과정」은 환란 끝 흐름이므로 연표로 — 성전 회복(첫 번째 회복·최종 회복)과 구분
const PRE = [["밀크 9-1강", "두 복음, 두 심판", "dg-gospels"], ["밀크 9-1강", "죽음 → 대기 → 회복 → 심판 → 부활", "dg-death"], ["밀크 9-1강", "모세의 율법 → 죽음 → 음부 → 회복 = 부활", "dg-gospels"], ["밀크 8강", "제사장들의 왕국: 성전", "dg-temples"],
  ["밀크 8강", "예루살렘 단계적 회복", "dg-seven"], ["밀크 8강", "회복 과정", "dg-seven"], ["밀크 8강", "짐승의 왕국 멸망", "dg-seven"], ["밀크 8강", "성읍의 멸망", "dg-seven"], ["밀크 8강", "환란 후반: 보호받는", "dg-seven"]];

const DGZ_JS = `/* ---------- 도식 크게 보기 (2026-12-19 「클릭하면 각 이미지를 확대해서 좋은 화질로」) — SVG라 확대해도 선명 ---------- */
let dgzW = 0, dgzBase = 0;
function dgzSet(w){
  const inner = document.getElementById("dgzInner");
  dgzW = Math.max(320, Math.min(w, 6000));
  inner.style.width = dgzW + "px";
  document.getElementById("dgzPct").textContent = Math.round(dgzW / dgzBase * 100) + "%";
}
function dgzFit(){
  const svg = document.querySelector("#dgzInner svg"); if (!svg) return;
  const vb = svg.viewBox.baseVal, body = document.getElementById("dgzBody");
  const byW = body.clientWidth - 8, byH = (body.clientHeight - 40) * vb.width / vb.height + 36;
  dgzBase = Math.min(byW, byH);
  dgzSet(byW < 700 ? Math.max(dgzBase, 900) : dgzBase);   /* 폰은 글씨가 읽히는 크기로 열고 옆으로 밀어 보기 */
}
function dgzOpen(svg, title){
  const inner = document.getElementById("dgzInner");
  inner.innerHTML = ""; inner.appendChild(svg.cloneNode(true));
  document.getElementById("dgzTitle").textContent = title || "";
  document.getElementById("dgz").classList.add("open");
  document.body.classList.add("dgz-lock");
  dgzFit(); document.getElementById("dgzBody").scrollTo(0, 0);
}
function dgzClose(){ document.getElementById("dgz").classList.remove("open"); document.body.classList.remove("dgz-lock"); }
document.addEventListener("click", e => {
  const t = e.target;
  if (t.closest && t.closest("#dgz")) {
    if (t.id === "dgzClose") dgzClose();
    else if (t.id === "dgzIn") dgzSet(dgzW * 1.25);
    else if (t.id === "dgzOut") dgzSet(dgzW / 1.25);
    else if (t.id === "dgzFit") dgzFit();
    return;
  }
  const svg = t.closest && t.closest(".dg-svg");
  if (svg && !t.closest("#dgz")) {
    const fig = svg.closest(".dg-fig"), all = svg.closest("[data-dgz-title]");
    dgzOpen(svg, fig ? fig.querySelector("figcaption b").textContent : all ? all.dataset.dgzTitle : "");
  }
});
document.addEventListener("keydown", e => {
  if (!document.getElementById("dgz").classList.contains("open")) return;
  if (e.key === "Escape") dgzClose();
  else if (e.key === "+" || e.key === "=") dgzSet(dgzW * 1.25);
  else if (e.key === "-") dgzSet(dgzW / 1.25);
});
(function(){  /* 마우스로 끌어 이동 */
  let sx, sy, sl, st, on = false;
  const b = () => document.getElementById("dgzBody");
  document.addEventListener("mousedown", e => { if (!e.target.closest || !e.target.closest("#dgzBody") || e.button) return; on = true; sx = e.clientX; sy = e.clientY; sl = b().scrollLeft; st = b().scrollTop; b().classList.add("drag"); e.preventDefault(); });
  document.addEventListener("mousemove", e => { if (!on) return; b().scrollLeft = sl - (e.clientX - sx); b().scrollTop = st - (e.clientY - sy); });
  document.addEventListener("mouseup", () => { if (on) { on = false; b().classList.remove("drag"); } });
})();
window.addEventListener("resize", () => { if (document.getElementById("dgz").classList.contains("open")) dgzFit(); });
`;

export function applyDiagrams(h) {
  const rep = (a, b) => { if (!h.includes(a)) throw new Error("못 찾음: " + a.slice(0, 80)); h = h.split(a).join(b); };
  TEXTS.length = 0;
  const all = overview();
  const figs = PARTS.map((p, i) => `<figure class="dg-fig" id="${p.id}"><figcaption><span class="dg-no">${i + 1}</span><b>${X(p.title)}</b><span class="dg-zoomhint">🔍 누르면 크게</span><span class="dg-lec">${p.lec}</span></figcaption>${p.draw()}</figure>`);
  // 힌트 검사: 책 이름·금지 표현
  const aliasSrc = h.slice(h.indexOf("const ALIAS = {"), h.indexOf("};", h.indexOf("const ALIAS = {")) + 2);
  const ALIAS = new Function(aliasSrc + "; return ALIAS;")();
  const allText = TEXTS.join("\n") + PARTS.map(p => p.title).join("\n");
  const hits = Object.keys(ALIAS).filter(b => allText.includes(b)).concat((allText.match(/바울|13통|53권|할례자/g) || []));
  if (hits.length) throw new Error("도식 힌트 금지어: " + hits.join(", "));

  rep("</style>", `
/* ============ 구조 도식 (2026-12-19) ============ */
.dg{margin:34px 0 10px; width:min(1180px, calc(100vw - 28px)); margin-left:50%; transform:translateX(-50%)}
.dg-head{display:flex; align-items:baseline; justify-content:space-between; gap:12px; flex-wrap:wrap; margin:0 0 14px}
.dg-head h2{font-size:19px; margin:0; font-weight:800; color:var(--ink); letter-spacing:-.01em}
.dg-head h2 i{font-style:normal; color:var(--gold)}
.dg-head span{font-size:12.5px; color:var(--faint)}
.dg details{border:1px solid var(--edge-2); border-radius:18px; background:radial-gradient(120% 80% at 0% 0%, rgba(216,179,107,.07), transparent 55%), linear-gradient(180deg, #0D131C, #0A0E15); padding:6px 16px 16px; margin:0 0 16px; box-shadow:0 18px 50px -30px #000}
.dg summary{cursor:pointer; list-style:none; padding:12px 2px; font-size:15.5px; font-weight:800; color:var(--gold); display:flex; align-items:center; gap:8px}
.dg summary::-webkit-details-marker{display:none}
.dg summary::after{content:"▾"; margin-left:auto; color:var(--faint); transition:transform .2s}
.dg details:not([open]) summary::after{transform:rotate(-90deg)}
.dg summary small{font-size:12px; font-weight:400; color:var(--faint)}
.dg-svg{display:block; width:100%; height:auto; font-family:var(--sans)}
.dg-all-scroll{overflow-x:auto; -webkit-overflow-scrolling:touch; border-radius:12px}
.dg-all-scroll .dg-svg{min-width:760px}
.dg-fig .dg-svg{cursor:zoom-in}
@media (max-width:640px){ .dg-fig{overflow-x:auto} .dg-fig .dg-svg{min-width:600px} }
.dg-zoomhint{font-size:11.5px; color:var(--faint); margin-left:8px; font-weight:400}
/* 확대 보기 */
.dgz{position:fixed; inset:0; z-index:70; display:none; flex-direction:column; background:#06080C}
.dgz.open{display:flex}
.dgz-bar{display:flex; align-items:center; gap:8px; padding:10px 14px; border-bottom:1px solid var(--edge)}
.dgz-title{flex:1; min-width:0; font-size:15px; font-weight:700; color:var(--gold); overflow:hidden; text-overflow:ellipsis; white-space:nowrap}
.dgz-bar button{font-family:var(--sans); padding:7px 12px; font-size:14px; font-weight:700; color:var(--ink); border:1px solid var(--edge-2); background:#111823; border-radius:10px; cursor:pointer}
.dgz-bar button:hover{border-color:var(--gold)}
.dgz-pct{font:500 12.5px var(--mono); color:var(--dim); min-width:44px; text-align:center}
.dgz-body{flex:1; overflow:auto; -webkit-overflow-scrolling:touch; touch-action:pan-x pan-y pinch-zoom; cursor:grab}
.dgz-body.drag{cursor:grabbing}
.dgz-inner{margin:0 auto; padding:18px}
.dgz-inner .dg-svg{width:100%; height:auto; cursor:inherit}
body.dgz-lock{overflow:hidden}
.dg-nav{display:flex; flex-wrap:wrap; gap:6px; margin:0 0 14px}
.dg-nav a{font-size:12px; color:var(--dim); text-decoration:none; border:1px solid var(--edge-2); border-radius:99px; padding:4px 11px; background:rgba(255,255,255,.02)}
.dg-nav a:hover{color:var(--ink); border-color:var(--gold-dim)}
.dg-nav a b{color:var(--gold); font-family:var(--mono); font-weight:500; margin-right:4px}
.dg-grid{display:grid; grid-template-columns:1fr; gap:16px}
.dg-fig{margin:0; border:1px solid var(--edge); border-radius:14px; background:#0B1018; padding:12px 12px 10px; scroll-margin-top:90px; transition:box-shadow .3s, border-color .3s}
.dg-fig figcaption{display:flex; align-items:center; gap:8px; margin:0 2px 10px; font-size:14.5px; color:var(--ink)}
.dg-fig figcaption b{font-weight:700}
.dg-no{display:inline-grid; place-items:center; width:22px; height:22px; border-radius:50%; background:var(--gold); color:#14100A; font:700 12px var(--mono)}
.dg-lec{margin-left:auto; font-size:11.5px; color:var(--faint); border:1px solid var(--edge-2); border-radius:99px; padding:2px 9px}
.dg-fig.flash{border-color:var(--gold); box-shadow:0 0 0 3px rgba(216,179,107,.35), 0 0 40px rgba(216,179,107,.25)}
.dg-row{margin:10px 0 0; line-height:1}
.dgbtn{font-family:var(--sans); font-size:12.5px; font-weight:500; color:var(--gold); border:1px solid rgba(216,179,107,.45); border-radius:99px; padding:5px 12px; background:rgba(216,179,107,.07); cursor:pointer}
.dgbtn:hover{background:rgba(216,179,107,.16)}
.dg-back{position:fixed; right:16px; bottom:84px; z-index:40; display:none; font-family:var(--sans); font-size:13px; font-weight:700; color:#14100A; background:var(--gold); border:0; border-radius:99px; padding:10px 16px; box-shadow:0 10px 30px -10px #000; cursor:pointer}
.dg-back.on{display:block}
</style>`);

  const section = `<section class="dg" id="diagrams">
    <div class="dg-head"><h2>🧭 구조 <i>도식</i></h2><span>밀크 8강 · 9-1강 교재 정리 기준 · 구절 카드의 「🧭 구조 도식」 버튼으로 바로 옵니다</span></div>
    <details open class="dg-all"><summary>전체 구조 도식 <small>🔍 누르면 크게 보기 — 시대의 흐름 · 세 가지 주의 날 · 7년 환란 · 우리 시대 성도의 길</small></summary>
      <div class="dg-all-scroll" data-dgz-title="전체 구조 도식">${all}</div>
    </details>
    <details open class="dg-parts"><summary>개별 구조 도식 <small>— 개념 ${PARTS.length}개</small></summary>
      <nav class="dg-nav">${PARTS.map((p, i) => `<a href="#${p.id}"><b>${i + 1}</b>${X(p.title)}</a>`).join("")}</nav>
      <div class="dg-grid">
${figs.join("\n")}
      </div>
    </details>
  </section>
  <button type="button" class="dg-back" id="dgBack">↩ 보던 구절로</button>
  <div class="dgz" id="dgz" role="dialog" aria-modal="true" aria-label="도식 크게 보기"><div class="dgz-bar"><span class="dgz-title" id="dgzTitle"></span><button type="button" id="dgzOut" aria-label="작게">－</button><span class="dgz-pct" id="dgzPct"></span><button type="button" id="dgzIn" aria-label="크게">＋</button><button type="button" id="dgzFit">화면 맞춤</button><button type="button" id="dgzClose">닫기 ✕</button></div><div class="dgz-body" id="dgzBody"><div class="dgz-inner" id="dgzInner"></div></div></div>

  <div class="list-head">`;
  rep(`\n  <div class="list-head">`, "\n  " + section);

  rep("function exHtml(item){", `const DG_TITLE = ${JSON.stringify(Object.fromEntries(PARTS.map(p => [p.id, p.title])))};
const DG_MAP = ${JSON.stringify(PRE.concat(MAP))};
function dgOf(item){
  const c = item.cat || "";
  for (const [lec, w, id] of DG_MAP) if (item.lec === lec && c.includes(w)) return id;
  return "";
}
function dgHtml(item, idx){
  const id = dgOf(item); if (!id) return "";
  return '<p class="dg-row"><button class="dgbtn" type="button" data-dg="' + id + '" data-from="' + idx + '">🧭 구조 도식 — ' + esc(DG_TITLE[id]) + '</button></p>';
}
let dgFrom = null;
document.addEventListener("click", e => {
  const b = e.target.closest && e.target.closest("[data-dg]");
  if (b) {
    dgFrom = window.scrollY;
    const f = document.getElementById(b.dataset.dg);
    f.closest("details").open = true;
    f.scrollIntoView({block:"start"});
    f.classList.add("flash"); setTimeout(() => f.classList.remove("flash"), 1800);
    document.getElementById("dgBack").classList.add("on");
    return;
  }
  if (e.target.id === "dgBack") {
    if (dgFrom !== null) window.scrollTo(0, dgFrom);
    dgFrom = null; e.target.classList.remove("on");
  }
});
function exHtml(item){`);
  rep("/* ---------- 공용 상태 ---------- */", DGZ_JS + "\n/* ---------- 공용 상태 ---------- */");
  rep(`(item.pg ? '<p class="pdf-row">' + pdfHtml(item, idx) + '</p>' : '') +`,
      `(item.pg ? '<p class="pdf-row">' + pdfHtml(item, idx) + '</p>' : '') +\n        dgHtml(item, idx) +`);
  return h;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const f = process.argv[2];
  const h = fs.readFileSync(f, "utf8");
  if (h.includes('id="diagrams"')) throw new Error("이미 적용됨: " + f);
  fs.writeFileSync(f, applyDiagrams(h));
  console.log("구조 도식 적용:", f, "개별", PARTS.length);
}
