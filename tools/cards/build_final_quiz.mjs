// 마지막 파이널 테스트 — 퀴즈 전용 카드 빌드 (사용자 지시 2026-12-21
//   「58번에서 129번까지 통합해서 퀴즈 모드 카드를 만들어주는데 제목은 마지막 파이널 테스트로」)
//   - 문항 = 밀크 8 + 9-1 구절 테스트 129문항판(git 98cccfb5 cards/verse-cards-milk8-9-1-all.html)의 58~129번 72문항 그대로
//     (본문 t·형광펜 hl·교재 설명 ex·교재 쪽 pg·영상 v/vid 손대지 않음). 번호도 58~129 그대로 보인다.
//   - 화면 틀 = 밀크 7년 환란 구절 테스트(cards/verse-cards-milk8.html, 퀴즈 전용): Enter 확인 → 채점 · 한 번 더 Enter 다음,
//     틀린 문제는 구간을 한 바퀴 돈 뒤 다시, 전체 초기화.
//   - 구절 개념(📍)은 밀크 8강 1~60번에만 있다 → 58~60번만 개념이 나오고, 61번부터는 교재 설명(강의 원문)을 펼쳐 보인다.
//   - 구간 = 두 덩이: 1구간 58~84(밀크 8강, 7년 환란 끝까지) · 2구간 85~129(밀크 9-1강, 주 예수의 날까지).
//   - 교재 쪽 보기 = 129문항판에 들어 있던 밀크 8강·9-1강 교재 쪽 그림 그대로.
// node tools/cards/build_final_quiz.mjs cards/verse-cards-final.html
import fs from "fs";
import { execFileSync } from "child_process";

const out = process.argv[2] || "cards/verse-cards-final.html";
const FROM = 58, TO = 129, SRC_COMMIT = "98cccfb5";
const tpl = fs.readFileSync("cards/verse-cards-milk8.html", "utf8").replace(/\r\n/g, "\n");
const old = execFileSync("git", ["show", `${SRC_COMMIT}:cards/verse-cards-milk8-9-1-all.html`], {maxBuffer: 1 << 30}).toString("utf8").replace(/\r\n/g, "\n");

const between = (s, a, b, from = 0) => { const i = s.indexOf(a, from); if (i < 0) throw new Error("못 찾음: " + a.slice(0, 50)); const j = s.indexOf(b, i + a.length); if (j < 0) throw new Error("끝 못 찾음: " + b.slice(0, 50)); return [i, j]; };

// ---- 옛 129문항판에서 꺼내기 ----
let [a, b] = between(old, "const DATA = [", "\n];");
const OLD = new Function(old.slice(a, b + 3) + "\nreturn DATA;")();
if (OLD.length !== 129) throw new Error("129문항판 아님: " + OLD.length);
const DATA = OLD.slice(FROM - 1, TO);
const N = DATA.length;   // 72
[a, b] = between(old, "const EMPH = ", ";\n");
const EMPH_LINE = old.slice(a, b + 1);
const PAGES = old.slice(old.indexOf('<div class="pv-pages">'), old.indexOf('\n  </div></div>', old.indexOf('data-book="q"')));
if (!PAGES.includes('data-book="pv"') || !PAGES.includes('data-book="q"')) throw new Error("교재 쪽 두 권 못 찾음");

// ---- 새 카드 틀에 끼우기 ----
let h = tpl;
const rep = (x, y) => { if (!h.includes(x)) throw new Error("틀에서 못 찾음: " + x.slice(0, 70)); h = h.replace(x, y); };
const repRe = (re, y) => { if (!re.test(h)) throw new Error("틀에서 못 찾음: " + re); h = h.replace(re, y); };

rep("<title>밀크 7년 환란 구절 테스트</title>", "<title>마지막 파이널 테스트</title>");
repRe(/<meta name="claude:search" content="[^"]*">/, `<meta name="claude:search" content="마지막 파이널 테스트 — 밀크 8강 7년 환란·밀크 9-1강 주의 날의 종류 구절 ${FROM}~${TO}번 ${N}문항 암송 퀴즈. 구절을 보고 책 이름과 장을 입력해 채점하고 교재 설명과 교재 쪽을 본다.">`);
rep(`<p class="brand">Firstfruits · 밀크 8 · 7년 환란</p>`, `<p class="brand">Firstfruits · 밀크 8 7년 환란 + 밀크 9-1 주의 날의 종류 · ${FROM}~${TO}번</p>`);
rep("<h1>밀크 7년 환란 구절 테스트</h1>", "<h1>마지막 파이널 테스트</h1>");
rep(`<span id="totalCount">60</span>`, `<span id="totalCount">${N}</span>`);
repRe(/<footer class="end">[^<]*<\/footer>/, `<footer class="end">${N} VERSES · ${FROM}~${TO}번 · 밀크 8: 7년 환란 · 밀크 9-1: 주의 날의 종류</footer>`);
rep(`aria-label="밀크 8강 교재 보기"`, `aria-label="교재 보기"`);
// 교재 쪽: 밀크 8강 + 9-1강 두 권
[a, b] = between(h, '<div class="pv-pages">', "\n  </div></div></div>");
h = h.slice(0, a) + PAGES + "\n  </div></div>" + h.slice(b + "\n  </div></div>".length);
// 데이터
repRe(/^\/\/ 밀크 8강 교재 설명 강조.*$/m, `// 마지막 파이널 테스트 데이터 = 129문항판(git ${SRC_COMMIT})의 ${FROM}~${TO}번 그대로 · 교재 설명 강조 EMPH(밀크 8강·9-1강) 그대로`);
repRe(/^const EMPH8 = .*$/m, EMPH_LINE + `\nconst BASE = ${FROM};   /* 화면 번호 = 129문항판 번호 */`);
[a, b] = between(h, "const DATA = [", "\n];");
h = h.slice(0, a) + "const DATA = [\n" + DATA.map(d => "  " + JSON.stringify(d)).join(",\n") + h.slice(b);
// 개념: 58~60번(밀크 8강 개념의 마지막 셋)만
[a, b] = between(h, "const CON = ", ";\n");
const CON8 = JSON.parse(h.slice(a + "const CON = ".length, b));
if (CON8.length !== 60) throw new Error("개념 수 " + CON8.length);
const CON = DATA.map((_, k) => (FROM + k <= 60 ? CON8[FROM + k - 1] : null));
h = h.slice(0, a) + "const CON = " + JSON.stringify(CON) + h.slice(b);
[a, b] = between(h, "const FIG = ", ";\n");
const FIG8 = JSON.parse(h.slice(a + "const FIG = ".length, b)), used = new Set(CON.filter(Boolean).flatMap(c => c.img));
h = h.slice(0, a) + "const FIG = " + JSON.stringify(Object.fromEntries(Object.entries(FIG8).filter(([k]) => used.has(k)))) + h.slice(b);
// 영상: 9-1강은 다른 영상
repRe(/function linkHtml\(item\)\{[\s\S]*?\n\}/, `function linkHtml(item){
  if (!item.v) return "";
  const url = item.vid ? "https://www.youtube.com/watch?v=" + item.vid : VIDEO;
  return '<a class="vlink" href="' + url + '&t=' + toSec(item.v) + 's" target="_blank" rel="noopener">▶ ' + esc(item.lec || "강의") + ' 영상 ' + esc(item.v) + '부터</a>';
}`);
// 교재 설명 강조: 강의별
rep("for (const [para, marks] of EMPH8) {", "for (const [para, marks] of (EMPH[item.lec] || [])) {");
// 교재 쪽: 강의별 책
rep(`📖 밀크 8강 교재 ' + item.pg.p + '쪽`, `📖 ' + esc(item.lec || "") + ' 교재 ' + item.pg.p + '쪽`);
rep(`  pvTarget = document.getElementById("pv" + p);`, `  const bid = item.pd || "pv";
  document.querySelectorAll(".pv-book").forEach(x => x.classList.toggle("on", x.dataset.book === bid));
  pvTarget = document.getElementById(bid + p);`);
rep(`"밀크 8강 교재 · <b>"`, `esc(item.lec || "") + " 교재 · <b>"`);
// 구간: 20문제씩, 나머지는 마지막 구간
// 구간 = 두 덩이 (사용자 지시 2026-12-21 「두 덩이로 분류해주는데 7년환란 마지막까지 / 그리고 주 예수의 날 범위까지」)
//   1구간 = 58번 ~ 밀크 8강 마지막 문항(7년 환란 끝) · 2구간 = 밀크 9-1강 첫 문항 ~ 129번(주 예수의 날 끝)
const CUT = DATA.findIndex(d => d.lec !== "밀크 8강");
if (CUT < 1 || DATA.slice(CUT).some(d => d.lec !== "밀크 9-1강")) throw new Error("8강/9-1강 경계 " + CUT);
repRe(/const QCH = 20, QNCH = 3;.*$/m, "const QCUT = [0, " + CUT + ", DATA.length], QNCH = 2;   /* 1구간 = 7년 환란 끝까지(밀크 8강) · 2구간 = 주 예수의 날까지(밀크 9-1강) */");
rep(`<body data-quiz-only="20">`, `<body data-quiz-only="${CUT}">`);
rep(`<span id="qTotal">20</span>`, `<span id="qTotal">${CUT}</span>`);
rep("function qRange(c){ const s = (c - 1) * QCH; return [s, s + QCH]; }", "function qRange(c){ return [QCUT[c - 1], QCUT[c]]; }");
rep(`(s + 1) + "–" + e`, `(s + BASE) + "–" + (e + BASE - 1)`);
rep(`el("qNum").textContent = String(idx + 1).padStart(2, "0");`, `el("qNum").textContent = String(idx + BASE);`);
// 개념이 없는 문항(61번~)은 교재 설명을 펼쳐 둔다
rep(`p.style.display = "";`, `p.style.display = "";
  if (!CON[idx]) { const d = p.querySelector("details"); if (d) d.open = true; }`);
// 머리 안내 문구 속 「구절 개념」
h = h.replace("확인 → 채점과 구절 개념", "확인 → 채점과 구절 설명");
h = h.replace(/^\/\/ 밀크 7년 환란 구절 테스트\(퀴즈 전용\) 데이터.*$/m, "// 화면 틀 = 밀크 7년 환란 구절 테스트(퀴즈 전용)와 같음");
if (/EMPH8/.test(h) || /<(title|h1)>밀크 7년 환란/.test(h)) throw new Error("옛 이름·변수 남음");
if (!h.includes(`id="qTotal">${CUT}<`)) throw new Error("qTotal 표기");

fs.writeFileSync(out, h);
console.log("written", out, N + "문항", (fs.statSync(out).size / 1048576).toFixed(2) + "MB");
