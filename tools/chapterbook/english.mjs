// 창세기 영어 연습용 색인. 듣기 데이터는 기존 exportLang이 관리한다.
import fs from "node:fs";
import path from "node:path";
import assert from "node:assert/strict";
import { R, BOOKS } from "./lib.mjs";
const read = file => JSON.parse(fs.readFileSync(file, "utf8"));
const src = path.join(R, BOOKS.genesis.dir, "원본/단원");
const listen = path.join(R, "listen");
let lessons = 0, items = 0;
const guide = read(path.join(src, "units.json")).map(({unit, title}) => {
  const raw = read(path.join(src, "genesis-lang" + String(unit).padStart(2,"0") + ".json"));
  const data = read(path.join(listen, "data/genesis-" + unit + ".json"));
  assert.equal(raw.lessons.length, data.lessons.length);
  const grammar = raw.lessons.map((l,i) => {
    const t = data.lessons[i];
    assert.equal(t.no, i + 1);
    assert.equal(t.ref, l.ref);
    assert.equal(t.title, l.title);
    assert.equal(t.enScene, l.en_talk.scene);
    assert(l.en_read.grammar.every(x => x.name && x.text));
    const text = [l.en_read.chunks.map(c => c.en).join(" "), ...l.en_read.chunks.map(c => c.en),
      ...l.en_talk.lines.map(c => c.en), ...l.en_talk.keys.map(c => c.t),
      ...l.review.en_pat.map(c => c.ex), ...l.review.en_words.map(c => c.w)];
    const rows = t.items.filter(x => x.lang === "en");
    assert.deepEqual(rows.map(x => x.show), text);
    assert(rows.every(x => x.ko && x.say && x.snd));
    assert.equal(new Set(rows.map(x => x.id)).size, rows.length);
    items += rows.length;
    lessons++;
    return l.en_read.grammar;
  });
  return {unit, title, grammar};
});
const dest = path.join(listen,"english/guide.json");
if (process.argv.includes("--write")) fs.writeFileSync(dest, JSON.stringify(guide, null, 1) + "\n");
assert.deepEqual(read(dest), guide, "node tools/chapterbook/english.mjs --write 로 색인 갱신 필요");
console.log(`영어 ${guide.length}단원 · ${lessons}레슨 · 듣기 항목 ${items}개 원고 일치`);
