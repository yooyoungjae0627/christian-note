// 밀크 8 + 9-1 카드: 표준킹제임스성경과 그 밖의 역본을 한눈에 구분 + 퀴즈는 표준킹제임스성경으로만 (사용자 지시 2026-12-19
// 「표준과 그외 번역 표기를 확실하게 구분할수 있게 디자인하고 그 시험은 표준 번역을 기반으로 작성해라」)
//   - 목록: 구절마다 연두 실선 상자 「표준킹제임스성경 · 시험 기준」, 슬라이드 역본(〔한킹〕〔흠정역〕〔현대인〕〔개역개정〕)은 회색 점선 상자 「참고」
//   - 퀴즈(맨 앞 카드 테스트): 〔표준킹제임스성경〕 아래 글자만 보여 준다. 본문 DATA(t)는 건드리지 않는다.
// build_milk8_9-1_all.mjs가 import해서 쓰고, 이미 만든 HTML에 바로 덧입힐 수도 있다:
//   node tools/cards/versions_milk8_9-1.mjs cards/verse-cards-milk8-9-1-all.html
import fs from "fs";
import { fileURLToPath } from "url";

export function applyVersions(h) {
  const rep = (a, b) => { if (!h.includes(a)) throw new Error("못 찾음: " + a.slice(0, 80)); h = h.split(a).join(b); };

  rep("</style>", `
/* ============ 역본 구분 (2026-12-19): 연두 실선 = 표준킹제임스성경(시험 기준) · 회색 점선 = 슬라이드 역본(참고) ============ */
.vb{display:block; border-radius:10px; padding:8px 14px 12px; margin:0 0 12px; white-space:pre-line}
.vb:last-child{margin-bottom:0}
.vb-std{border:2px solid #B9E86B; background:rgba(185,232,107,.07)}
.vb-alt{border:2px dashed #6b717c; background:rgba(255,255,255,.025); color:var(--dim)}
.vtag{display:inline-block; font-family:var(--sans); font-size:12px; font-weight:700; line-height:1.5; letter-spacing:0; border-radius:99px; padding:1px 10px; margin:0 0 2px; vertical-align:middle}
.vb-std .vtag{background:#B9E86B; color:#12200E}
.vb-alt .vtag{background:transparent; color:#c3c8d0; border:1.5px dashed #8a909a}
.vlegend{display:inline-flex; gap:6px; align-items:center; flex-wrap:wrap}
.vlegend .vtag{margin:0}
.lg-std{background:#B9E86B; color:#12200E}
.lg-alt{background:transparent; color:#c3c8d0; border:1.5px dashed #8a909a}
.quiz .qtag{display:inline-block; font-family:var(--sans); font-size:12px; font-weight:700; line-height:1.5; color:#2f5d12; border:1.5px solid #8cc152; border-radius:99px; padding:1px 10px; margin:0 0 6px}
</style>`);

  // 머리 안내에 범례
  rep(`<b style="color:#7FBCFF">📖 = 교재 그 쪽 보기</b> · `,
      `<b style="color:#7FBCFF">📖 = 교재 그 쪽 보기</b> · <span class="vlegend"><span class="vtag lg-std">표준킹제임스성경 · 시험 기준</span><span class="vtag lg-alt">슬라이드 역본 · 참고</span></span> · `);

  // 함수: 칠한 구절 HTML을 역본 상자로 나눔 / 표준 글자만 뽑기
  rep("function toSec(v){", `const STD = "표준킹제임스성경";
function stdText(t){
  const k = t.indexOf("〔" + STD + "〕");
  return k < 0 ? t : t.slice(k + STD.length + 2).replace(/^\\n/, "");
}
function verHtml(painted){
  const box = (std, label, body) => '<span class="vb ' + (std ? "vb-std" : "vb-alt") + '"><span class="vtag">' +
    (std ? "✓ " + STD + " · 시험 기준" : "슬라이드 역본 · " + esc(label) + " · 참고") + '</span>\\n' + body.replace(/^\\n+|\\n+$/g, "") + '</span>';
  const parts = painted.split(/〔([^〕<]+)〕/);
  if (parts.length === 1) return box(true, STD, painted);
  let out = parts[0].trim() ? box(true, STD, parts[0]) : "";
  for (let i = 1; i < parts.length; i += 2) out += box(parts[i] === STD, parts[i], parts[i + 1] || "");
  return out;
}
function toSec(v){`);

  // 목록: 상자로
  rep(`'<p class="verse">' + paintItem(item) + '</p>' +`, `'<div class="verse">' + verHtml(paintItem(item)) + '</div>' +`);

  // 퀴즈: 표준킹제임스성경 글자만
  rep(`el("qVerse").innerHTML = esc(item.t);`,
      `el("qVerse").innerHTML = '<span class="qtag">' + STD + '</span>\\n' + esc(stdText(item.t));   /* 시험은 표준킹제임스성경으로만 (2026-12-19) */`);
  return h;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const f = process.argv[2];
  const h = fs.readFileSync(f, "utf8");
  if (h.includes("function verHtml(")) throw new Error("이미 적용됨: " + f);
  fs.writeFileSync(f, applyVersions(h));
  console.log("역본 구분 적용:", f);
}
