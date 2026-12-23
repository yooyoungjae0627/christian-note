import fs from "fs";
const [,, html, paste] = process.argv;
const h = fs.readFileSync(html, "utf8").replace(/\r\n/g, "\n");
let fail = 0; const bad = m => { fail++; console.log("FAIL", m); };
const dataSrc = h.slice(h.indexOf("const DATA = ["), h.indexOf("\n];\n", h.indexOf("const DATA = [")) + 3);
const DATA = new Function(dataSrc + "; return DATA;")();
const aliasSrc = h.slice(h.indexOf("const ALIAS = {"), h.indexOf("};", h.indexOf("const ALIAS = {")) + 2);
const ALIAS = new Function(aliasSrc + "; return ALIAS;")();
// 원문 대조
const blocks = fs.readFileSync(paste, "utf8").replace(/\r/g, "").trim().split(/\n\n+/);
if (blocks.length !== DATA.length) bad(`개수 ${blocks.length} vs ${DATA.length}`);
blocks.forEach((b, i) => {
  const [head, ...rest] = b.split("\n"); const body = rest.join("\n");
  const it = DATA[i];
  if (it.t !== body) bad(`${i+1} 본문 불일치`);
  const m = head.match(/^\d+\.\s*(\S+)\s+(\d+):/);
  if (!m || m[1] !== it.b || +m[2] !== it.c) bad(`${i+1} 책/장 불일치 ${head} vs ${it.b} ${it.c}`);
  if (!ALIAS[it.b]) bad(`${i+1} 약어 사전에 없음 ${it.b}`);
});
// 형광펜
const books = Object.keys(ALIAS).concat(Object.values(ALIAS).flat().filter(a => a.length >= 2));
DATA.forEach((it, i) => {
  const rs = [];
  if (!it.hl.some(x => x[0] === "n")) bad(`${i+1} 연두 없음`);
  for (const [k, s] of it.hl) {
    const at = it.t.indexOf(s);
    if (at < 0) { bad(`${i+1} hl 없음: ${s}`); continue; }
    const r = {s: at, e: at + s.length};
    if (rs.some(o => r.s < o.e && r.e > o.s)) bad(`${i+1} hl 겹침: ${s}`);
    rs.push(r);
  }
  const forb = /바울|13통|53권|할례자|\d/;
  if (!it.cat) bad(`${i+1} 소제목 없음`);
  const catChk = it.cat.split("창세 전").join("").split("남 유다").join("");  // 「남 유다의 멸망」(밀크 8강 슬라이드 제목) — 남 유다=나라 이름, 유다서 아님 (19·20회차)  // 「창세 전 그리스도」(밀크 10강 슬라이드 제목) — '창세 전'=창조 이전, 책 이름 아님 (25회차)
  const catNum = it.cat.replace(/주의 날 [12]/g, "주의 날");  // 「주의 날 1·2」 구분 번호는 허용(정책 §2, 2026-11-15)
  if (forb.test(catNum) || books.some(b => catChk.includes(b) && b.length >= 2 && !["아가","에스","전도","나훔","미가","요한","사도","로마"].includes(b) || catChk.includes(it.b))) bad(`${i+1} 소제목 힌트: ${it.cat}`);
  for (const u of it.u || []) if (/바울|13통|53권|할례자/.test(u) || Object.keys(ALIAS).some(b => u.includes(b))) bad(`${i+1} u 힌트: ${u}`);
  if (!it.pg || !h.includes(`id="${it.pd || "pv"}${it.pg.p}"`)) bad(`${i+1} 교재 쪽 없음`);
});
// 퀴즈 전용 카드(밀크 7년 환란 구절 테스트, 2026-12-20)는 <body data-quiz-only="구간 문항 수"> — 전체 수(totalCount)와 구간 수(qTotal)만 본다
const quizOnly = /data-quiz-only="(\d+)"/.exec(h);
// 구간별 파이널은 퀴즈와 목록에 첫 구간 문항 수를, 상단과 하단에 전체 문항 수를 표시한다.
const cut = /const QCUT = \[0, (\d+), DATA\.length\]/.exec(h);
const COUNT_IDS = quizOnly ? [["totalCount", DATA.length], ["qTotal", +quizOnly[1]]]
  : ["total","totalCount","qTotal","footTotal"].map(id => [id, cut && (id === "qTotal" || id === "total") ? +cut[1] : DATA.length]);
if (cut && !quizOnly) {
  if (+cut[1] !== DATA.findIndex(it => it.lec !== DATA[0].lec)) bad("퀴즈 구간 경계");
  if (!h.includes('id="deck"')) bad("구절 목록 없음");
  if (!h.includes(`1구간 · 1–${cut[1]}번`) || !h.includes(`2구간 · ${+cut[1]+1}–${DATA.length}번`)) bad("목록 구간 범위");
  const refs = JSON.parse(h.match(/^const VERSE_NUMBERS = (.+);$/m)?.[1] ?? "[]");
  if (refs.length !== blocks.length) bad("목록 절 번호 개수");
  blocks.forEach((block, i) => {
    const head = block.split("\n")[0].replace(/ \([^)]+\)$/, "");
    if (head !== `${i+1}. ${DATA[i].b} ${DATA[i].c}:${refs[i]}`) bad(`${i+1} 목록 정답 불일치`);
  });
}
for (const [id, want] of COUNT_IDS) {
  const m = h.match(new RegExp('id="' + id + '">([0-9]+)<'));
  if (!m || +m[1] !== want) bad(`${id} 표기 ${m && m[1]}`);
}
console.log("문항", DATA.length, "형광펜", DATA.reduce((a, x) => a + x.hl.length, 0), "교재쪽", [...new Set(DATA.map(x => x.pg.p))].join(","));
console.log(fail ? `FAIL ${fail}` : "PASS"); process.exit(fail ? 1 : 0);
