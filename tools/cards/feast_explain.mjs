// 24회차 카드: 절기 퀴즈 밑에 「유월절·무교절·초실절 핵심 풀이」를 붙인다 (사용자 지시 2026-11-28)
// 사용: node tools/cards/feast_explain.mjs cards/verse-cards-milk10-24.html   (feast_quiz.mjs 다음에 실행)
// 내용 근거: source_text/첫열매들_그리스도_밀크10강.txt 제1부 4~6장, docs/doctrine/milk10.md, docs/doctrine/00_교리_총정리.md §절기
// 성경 인용은 교재 슬라이드 글자 그대로. 처음부터 펼쳐 둔다(사용자 지시 2026-11-28). 그림 도식 4개(SVG).
import fs from "fs";
const f = process.argv[2];
let h = fs.readFileSync(f, "utf8");
// 이미 있으면 지우고 다시 넣는다 (내용 고칠 때 다시 실행)
{
  const c0 = h.indexOf("\n/* ============ 절기 핵심 풀이 ============ */");
  if (c0 >= 0) { const c1 = h.indexOf("</style>", c0); h = h.slice(0, c0) + h.slice(c1); }
  const d0 = h.indexOf('  <details class="fx" id="feastExplain"');
  if (d0 >= 0) { const d1 = h.indexOf("</details>", d0) + "</details>\n\n".length; h = h.slice(0, d0) + h.slice(d1); }
}
function rep(a, b) { if (h.split(a).length !== 2) throw new Error("못 찾음/중복: " + a); h = h.replace(a, b); }

rep("</style>", `
/* ============ 절기 핵심 풀이 ============ */
.fx{margin:22px 0 0; border:1px solid var(--edge-2); border-radius:6px; background:rgba(255,255,255,.015)}
.fx > summary{cursor:pointer; list-style:none; padding:14px 18px; font-size:15.5px; font-weight:700; color:var(--gold); display:flex; justify-content:space-between; align-items:center; gap:10px}
.fx > summary::-webkit-details-marker{display:none}
.fx > summary small{font-size:12px; font-weight:400; color:var(--faint)}
.fx[open] > summary .fx-open{display:none}
.fx:not([open]) > summary .fx-close{display:none}
.fx-body{padding:2px 18px 20px; font-size:15px; line-height:1.85; color:var(--ink); word-break:keep-all}
.fx-body h3{font-size:16px; margin:24px 0 8px; color:var(--ink)}
.fx-body h3 .tag{display:inline-block; font-size:11.5px; font-family:var(--mono); color:var(--gold); border:1px solid var(--gold-dim); border-radius:99px; padding:1px 9px; margin-right:6px; vertical-align:2px}
.fx-body p{margin:6px 0}
.fx-body ul{margin:6px 0; padding-left:1.2em}
.fx-body li{margin:3px 0}
.fx-body b{color:#B9E86B; font-weight:600}
.fx-lead{background:rgba(185,232,107,.07); border-left:3px solid #B9E86B; padding:10px 14px; margin:8px 0 4px; border-radius:2px}
.fx-flow{display:grid; grid-template-columns:repeat(3,1fr); gap:6px; margin:12px 0 4px}
.fx-flow div{border:1px solid var(--edge-2); border-radius:4px; padding:9px 8px; text-align:center; font-size:13px; line-height:1.5}
.fx-flow div b{display:block; font-size:14.5px; color:var(--gold)}
.fx-q{margin:10px 0; padding:10px 14px; border:1px dashed var(--edge-2); border-radius:4px; font-size:14px; color:var(--dim)}
.fx-q .src{display:block; margin-top:4px; font-size:12px; color:var(--faint); font-family:var(--mono)}
.fx-src{margin-top:18px; font-size:12px; color:var(--faint)}
.fig{margin:14px 0 6px; padding:12px 8px 8px; border:1px solid var(--edge); border-radius:6px; background:#0B1017}
.fig svg{display:block; width:100%; height:auto; font-family:var(--sans)}
.fig figcaption{font-size:12.5px; color:var(--dim); text-align:center; margin-top:6px; line-height:1.6}
.fig .t{fill:var(--ink); font-size:13px}
.fig .tb{fill:var(--ink); font-size:14px; font-weight:700}
.fig .tg{fill:var(--gold); font-size:14px; font-weight:700}
.fig .tn{fill:#B9E86B; font-size:13px; font-weight:700}
.fig .td{fill:var(--dim); font-size:11.5px}
.fig .tk{fill:#12200E; font-size:12.5px; font-weight:700}
.fig .ln{stroke:var(--edge-2); stroke-width:1.5; fill:none}
.fig .lg{stroke:var(--gold-dim); stroke-width:1.5; fill:none}
.fig .bx{fill:#111824; stroke:var(--edge-2); stroke-width:1.2}
.fig .bg{fill:rgba(216,179,107,.10); stroke:var(--gold-dim); stroke-width:1.2}
.fig .bn{fill:rgba(185,232,107,.12); stroke:#B9E86B; stroke-width:1.4}
.fig .fn{fill:#B9E86B}
@media (max-width:520px){ .fx-flow{grid-template-columns:1fr} .fx-body{font-size:14.5px; padding:2px 14px 18px} }
</style>`);

rep(`  <footer class="end">`, `  <details class="fx" id="feastExplain" open>
    <summary>절기 핵심 풀이 · 유월절 · 무교절 · 초실절 · 오순절 · 추수절 <small><span class="fx-open">펼쳐 보기 ▾</span><span class="fx-close">접기 ▴</span></small></summary>
    <div class="fx-body">

      <p class="fx-lead"><b>한 줄 요약</b> — 유대인의 절기는 하나님이 <b>앞으로 하실 일을 미리 연습시키신 것</b>입니다. 유월절에 예수님이 돌아가시고, 초실절에 부활하시고, 그로부터 50일 뒤 오순절에 성령이 내리셨습니다. 그리고 초실절은 유대인의 명절이지만 <b>우리(신부 교회)의 명절</b>이 되었습니다.</p>

      <figure class="fig">
        <svg viewBox="0 0 360 250" role="img" aria-label="절기와 실체 연결 그림">
          <defs><marker id="fa1" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="#A98B4E"/></marker></defs>
          <text class="td" x="6" y="18">절기 (미리 하는 연습)</text>
          <g>
            <rect class="bg" x="6" y="28" width="80" height="56" rx="6"/><text class="tg" x="46" y="52" text-anchor="middle">유월절</text><text class="td" x="46" y="72" text-anchor="middle">1월 14일</text>
            <rect class="bg" x="94" y="28" width="80" height="56" rx="6"/><text class="tg" x="134" y="52" text-anchor="middle">무교절</text><text class="td" x="134" y="72" text-anchor="middle">15~21일</text>
            <rect class="bg" x="182" y="28" width="80" height="56" rx="6"/><text class="tg" x="222" y="52" text-anchor="middle">초실절</text><text class="td" x="222" y="72" text-anchor="middle">안식일 다음 날</text>
            <rect class="bx" x="270" y="28" width="84" height="56" rx="6"/><text class="tb" x="312" y="52" text-anchor="middle">오순절</text><text class="td" x="312" y="72" text-anchor="middle">초실절 뒤 50일</text>
          </g>
          <path class="lg" d="M46 88 V132" marker-end="url(#fa1)"/>
          <path class="lg" d="M134 88 V132" marker-end="url(#fa1)"/>
          <path class="lg" d="M222 88 V132" marker-end="url(#fa1)"/>
          <path class="ln" d="M312 88 V132" marker-end="url(#fa1)"/>
          <text class="td" x="6" y="152">실체 (실제로 그날 일어난 일)</text>
          <rect class="bn" x="6" y="160" width="80" height="62" rx="6"/><text class="tn" x="46" y="186" text-anchor="middle">예수님</text><text class="t" x="46" y="206" text-anchor="middle">돌아가심</text>
          <rect class="bn" x="94" y="160" width="80" height="62" rx="6"/><text class="tn" x="134" y="186" text-anchor="middle">죄 없는 빵</text><text class="t" x="134" y="206" text-anchor="middle">7일</text>
          <rect class="bn" x="182" y="160" width="80" height="62" rx="6"/><text class="tn" x="222" y="186" text-anchor="middle">예수님</text><text class="t" x="222" y="206" text-anchor="middle">부활하심</text>
          <rect class="bx" x="270" y="160" width="84" height="62" rx="6"/><text class="tb" x="312" y="186" text-anchor="middle">성령이</text><text class="t" x="312" y="206" text-anchor="middle">내리심</text>
          <text class="td" x="180" y="243" text-anchor="middle">양을 잡는 바로 그 시간 · 부활도 초실절 그날 · 성령도 오순절 그날</text>
        </svg>
        <figcaption>그림 1 · 하나님이 날짜까지 정해 주신 절기 ↓ 실제로 바로 그날 일어난 일</figcaption>
      </figure>

      <h3>1. 절기는 왜 있나요?</h3>
      <p>한국의 추석·단오·구정은 사람이 살면서 만든 명절입니다. 그런데 유대인의 명절은 <b>하나님이 날짜와 할 일까지 직접 정해 주신 것</b>입니다. 율법 안에 들어 있습니다.</p>
      <p>왜 정해 주셨을까요? <b>나중에 바로 그날들에 일이 일어날 것이기 때문</b>입니다. 그래서 미리 훈련시키신 것입니다.</p>
      <div class="fx-q">이는 율법이 다가올 좋은 것들의 그림자를 가지고 있으나, 그것들의 정확한 형상은 아니기에…<span class="src">히브리서 10:1 — 여기서 「좋은 것들」은 예수님과 교회에 관한 정보들입니다</span></div>
      <ul>
        <li><b>봄 절기 넷</b>(유월절·무교절·초실절·오순절) — 초림 예수님을 믿고 구원받는 <b>첫열매들</b>이 어떻게 수확되는지 알려 줍니다.</li>
        <li><b>가을 절기</b> — 예수님이 왕으로 오신 천년왕국의 일, <b>본열매들</b>의 수확을 알려 줍니다.</li>
        <li>유대 달력에 두 달쯤 더하면 우리 달력과 비슷합니다. 유대 1월은 우리 2~3월쯤입니다.</li>
      </ul>

      <h3><span class="tag">유월절</span>죄 없으신 분이 돌아가신다</h3>
      <p>유대력 <b>1월 14일 저녁</b>에 흠 없는 일 년 된 수컷 어린양을 잡는 날입니다. 모세가 율법을 받기 <b>전부터</b> 있던 의식이고, 나중에 율법에도 다시 나옵니다.</p>
      <p>유대인들은 해마다 이 양을 잡았습니다. 그런데 실제로 <b>예수님께서 유월절, 양을 잡는 바로 그 시간에 십자가에서 돌아가셨습니다.</b> 그 어린양이 예수님이셨던 것입니다.</p>
      <div class="fx-q">…우리의 유월절 어린양이신 그리스도께서 우리를 위하여 희생하셨기 때문이라.<span class="src">고린도전서 5:7</span></div>
      <div class="fx-q">"너희도 알다시피 이틀 뒤엔 유월절이라. 그리하면 인자가 배반당하여 십자가에 못 박히리라."<span class="src">마태복음 26:2</span></div>
      <p>유대인들이 이 의식을 하면서 깨달아야 했던 것은 이것입니다. <b>「언젠가 우리 죗값을 대신 치러 주실 분이 오셔서, 죄를 하나도 짓지 않으신 채로 처참하게 돌아가시는구나.」</b></p>

      <h3><span class="tag">무교절</span>누룩 없는 빵 7일</h3>
      <p>14일이 유월절이고 <b>15일부터 21일까지가 무교절</b>입니다. 엄밀히는 첫날이 유월절, 뒤의 6일이 무교절입니다. 하지만 7일 전체를 통째로 「유월절」이라고도 하고 「무교절」이라고도 부릅니다.</p>
      <div class="fx-q">첫째 달 14일 저녁은 주의 유월절이라. 다음으로 같은 달 15일은 주께 무교절이라. 너희는 반드시 칠 일 동안 누룩(죄)이 들어 있지 않은 빵을 먹을지니라.<span class="src">레위기 23:5-6 / 출애굽기 12:18</span></div>
      <p>여기서 <b>누룩은 죄</b>를 뜻합니다. 그래서 누룩 없는 빵(무교병)은 <b>죄가 없는 사람</b>의 상징입니다. 그런데 7일 동안 먹는 이유가 첫날과 뒤의 6일이 다릅니다.</p>
      <ul>
        <li><b>첫날</b> — 죄가 없으신 예수님이 돌아가신다는 뜻입니다.</li>
        <li><b>뒤의 6일</b> — 예수님 덕분에 <b>6000년 동안 죄가 없어진 사람들</b>, 곧 첫열매들의 상징입니다.</li>
      </ul>
      <figure class="fig">
        <svg viewBox="0 0 360 228" role="img" aria-label="무교절 7일 그림">
          <text class="td" x="8" y="18">누룩 없는 빵(무교병)을 먹는 7일 · 누룩 = 죄</text>
          <rect class="bn" x="8" y="30" width="44" height="44" rx="5"/><text class="tn" x="30" y="57" text-anchor="middle">1일</text><rect class="bg" x="57" y="30" width="44" height="44" rx="5"/><text class="tg" x="79" y="57" text-anchor="middle">2일</text><rect class="bg" x="106" y="30" width="44" height="44" rx="5"/><text class="tg" x="128" y="57" text-anchor="middle">3일</text><rect class="bg" x="155" y="30" width="44" height="44" rx="5"/><text class="tg" x="177" y="57" text-anchor="middle">4일</text><rect class="bg" x="204" y="30" width="44" height="44" rx="5"/><text class="tg" x="226" y="57" text-anchor="middle">5일</text><rect class="bg" x="253" y="30" width="44" height="44" rx="5"/><text class="tg" x="275" y="57" text-anchor="middle">6일</text><rect class="bg" x="302" y="30" width="44" height="44" rx="5"/><text class="tg" x="324" y="57" text-anchor="middle">7일</text>
          <path class="ln" d="M30 80 V100"/>
          <rect class="bn" x="6" y="104" width="120" height="78" rx="6"/>
          <text class="tn" x="66" y="128" text-anchor="middle">첫날</text>
          <text class="t" x="66" y="149" text-anchor="middle">죄 없으신 예수님이</text>
          <text class="t" x="66" y="168" text-anchor="middle">돌아가신다</text>
          <path class="lg" d="M57 82 V90 H351 V82"/><path class="lg" d="M200 90 V100"/>
          <rect class="bg" x="140" y="104" width="214" height="78" rx="6"/>
          <text class="tg" x="247" y="128" text-anchor="middle">뒤의 6일</text>
          <text class="t" x="247" y="149" text-anchor="middle">6000년 동안 예수님 덕분에</text>
          <text class="t" x="247" y="168" text-anchor="middle">죄가 없어진 사람들 = 첫열매들</text>
          <text class="td" x="180" y="202" text-anchor="middle">엄밀히는 첫날 = 유월절, 뒤 6일 = 무교절</text><text class="td" x="180" y="218" text-anchor="middle">7일 전체를 「유월절」 또는 「무교절」이라고도 부름</text>
        </svg>
        <figcaption>그림 2 · 같은 무교병인데 첫날과 뒤의 6일은 먹는 이유가 다르다</figcaption>
      </figure>
      <p>누룩이 언제나 죄를 뜻하는 것은 아닙니다. 누룩은 <b>퍼지는 것</b>의 상징입니다. 무교절에서는 죄를, 오순절의 빵에서는 복음을 뜻합니다.</p>

      <h3><span class="tag">초실절</span>첫열매들의 단이 흔들리다</h3>
      <p>안식일 다음 날, 제사장이 <b>첫열매들의 단</b>을 주 앞에서 흔드는 날입니다. 그리고 실제로 <b>초실절 바로 그날에 예수님이 부활하셨습니다.</b></p>
      <div class="fx-q">…너희는 너희 수확의 첫열매들의 단을 제사장에게로 가져올지니라… 안식일 후 다음 날에 제사장은 그것을 흔들지니라.<span class="src">레위기 23:10-11 (한킹)</span></div>
      <ul>
        <li><b>흔드는 제사(요제) = 부활</b>입니다. 흔든다는 것은 몸이 바뀌는 것입니다.</li>
        <li>열매 <b>하나</b>가 아니라 열매 <b>한 단</b>을 흔듭니다. 왜 이렇게 많을까요?</li>
      </ul>
      <p>실제로는 예수님 혼자 돌아가시고, 혼자 지옥의 고통을 당하시고, 혼자 부활하셨습니다. 그런데 주의 만찬 때 포도주로 언약을 맺은 순간부터 <b>예수님과 믿는 사람들은 부부이고, 부부는 하나님 앞에서 한 사람</b>입니다. 예수님이 머리, 우리가 몸입니다.</p>
      <p>그래서 하나님은 <b>「그 큰 사람이 죽었고, 그 큰 사람이 부활했다」</b>고 보십니다. 그래서 열매 하나가 아니라 한 단입니다.</p>
      <figure class="fig">
        <svg viewBox="0 0 360 260" role="img" aria-label="그 큰 사람 그림">
          <defs><marker id="fa3" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="#A98B4E"/></marker></defs>
          <text class="td" x="90" y="18" text-anchor="middle">실제로 일어난 일</text>
          <text class="td" x="272" y="18" text-anchor="middle">하나님이 보시는 것</text>
          <path class="ln" d="M180 26 V214" stroke-dasharray="3 4"/>
          <circle class="bg" cx="90" cy="62" r="20"/><text class="tg" x="90" y="67" text-anchor="middle">예수</text>
          <rect class="bx" x="66" y="88" width="48" height="66" rx="10"/>
          <text class="t" x="90" y="178" text-anchor="middle">예수님 혼자</text>
          <text class="td" x="90" y="198" text-anchor="middle">죽음 → 지옥 → 부활</text>
          <circle class="bg" cx="272" cy="62" r="20"/><text class="tg" x="272" y="67" text-anchor="middle">예수</text>
          <rect class="bn" x="226" y="88" width="92" height="88" rx="14"/>
          <circle class="fn" cx="240" cy="112" r="4.5"/><circle class="fn" cx="256" cy="112" r="4.5"/><circle class="fn" cx="272" cy="112" r="4.5"/><circle class="fn" cx="288" cy="112" r="4.5"/><circle class="fn" cx="304" cy="112" r="4.5"/><circle class="fn" cx="240" cy="130" r="4.5"/><circle class="fn" cx="256" cy="130" r="4.5"/><circle class="fn" cx="272" cy="130" r="4.5"/><circle class="fn" cx="288" cy="130" r="4.5"/><circle class="fn" cx="304" cy="130" r="4.5"/><circle class="fn" cx="240" cy="148" r="4.5"/><circle class="fn" cx="256" cy="148" r="4.5"/><circle class="fn" cx="272" cy="148" r="4.5"/><circle class="fn" cx="288" cy="148" r="4.5"/><circle class="fn" cx="304" cy="148" r="4.5"/><circle class="fn" cx="240" cy="166" r="4.5"/><circle class="fn" cx="256" cy="166" r="4.5"/><circle class="fn" cx="272" cy="166" r="4.5"/><circle class="fn" cx="288" cy="166" r="4.5"/><circle class="fn" cx="304" cy="166" r="4.5"/>
          <text class="td" x="298" y="66">← 머리</text>
          <text class="td" x="322" y="128">몸</text><text class="td" x="322" y="144">=우리</text>
          <text class="tn" x="272" y="198" text-anchor="middle">「그 큰 사람」이</text>
          <text class="t" x="272" y="216" text-anchor="middle">죽고 부활했다</text>
          <path class="lg" d="M124 120 H214" marker-end="url(#fa3)"/>
          <text class="td" x="169" y="112" text-anchor="middle">한 몸</text>
          <rect class="bg" x="20" y="228" width="320" height="26" rx="5"/>
          <text class="t" x="180" y="246" text-anchor="middle">주의 만찬 언약 → 부부 → 하나님 앞에서 한 사람</text>
        </svg>
        <figcaption>그림 3 · 그래서 초실절에 흔드는 것은 열매 「하나」가 아니라 열매 「한 단」 · 흔든다 = 부활 = 몸이 바뀐다</figcaption>
      </figure>
      <div class="fx-q">…우리가 그분의 죽음과 같은 모습으로 함께 심겼다면 우리가 또한 그분의 부활과 같은 모습으로 될 것이기 때문이라.<span class="src">로마서 6:5</span></div>

      <h3>초실절은 왜 「우리의 명절」인가요?</h3>
      <p>성도가 <b>예수님과 함께 죽고 함께 부활했다</b>는 말, <b>「예수님과 너희가 합쳐서 한 사람」</b>이라는 말은 바울이 쓴 13통의 편지 안에만 나옵니다. 나머지 53권에는 한마디도 없습니다.</p>
      <p>그러니 초실절의 첫열매들은 <b>신부 교회, 곧 우리</b>입니다. 신랑 친구 교회도, 제사장 교회도, 아담 교회도 아닙니다. 그래서 초실절은 유대인의 명절인데 <b>우리의 명절</b>이 되었습니다.</p>
      <figure class="fig">
        <svg viewBox="0 0 360 200" role="img" aria-label="초실절의 첫열매들은 신부 교회">
          <text class="td" x="180" y="18" text-anchor="middle">초실절에 흔들리는 첫열매들은 누구?</text>
          <rect class="bx" x="6" y="32" width="82" height="58" rx="6"/><text class="t" x="47" y="58" text-anchor="middle">아담</text><text class="t" x="47" y="77" text-anchor="middle">교회</text>
          <rect class="bx" x="94" y="32" width="82" height="58" rx="6"/><text class="t" x="135" y="58" text-anchor="middle">신랑 친구</text><text class="t" x="135" y="77" text-anchor="middle">교회</text>
          <rect class="bn" x="182" y="26" width="82" height="70" rx="6"/><text class="tn" x="223" y="56" text-anchor="middle">신부 교회</text><text class="tn" x="223" y="78" text-anchor="middle">= 우리 ✓</text>
          <rect class="bx" x="270" y="32" width="84" height="58" rx="6"/><text class="t" x="312" y="58" text-anchor="middle">제사장</text><text class="t" x="312" y="77" text-anchor="middle">교회</text>
          <text class="td" x="47" y="108" text-anchor="middle">✕</text><text class="td" x="135" y="108" text-anchor="middle">✕</text><text class="td" x="312" y="108" text-anchor="middle">✕</text>
          <rect class="bg" x="20" y="122" width="320" height="64" rx="6"/>
          <text class="t" x="180" y="146" text-anchor="middle">「예수님과 함께 죽고 함께 부활했다」</text>
          <text class="t" x="180" y="168" text-anchor="middle">이 말은 바울의 13통에만 → 우리 이야기</text>
        </svg>
        <figcaption>그림 4 · 그래서 초실절은 유대인의 명절인데 우리의 명절이 되었다 (실제 부활은 주 예수의 날)</figcaption>
      </figure>
      <p>다만 이때의 부활은 하나님이 그렇게 보셨다는 <b>약속</b>입니다. 우리가 실제로 부활하는 것은 <b>주 예수의 날</b>에 단체로 부활할 때입니다.</p>

      <h3><span class="tag">오순절</span>초실절 뒤 50일 · 빵 두 덩어리</h3>
      <p>안식일 다음 날(초실절)부터 일곱 안식일, 곧 7×7=49일을 세고 그다음 하루, <b>50일째</b>가 오순절입니다. 수확절·칠칠절·첫열매들의 날이라고도 부릅니다. 실제로 그날에 맞춰 <b>성령이 내리셨습니다.</b></p>
      <div class="fx-q">너희는 안식일 후 다음 날(초실절)…그 날부터…오십 일을 헤아려서… 흔드는 빵 두 덩어리를 가지고 나올지니 그 빵들은 고운 가루(회개)로 만들어 누룩(복음)을 넣어서 구울 것이며 그것들이 주께 드리는 첫열매들이니라.<span class="src">레위기 23:15-17 (한킹)</span></div>
      <ul>
        <li>초실절의 첫열매들은 <b>하나</b>(우리)였는데, 오순절에 흔드는 빵은 <b>두 덩어리</b>입니다. 오순절을 통해 만들어지는 교회가 둘이기 때문입니다. 지금의 <b>신부 교회</b>와, 7년 환란 직전 두 번째 오순절에 만들어질 <b>제사장 교회</b>입니다.</li>
        <li>이 빵에는 누룩을 넣습니다. 여기서 누룩은 죄가 아니라 <b>복음</b>(퍼지는 것)입니다. 무교절과 반대입니다.</li>
      </ul>

      <h3><span class="tag">추수절</span>추수와 모아들임</h3>
      <p>구약은 첫열매들과 본열매들을 다른 말로 씁니다.</p>
      <ul>
        <li><b>추수(Harvest)</b> = 첫열매들, 곧 우리입니다. 농사꾼이 거름 주고 밭 갈며 <b>애태우며 힘들게</b> 거두는 것입니다. 저주받은 몸이라 스스로 의로워질 수 없어서, 예수님이 해 놓으신 것을 믿어 수확됩니다.</li>
        <li><b>모아들임(Ingather)</b> = 본열매들입니다. 천년왕국에서 온전한 몸으로 <b>알아서 잘 자란 것을 쓱 모으는</b> 것입니다. 가을 절기(수확절·장막절)가 이것입니다.</li>
        <li>첫열매들은 새 하늘 새 땅의 <b>통치자</b>, 본열매들은 그 <b>백성</b>이 됩니다.</li>
      </ul>

      <h3>한 번에 정리</h3>
      <ul>
        <li><b>유월절</b> = 어린양을 잡는 날 → 예수님이 돌아가신 날</li>
        <li><b>무교절</b> = 누룩(죄) 없는 빵 7일 → 첫날은 죄 없으신 분의 죽음, 뒤 6일은 6000년 동안 죄가 없어진 첫열매들</li>
        <li><b>초실절</b> = 첫열매들의 단을 흔드는 날 → 예수님의 부활. 한 단 = 머리와 몸, 그 큰 사람. 우리 교회만의 이야기</li>
        <li><b>오순절</b> = 초실절 뒤 50일 → 성령이 내리심. 빵 두 덩어리 = 두 첫열매들(신부 교회·제사장 교회)</li>
        <li><b>추수 vs 모아들임</b> → 첫열매들은 애태우며 추수, 본열매들은 쓱 모아들임</li>
      </ul>

      <p class="fx-src">근거: 첫열매들 밀크 10강 「첫열매들 그리스도」 제1부 4장(일곱 절기에 숨은 비밀)·5장(유월절과 무교절)·6장(초실절)·7장(오순절)과 「추수와 모아들임」. 성경 구절은 강의 슬라이드 글자 그대로.</p>
    </div>
  </details>

  <footer class="end">`);

fs.writeFileSync(f, h);
console.log("절기 핵심 풀이 추가", f);
