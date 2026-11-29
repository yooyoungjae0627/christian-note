// 24회차 카드: 절기 핵심 풀이 밑에 절기 퀴즈 구절을 장별로 나열한다 — 외우기용 (사용자 지시 2026-11-29)
// 사용: node tools/cards/feast_list.mjs cards/verse-cards-milk10-24.html   (feast_quiz.mjs → feast_explain.mjs 다음)
// 구절은 DATA(fOrder와 같은 레위기 23·출애굽기 12·23장)를 그대로 그린다. 본문 글자는 손대지 않고 형광펜·글자색을 아래 목록과 똑같이 전부 칠한다.
import fs from "fs";
const f = process.argv[2];
let h = fs.readFileSync(f, "utf8");
{ // 이미 있으면 지우고 다시
  const c0 = h.indexOf("\n/* ============ 절기 구절 외우기 ============ */");
  if (c0 >= 0) { const c1 = h.indexOf("</style>", c0); h = h.slice(0, c0) + h.slice(c1); }
  const d0 = h.indexOf('  <section class="fl" id="feastList">');
  if (d0 >= 0) { const d1 = h.indexOf("</section>", d0) + "</section>\n\n".length; h = h.slice(0, d0) + h.slice(d1); }
  const j0 = h.indexOf("/* ---------- 절기 구절 외우기 ---------- */");
  if (j0 >= 0) { const j1 = h.indexOf("/* ---------- /절기 구절 외우기 ---------- */", j0) + "/* ---------- /절기 구절 외우기 ---------- */\n".length; h = h.slice(0, j0) + h.slice(j1); }
}
function rep(a, b) { if (h.split(a).length !== 2) throw new Error("못 찾음/중복: " + a); h = h.replace(a, b); }

rep("</style>", `
/* ============ 절기 구절 외우기 ============ */
.fl{margin:26px 0 0}
.fl-head{display:flex; justify-content:space-between; align-items:baseline; gap:8px; padding:0 4px 6px; flex-wrap:wrap}
.fl-head h2{font-size:17px; margin:0; font-weight:700; color:var(--ink)}
.fl-head button{padding:6px 11px; font-size:12.5px; color:var(--dim); border:1px solid var(--edge-2); background:transparent}
.fl-sub{font-size:12.5px; color:var(--faint); margin:0 4px 12px}
.fl-ch{border:1px solid var(--edge-2); border-radius:6px; margin:0 0 14px; overflow:hidden}
.fl-ch > h3{margin:0; padding:11px 16px; font-size:16px; font-weight:700; color:var(--gold); background:rgba(216,179,107,.08); border-bottom:1px solid var(--edge-2); display:flex; justify-content:space-between; align-items:baseline; gap:8px}
.fl-ch > h3 small{font-size:12.5px; font-weight:400; color:var(--dim)}
.fl-v{padding:13px 16px; border-top:1px solid var(--edge)}
.fl-v:first-of-type{border-top:0}
.fl-tag{display:inline-block; font-size:11.5px; color:#B9E86B; border:1px solid rgba(185,232,107,.5); border-radius:99px; padding:1px 9px; margin-bottom:7px}
.fl-t{font-size:15.5px; line-height:1.85; color:var(--ink); white-space:pre-line; word-break:keep-all; margin:0}
.fl.hide-t .fl-t{filter:blur(5px); cursor:pointer; user-select:none}
.fl.hide-t .fl-t.peek{filter:none}
@media (max-width:520px){ .fl-t{font-size:15px} .fl-v{padding:12px 13px} }
</style>`);

rep(`  <footer class="end">`, `  <section class="fl" id="feastList">
    <div class="fl-head">
      <h2>절기 구절 외우기 · 장별로</h2>
      <button type="button" id="flHide" aria-pressed="false">본문 가리기</button>
    </div>
    <p class="fl-sub">장 이름을 먼저 보고 구절을 떠올려 보세요 · 「본문 가리기」를 누르면 본문이 흐려지고, 누른 구절만 보입니다 · 형광펜·글자색은 교재 슬라이드 그대로(연두 = 핵심)</p>
    <div id="flBody"></div>
  </section>

  <footer class="end">`);

rep(`/* ================= 전체 목록 ================= */`, `/* ---------- 절기 구절 외우기 ---------- */
(function(){
  const GROUPS = [
    ["출애굽기", 12, "유월절 · 무교절"],
    ["레위기", 23, "무교절 → 초실절 → 오순절"],
    ["출애굽기", 23, "추수절 · 수확절"],
  ];
  const TAG = {"수확 vs. 모음": "추수절 · 수확절"};
  const pick = new Set(fOrder);
  let out = "";
  for (const [b, c, sub] of GROUPS) {
    const idx = DATA.map((d, i) => i).filter(i => pick.has(i) && DATA[i].b === b && DATA[i].c === c);
    if (!idx.length) continue;
    out += '<div class="fl-ch"><h3>' + esc(b) + " " + c + "장 <small>" + esc(sub) + " · " + idx.length + "구절</small></h3>";
    for (const i of idx) {
      const d = DATA[i];
      out += '<div class="fl-v"><span class="fl-tag">' + esc(TAG[d.cat] || d.cat) + '</span><p class="fl-t">' + paintItem(d)   /* 형광펜·글자색 전부 (2026-11-29) */ + "</p></div>";
    }
    out += "</div>";
  }
  el("flBody").innerHTML = out;
  el("flHide").addEventListener("click", e => {
    const on = el("feastList").classList.toggle("hide-t");
    e.target.setAttribute("aria-pressed", on);
    e.target.textContent = on ? "본문 보이기" : "본문 가리기";
    el("flBody").querySelectorAll(".fl-t.peek").forEach(x => x.classList.remove("peek"));
  });
  el("flBody").addEventListener("click", e => {
    const t = e.target.closest(".fl-t");
    if (t && el("feastList").classList.contains("hide-t")) t.classList.toggle("peek");
  });
})();
/* ---------- /절기 구절 외우기 ---------- */
/* ================= 전체 목록 ================= */`);

fs.writeFileSync(f, h);
console.log("절기 구절 외우기 추가", f);
