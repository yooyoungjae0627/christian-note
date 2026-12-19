// 쇼츠 data/*.json → memory-bank/첫열매들_강의스크립트/5_쇼츠/*.md + 표(table.md)
import fs from "node:fs"; import path from "node:path";
const ROOT = process.argv[2]; const OUTDIR = path.join(ROOT, "5_쇼츠"); fs.mkdirSync(OUTDIR, { recursive: true });
const list = JSON.parse(fs.readFileSync("list.json", "utf8"));
const items = list.map((v) => JSON.parse(fs.readFileSync(fs.existsSync(`data/${v.id}.json`) ? `data/${v.id}.json` : `meta/${v.id}.json`, "utf8")));
items.sort((a, b) => (a.pub || "").localeCompare(b.pub || "")); // 오래된 것부터 1번 — 새 쇼츠는 뒤에 붙는다
const fmt = (s) => { s = Math.floor(s); const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), x = String(s % 60).padStart(2, "0"); return h ? `${h}:${String(m).padStart(2, "0")}:${x}` : `${m}:${x}`; };
const clean = (t) => t.replace(/#\S+/g, "").replace(/\s+/g, " ").trim();
const slug = (t) => clean(t).replace(/[^\p{L}\p{N}]+/gu, "_").replace(/^_+|_+$/g, "").slice(0, 40).replace(/_+$/, "");
// 기존 본 강의 스크립트(1~4 폴더)로 쇼츠가 어느 강의에서 잘렸는지 기계 대조
const full = [];
for (const d of ["1_일반예배", "2_용어의정의", "3_인물시리즈", "4_오해바로잡기"]) for (const f of fs.readdirSync(path.join(ROOT, d))) {
  const md = fs.readFileSync(path.join(ROOT, d, f), "utf8"); const title = (md.match(/^# (.+)$/m) || [])[1] || f;
  const lines = [...md.matchAll(/^- \[([\d:]+)\]\((https:\/\/youtu\.be\/[^)]+)\) (.+)$/gm)].map((m) => ({ t: m[1], url: m[2], g: grams(m[3]), n: m[3].replace(/[^\p{L}\p{N}]/gu, "").length }));
  full.push({ rel: `../${d}/${f}`, title, lines });
}
function grams(s) { s = s.replace(/[^\p{L}\p{N}]/gu, ""); const g = new Set(); for (let i = 0; i + 4 <= s.length; i++) g.add(s.slice(i, i + 4)); return g; }
function source(textLines) {
  const G = grams(textLines.join("")); const L = textLines.join("").replace(/[^\p{L}\p{N}]/gu, "").length; if (G.size < 30) return null; let best = null;
  for (const f of full) { // 창 10줄로 훑음
    for (let i = 0; i < f.lines.length; i++) { let hit = 0; const seen = new Set();
      let chars = 0; for (let k = i; k < f.lines.length && chars < L * 1.3; k++) { chars += f.lines[k].n; for (const x of f.lines[k].g) if (G.has(x) && !seen.has(x)) { seen.add(x); hit++; } }
      const sc = hit / G.size; if (!best || sc > best.sc) best = { sc, f, l: f.lines[i] }; }
  }
  return best && best.sc >= 0.5 ? best : null;
}
const rows = []; let n = 0, withScript = 0, totalLines = 0;
for (const it of items) {
  n++; const num = String(n).padStart(3, "0"); const title = clean(it.title); const file = `${num}_${slug(it.title)}.md`;
  const lines = [];
  for (const e of it.events || []) { if (!e.segs || e.aAppend) continue; const text = e.segs.map((s) => s.utf8).join("").replace(/\s+/g, " ").trim(); if (!text) continue; const s = Math.floor(e.tStartMs / 1000); lines.push({ s, text }); }
  const date = it.pub ? it.pub.slice(0, 10) : "?";
  const trackName = it.pending ? "받는 중 (YouTube 자막 요청 차단으로 아직 못 받음 — 2026-11-27·2026-12-20)" : it.track ? (it.track.kind === "asr" ? "한국어 (자동 생성됨)" : "한국어 (업로드 자막)") : "자막 없음";
  const src = lines.length ? source(lines.map((l) => l.text)) : null;
  if (lines.length) { withScript++; totalLines += lines.length; }
  const md = [`# 쇼츠 ${num}. ${title}`, "", "| 항목 | 내용 |", "|---|---|",
    `| 채널 | [첫열매들 쇼츠](https://www.youtube.com/@firstfruitskr/shorts) |`, `| 날짜 | ${date} (YouTube 게시일) |`, `| 강사 | 박진영 (첫열매들 교회) |`,
    `| 영상 | [https://youtube.com/shorts/${it.id}](https://youtube.com/shorts/${it.id}) · 길이 ${it.length ? fmt(it.length) : "?"} |`, `| 원 제목 | ${it.title.replace(/\|/g, "\|")} |`,
    `| 자막 트랙 | ${trackName} |`, `| 스크립트 | ${lines.length ? `${lines.length}줄 · 마지막 ${fmt(lines.at(-1).s)}` : "없음"} |`,
    `| 본 강의(기계 대조) | ${src ? `[${src.f.title.replace(/^#?\s*/, "")}](${src.f.rel}) [${src.l.t}](${src.l.url}) 부근 · 일치 ${Math.round(src.sc * 100)}%` : "찾지 못함 (메모리 뱅크에 없는 강의이거나 쇼츠 전용 영상)"} |`, "",
    `> YouTube가 내보내는 자막 글자를 그대로 옮긴(2026-11-27 수집, 받지 못했던 편은 2026-12-20에 채움) 원문입니다(대부분 자동 생성 — 오인식을 고치지 않았습니다).`,
    `> 각 줄의 시각을 누르면 그 구간부터 영상이 재생됩니다. 성경 해석·교재 집필에 쓸 때는 [성경 해석 지침](../../../docs/policy/성경해석_지침.md)을 따르고, 가능하면 「본 강의」 원본의 같은 대목을 함께 확인합니다.`, "",
    "## 영상 설명", "", ...(it.desc ? it.desc.split("\n").map((l) => `> ${l}`) : ["> (없음)"]), "", "## 스크립트", "",
    ...(lines.length ? lines.map((l) => `- [${fmt(l.s)}](https://youtu.be/${it.id}?t=${l.s}) ${l.text}`) : [it.pending ? "(아직 받지 못함 — 다음 수집 때 채운다)" : "(자막 없음)"]), ""];
  fs.writeFileSync(path.join(OUTDIR, file), md.join("\n"));
  rows.push(`| ${n} | [${title.replace(/\|/g, "\|")}](5_쇼츠/${file}) | ${date} | ${it.length ? fmt(it.length) : "?"} | ${lines.length || (it.pending ? "받는 중" : "자막 없음")} | ${src ? `[${src.f.title.replace(/^\d+\.\s*/, "")}](${src.f.rel.slice(3)})` : ""} | [▶](https://youtube.com/shorts/${it.id}) |`);
}
fs.writeFileSync("table.md", ["| # | 쇼츠 | 날짜 | 길이 | 줄 | 본 강의(기계 대조) | 영상 |", "|---:|---|---|---:|---:|---|:-:|", ...rows].join("\n") + "\n");
console.log(`쇼츠 ${n}편, 스크립트 ${withScript}편, ${totalLines}줄, 대기 ${items.filter((i) => i.pending).length}편, 본 강의 연결 ${rows.filter((r) => /\]\(\d_/.test(r.split("|")[6])).length}편`);
