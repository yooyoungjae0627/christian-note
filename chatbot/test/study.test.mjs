import test from "node:test";
import assert from "node:assert/strict";
import { studyVerse, groundedRef, focusPhrases } from "../src/study.mjs";

test("답변에서 일치하는 부분만 강조하고 중요도 순서를 보존한다",()=>{
  assert.deepEqual(focusPhrases("영과 혼과 몸",["영과","없는 표현","혼과 몸","기타"]),["영과","","혼과 몸"]);
});
test("자료에 있는 장절만 자동 선택한다",()=>{
  assert.equal(groundedRef("에베소서 2:8","에베소서 2장 8절"),"에베소서 2:8");
  assert.equal(groundedRef("에베소서 2:8","에베소서 2:80"),"");
  assert.equal(groundedRef("요한복음 3:16","[3:16] 말씀"),"");
});
test("한영 대조와 원어는 필요할 때만 표시하고 본문을 보존한다",()=>{
  const rows = [{ko:"한글 본문. “말씀”",en:"English."}];
  const name = "데살로니가전서 5:23";
  const ko = studyVerse(rows,name,"","ko");
  assert.equal(ko.quote,rows[0].ko);
  assert.equal(ko.english,undefined);
  assert.equal(ko.original,undefined);
  const both = studyVerse(rows,name,"한영 원어","ko");
  assert.equal(both.english,rows[0].en);
  assert.match(both.original,/πνεῦμα/);
  assert.equal(studyVerse(rows,"창세기 1:2","원어","both").original,undefined);
  assert.equal(studyVerse(rows,name,"한글만","both").english,undefined);
});
