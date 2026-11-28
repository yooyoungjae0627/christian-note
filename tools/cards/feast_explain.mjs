// 24회차 카드: 절기 퀴즈 밑에 「유월절·무교절·초실절 핵심 풀이」를 붙인다 (사용자 지시 2026-11-28)
// 사용: node tools/cards/feast_explain.mjs cards/verse-cards-milk10-24.html   (feast_quiz.mjs 다음에 실행)
// 내용 근거: source_text/첫열매들_그리스도_밀크10강.txt 제1부 4~6장, docs/doctrine/milk10.md, docs/doctrine/00_교리_총정리.md §절기
// 성경 인용은 교재 슬라이드 글자 그대로. 퀴즈 답이 보이지 않게 기본은 접어 둔다.
import fs from "fs";
const f = process.argv[2];
let h = fs.readFileSync(f, "utf8");
if (h.includes('id="feastExplain"')) { console.log("이미 있음", f); process.exit(0); }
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
@media (max-width:520px){ .fx-flow{grid-template-columns:1fr} .fx-body{font-size:14.5px; padding:2px 14px 18px} }
</style>`);

rep(`  <footer class="end">`, `  <details class="fx" id="feastExplain">
    <summary>절기 핵심 풀이 · 유월절 · 무교절 · 초실절 <small><span class="fx-open">펼쳐 보기 ▾ (정답이 나옵니다)</span><span class="fx-close">접기 ▴</span></small></summary>
    <div class="fx-body">

      <p class="fx-lead"><b>한 줄 요약</b> — 유대인의 절기는 하나님이 <b>앞으로 하실 일을 미리 연습시키신 것</b>입니다. 유월절에 예수님이 돌아가시고, 초실절에 부활하시고, 그로부터 50일 뒤 오순절에 성령이 내리셨습니다. 그리고 초실절은 유대인의 명절이지만 <b>우리(신부 교회)의 명절</b>이 되었습니다.</p>

      <div class="fx-flow">
        <div><b>유월절</b>1월 14일<br>예수님이 돌아가신 날</div>
        <div><b>무교절</b>1월 15~21일<br>죄 없는 빵을 7일 동안</div>
        <div><b>초실절</b>안식일 다음 날<br>예수님이 부활하신 날</div>
      </div>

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
      <div class="fx-q">…우리가 그분의 죽음과 같은 모습으로 함께 심겼다면 우리가 또한 그분의 부활과 같은 모습으로 될 것이기 때문이라.<span class="src">로마서 6:5</span></div>

      <h3>초실절은 왜 「우리의 명절」인가요?</h3>
      <p>성도가 <b>예수님과 함께 죽고 함께 부활했다</b>는 말, <b>「예수님과 너희가 합쳐서 한 사람」</b>이라는 말은 바울이 쓴 13통의 편지 안에만 나옵니다. 나머지 53권에는 한마디도 없습니다.</p>
      <p>그러니 초실절의 첫열매들은 <b>신부 교회, 곧 우리</b>입니다. 신랑 친구 교회도, 제사장 교회도, 아담 교회도 아닙니다. 그래서 초실절은 유대인의 명절인데 <b>우리의 명절</b>이 되었습니다.</p>
      <p>다만 이때의 부활은 하나님이 그렇게 보셨다는 <b>약속</b>입니다. 우리가 실제로 부활하는 것은 <b>주 예수의 날</b>에 단체로 부활할 때입니다.</p>

      <h3>한 번에 정리</h3>
      <ul>
        <li><b>유월절</b> = 어린양을 잡는 날 → 예수님이 돌아가신 날</li>
        <li><b>무교절</b> = 누룩(죄) 없는 빵 7일 → 첫날은 죄 없으신 분의 죽음, 뒤 6일은 6000년 동안 죄가 없어진 첫열매들</li>
        <li><b>초실절</b> = 첫열매들의 단을 흔드는 날 → 예수님의 부활. 한 단 = 머리와 몸, 그 큰 사람. 우리 교회만의 이야기</li>
        <li>그다음 <b>50일 뒤 오순절</b>에 진짜 성령이 내리셨습니다.</li>
      </ul>

      <p class="fx-src">근거: 첫열매들 밀크 10강 「첫열매들 그리스도」 제1부 4장(일곱 절기에 숨은 비밀)·5장(유월절과 무교절)·6장(초실절). 성경 구절은 강의 슬라이드 글자 그대로.</p>
    </div>
  </details>

  <footer class="end">`);

fs.writeFileSync(f, h);
console.log("절기 핵심 풀이 추가", f);
