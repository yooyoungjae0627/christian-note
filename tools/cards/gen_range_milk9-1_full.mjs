// 밀크 9-1강 카드 범위를 표준킹제임스성경 원문 전체 절로 바꾸기 (사용자 지시 2026-12-19
// 「이 사이트에서 원문 전체 4절,5절,16절,31절을 전체를 한문제로」 — kingjamesbiblekorea.com/parallel, tools/kjv.mjs).
// 머리 "책 장:절목록"의 절을 번호 순으로 모아 절 전체를 한 문제로(절마다 한 줄, 다음 절이 이어지지 않으면 줄 끝 "...").
// 다른 역본 표기((흠정역)(현대인)(개역개정)(한킹))인 문항은 두 개를 함께 싣는다 (사용자 지시 2026-12-19 「역본 + 표준 킹제임스 이렇게 두개로」):
//   〔역본〕 줄 + 슬라이드 글자 그대로, 이어서 〔표준킹제임스성경〕 줄 + 원문 전체 절. 입력은 슬라이드 글자가 든 범위(range_milk8_all.txt / range_milk9-1_all.txt).
//   node tools/cards/gen_range_milk9-1_full.mjs tools/cards/range_milk9-1_all.txt tools/cards/range_milk9-1_full.txt
//   node tools/cards/gen_range_milk9-1_full.mjs tools/cards/range_milk8_all.txt tools/cards/range_milk8_full.txt
import fs from "fs";
import { chapter } from "../kjv.mjs";
const [,, inTxt, outTxt] = process.argv;
const VER = /\s*\((흠정역|현대인|개역개정|한킹)\)$/;
const blocks = fs.readFileSync(inTxt, "utf8").replace(/\r/g, "").trim().split(/\n\n+/);
const nums = spec => [...new Set(spec.split(",").flatMap(p => { const [a, z = a] = p.trim().split("-").map(Number); return Array.from({ length: z - a + 1 }, (_, k) => a + k); }))].sort((x, y) => x - y);
const out = [];
let changed = 0;
for (const b of blocks) {
  const head0 = b.split("\n")[0], vm = head0.match(VER), head = head0.replace(VER, "");
  const m = head.match(/^(\d+)\. (\S+) (\d+):([0-9 ,\-]+)$/);
  if (!m) throw new Error("머리 모양 다름: " + head);
  const [, no, book, ch, spec] = m;
  const vs = await chapter(book, Number(ch));
  const ns = nums(spec);
  const body = ns.map((n, i) => {
    if (!vs.has(n)) throw new Error(`없음 ${book} ${ch}:${n}`);
    const ko = vs.get(n).ko.replace(/^¶\s*/, "").replace(/¶\s*/g, "");
    const gap = i < ns.length - 1 && ns[i + 1] !== n + 1;
    return gap ? (ko.endsWith(".") ? ko.slice(0, -1) : ko) + "..." : ko;
  }).join("\n");
  out.push(vm ? `${head0}\n〔${vm[1]}〕\n${b.split("\n").slice(1).join("\n")}\n〔표준킹제임스성경〕\n${body}` : `${no}. ${book} ${ch}:${spec}\n${body}`);
  changed++;
}
fs.writeFileSync(outTxt, out.join("\n\n") + "\n");
console.log("blocks", out.length, "원문 전체로 바꿈", changed);
process.exit(0);
