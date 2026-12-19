// 밀크 8 + 9-1 카드: 교재 설명(ex)을 크게, 교재의 3단계 강조를 살려 굵게·색·밑줄로 (사용자 지시 2026-12-19
// 「교재 설명도 좀 크게 중요한 부분 밑줄 거가면서 그리고 폰트색 굵게」)
//   - 중요한 부분 = 교재 원고 story.txt의 강조 표기 그대로. make_data가 ex를 만들 때 벗겨 낸 {1:…}{2:…}{3:…}를 되살린다.
//     {1:} 중요 → 굵게 + 금색 / {2:} 더 중요 → + 밑줄 / {3:} 핵심 명제 → 굵게 + 주황빨강 + 굵은 빨간 밑줄 (교재 3단계와 같은 순서)
//   - 같은 문단 안에서만 표시한다: 강조가 있는 문단(벗긴 글자)이 ex 안에 그대로 들어 있을 때 그 문단 자리에만 칠한다.
//   - 글자는 바꾸지 않는다(ex 문자열 그대로, 감싸기만).
// build_milk8_9-1_all.mjs가 import해서 쓰고, 이미 만든 HTML에 덧입힐 수도 있다:
//   node tools/cards/ex_emphasis_milk8_9-1.mjs cards/verse-cards-milk8-9-1-all.html
import fs from "fs";
import { fileURLToPath } from "url";

export const STORIES = {
  "밀크 8강": "밀크(첫열매들)/원본/7년환란_밀크8강/story.txt",
  "밀크 9-1강": "밀크(첫열매들)/원본/주의_날의_종류_밀크9-1강/story.txt",
};

// 문단마다 [벗긴 글자, [[단계, 시작, 끝], …]]
export function emphasisOf(storyPath) {
  const out = [];
  for (const line of fs.readFileSync(storyPath, "utf8").split(/\r?\n/)) {
    if (!line.startsWith("@p|")) continue;
    const raw = line.slice(line.indexOf("|", 3) + 1);
    if (!/\{[123]:/.test(raw)) continue;
    let plain = "", marks = [], re = /\{([123]):([^{}]*)\}/g, pos = 0, m;
    while ((m = re.exec(raw))) {
      plain += raw.slice(pos, m.index);
      marks.push([+m[1], plain.length, plain.length + m[2].length]);
      plain += m[2];
      pos = re.lastIndex;
    }
    plain += raw.slice(pos);
    out.push([plain, marks]);
  }
  return out;
}

export function applyExEmphasis(h, root = ".") {
  const rep = (a, b) => { if (!h.includes(a)) throw new Error("못 찾음: " + a.slice(0, 80)); h = h.split(a).join(b); };
  const EMPH = {};
  for (const [lec, f] of Object.entries(STORIES)) EMPH[lec] = emphasisOf(root + "/" + f);

  rep("</style>", `
/* ============ 교재 설명 크게 + 교재 강조 (2026-12-19) ============ */
.ex summary{font-size:14.5px; font-weight:700}
.ex-body{font-size:16.5px !important; line-height:1.95 !important; color:#d9dee7 !important}
.em1{font-weight:700; color:#F2C66D}
.em2{font-weight:700; color:#F2C66D; text-decoration:underline; text-decoration-thickness:2px; text-underline-offset:4px}
.em3{font-weight:800; color:#FF8A65; text-decoration:underline; text-decoration-color:#FF5A4E; text-decoration-thickness:3px; text-underline-offset:4px}
.quiz .ex-body{color:#222 !important}
.quiz .em1, .quiz .em2{color:#8a5a00}
.quiz .em3{color:#c0261b; text-decoration-color:#e0392c}
.exlegend{font-size:12px; font-weight:400; color:var(--dim); margin-left:6px}
</style>`);

  rep("function exHtml(item){", `const EMPH = ${JSON.stringify(EMPH)};
function exPaint(item){
  const ex = item.ex, ranges = [];
  for (const [para, marks] of (EMPH[item.lec] || [])) {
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
function exHtml(item){`);
  rep(`<div class="ex-body">' + esc(item.ex) + '</div>`, `<div class="ex-body">' + exPaint(item) + '</div>`);
  rep(`<summary>📘 교재 설명 (' + esc(item.lec || "") + ')</summary>`,
      `<summary>📘 교재 설명 (' + esc(item.lec || "") + ')<span class="exlegend">— 색·밑줄 = 교재에서 강조한 부분</span></summary>`);
  return h;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const f = process.argv[2];
  const h = fs.readFileSync(f, "utf8");
  if (h.includes("function exPaint(")) throw new Error("이미 적용됨: " + f);
  fs.writeFileSync(f, applyExEmphasis(h));
  console.log("교재 설명 강조 적용:", f);
}
