// node tools/library.mjs [--write]  ·  저장소 루트에서 실행. 외부 패키지 불필요.
import fs from "node:fs";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { shelves } from "./library-paths.mjs";

process.chdir(fileURLToPath(new URL("../", import.meta.url)));
const write = process.argv.includes("--write");
const read = f => fs.readFileSync(f, "utf8").replace(/\r\n/g, "\n");
const text = (f, body) => {
  if (read(f) === body) return;
  if (!write) throw Error(f + " 목차 갱신 필요 (--write)");
  fs.writeFileSync(f, body);
};
const pdfs = dir => fs.readdirSync(dir).filter(f => f.endsWith(".pdf"));
const url = s => s.replace(/[ #()&?%]/g, c => "%" + c.charCodeAt(0).toString(16).toUpperCase());
const link = (label, dest) => `[${label}](${url(dest)})`;
const table = (head, rows) => [head, head.map(() => "---"), ...rows].map(row => "| " + row.join(" | ") + " |").join("\n");
const pad = n => String(n).padStart(2, "0");
const catalog = new Map();
let checked = 0, synced = 0;
const files = Object.fromEntries(Object.entries(shelves).map(([name, dir]) => [name, pdfs(dir)]));
const count = name => files[name].length;
const oldTestament = Object.keys(shelves).filter(k => shelves[k].startsWith("02_성경해설서/구약/"));
const unitsTotal = oldTestament.reduce((n, k) => n + count(k), 0);
const total = Object.values(files).flat().length;

// 한 권을 두 번 세지 않는다. 기존 공개 PDF만 갱신하고 새 책은 번호 폴더에만 둔다.
const tracked = execFileSync("git", ["ls-files", "-z"], {encoding:"utf8", maxBuffer: 16e6}).split("\0").filter(Boolean);
const pending = [];
for (const old of tracked.filter(f => f.endsWith(".pdf"))) {
  const [key, name] = old.split("/");
  if (!Object.hasOwn(shelves, key)) continue;
  const source = shelves[key] + "/" + name;
  if (!files[key].includes(name)) throw Error("이전 주소에 대응하는 PDF가 없습니다. " + source);
  const data = fs.readFileSync(source);
  if (data.subarray(0, 5).toString() !== "%PDF-") throw Error("PDF 확인 필요 " + source);
  if (!fs.existsSync(old) || !data.equals(fs.readFileSync(old))) pending.push({ source, old });
  checked++;
}
if (pending.length) {
  if (!write) throw Error("이전 주소 동기화 필요 (--write) " + pending.map(p => p.old).join(", "));
  for (const {old} of pending) {
    // 이전 경로를 직접 고친 경우에는 그 변경을 덮어쓰지 않는다.
    execFileSync("git", ["diff", "--quiet", "HEAD", "--", old]);
  }
}

function section(dir, content) {
  const f = dir ? dir + "/README.md" : "README.md";
  const src = read(f);
  const block = /<!-- catalog -->[\s\S]*?<!-- \/catalog -->/;
  if (!block.test(src)) throw Error("목차 구역 없음 " + f);
  catalog.set(f, src.replace(block, () => "<!-- catalog -->\n\n" + content + "\n\n<!-- /catalog -->"));
}

const milk = "밀크(첫열매들)", theme = "첫열매들 성경해석", ire = "이이레 목사 성경 해석";
const qa = "성경 Q&A", science = "과학으로 풀 수 없는 문제";
const home = (label, name) => link(label, shelves[name] + "/README.md");
const first = name => shelves[name] + "/" + files[name][0];
const otRows = base => oldTestament.map(k => [link(k, shelves[k].slice(base.length) + "/README.md"), count(k)]);
section("", [
  `**PDF ${total}권** · [밀크 1강](01_밀크/천국에_가는지_확인해_보세요_밀크1강.pdf) · ${link("성경 Q&A", first(qa))} · [구절 테스트](#구절-테스트)`,
  "## 교재 찾기",
  table(["분류", "권수", "바로가기"], [
    [home("01　밀크", milk), count(milk), "하나님 말씀의 기초원리 · 1강부터 10강까지"],
    ["[02　성경해설서](02_성경해설서/README.md)", unitsTotal, oldTestament.map(k => home(k, k)).join(" · ")],
    ["[03　주제별 성경해석](03_주제별_성경해석/README.md)", count(theme) + count(ire), home("첫열매들", theme) + " · " + home("이이레 목사", ire)],
    [home("04　성경 Q&A", qa), count(qa), "질문 " + JSON.parse(read(shelves[qa] + "/원본/qa.json")).items.length + "개와 답변 · 근거 구절"],
    ["[05　특별교재](05_특별교재/README.md)", count(science), link("과학적으로 풀 수가 없는 난제", first(science))],
    ["[06　필기노트](06_필기노트/README.md)", "—", "[운](06_필기노트/운.md)"],
  ]),
].join("\n\n"));
for (const dir of ["02_성경해설서", "02_성경해설서/구약"]) {
  section(dir, "## 구약 해설서 · " + unitsTotal + "권\n\n" + table(["성경 순서", "단원 수"], otRows(dir + "/")));
}
section("03_주제별_성경해석", table(["강의", "PDF"], [[link("첫열매들", "첫열매들/README.md"), count(theme)], [link("이이레 목사", "이이레_목사/README.md"), count(ire)]]));
for (const key of oldTestament) {
  const dir = shelves[key], src = dir + "/원본/단원";
  const listed = new Set();
  const groups = fs.readdirSync(src).filter(f => /^units(?:-.+)?\.json$/.test(f)).sort();
  const body = groups.map((file, i) => {
    const name = groups.length === 1 ? key : key.split("상·하")[0] + ["상", "하"][i];
    const units = JSON.parse(read(src + "/" + file));
    const rows = units.map(u => {
      const prefix = name + "_" + pad(u.unit) + "_";
      const pdf = files[key].find(f => f.startsWith(prefix));
      if (!pdf || listed.has(pdf)) throw Error(prefix + " 단원 및 PDF 확인 필요");
      listed.add(pdf);
      const row = [pad(u.unit), link(u.title, pdf), u.from + "–" + u.to];
      if (key === "창세기") {
        const base = "https://yooyoungjae0627.github.io/christian-note/listen/";
        row.push(link("듣기", base + "?b=genesis&u=" + u.unit) + " · " + link("영어 연습", base + "english/?u=" + u.unit));
      }
      return row;
    });
    const head = ["단원", "제목 · PDF", "본문"];
    if (key === "창세기") head.push("어학 부록");
    return "## " + name + " · " + rows.length + "권\n\n" + table(head, rows);
  });
  if (listed.size !== count(key)) throw Error("목차에 없는 PDF " + dir);
  section(dir, body.join("\n\n"));
}
for (const key of [milk, theme, ire]) {
  const dir = shelves[key];
  const items = files[key].map(file => {
    const src = dir + "/원본/" + file.slice(0, -4) + "/story.txt";
    const [, n, title] = read(src).match(/^@story\|(\d+)\|([^|]+)/m) ?? [];
    if (!title) throw Error("제목 확인 필요 " + src);
    const no = key === milk ? file.match(/_밀크([\d-]+)강\.pdf$/)[1] + "강" : n;
    return { file, n: +n, no, title: title.replaceAll("_", " "), sortKey: title.replace(/^[^가-힣A-Za-z0-9]+/, "") };
  });
  const rows = list => table([key === milk ? "강의" : "번호", "제목 · PDF"], list.map(x => [x.no, link(x.title, x.file)]));
  if (key !== theme) section(dir, rows(items.sort((a,b) => a.n - b.n)));
  else {
    const groups = [["A–Z · ㄱ–ㄷ", "라"], ["ㄹ–ㅂ", "사"], ["ㅅ–ㅇ", "자"], ["ㅈ–ㅎ", "힣"]];
    const sorted = items.sort((a,b) => a.sortKey < b.sortKey ? -1 : a.sortKey > b.sortKey ? 1 : 0);
    const body = groups.map(([label, end], i) => {
      const group = sorted.filter(x => (!i || x.sortKey >= groups[i-1][1]) && (i === groups.length-1 || x.sortKey < end));
      return "## " + label + "\n\n" + rows(group);
    });
    section(dir, body.join("\n\n"));
  }
}
for (const [file, body] of catalog) text(file, body);
for (const {source, old} of pending) {
  fs.copyFileSync(source, old);
  synced++;
}
console.log(`교재 ${total}권 · 목차 ${catalog.size}개 · 이전 PDF ${checked}개 대조 · 동기화 ${synced}개`);
