import test from "node:test";
import assert from "node:assert/strict";
import { studyVerse, groundedRef, focusPhrases } from "../src/study.mjs";

test("요한복음 3:16의 강조는 실제 번역과 일치하는 표현에만 적용한다",()=>{
  for (const ko of ["영원한 생명을", "영생을"]) {
    const result=studyVerse([{ko,en:"everlasting life"}],"요한복음 3:16","한영 대조","ko");
    assert.equal(result.key[0],ko.slice(0,-1));
    assert.equal(result.key[1],"everlasting life");
    assert.equal(result.quote,ko);
  }
});

test("영·혼·몸 구분은 한영과 원어를 함께 대조하고 한글 요청을 우선한다",()=>{
  const rows=[{ko:"영과 혼과 몸",en:"spirit and soul and body"}];
  const read=q=>studyVerse(rows,"데살로니가전서 5:23",q,"ko");
  const a=read("아이에게 영과 혼과 몸을 설명하고 싶어요");
  assert.equal(a.english,rows[0].en);
  assert.match(a.original,/πνεῦμα.*ψυχὴ.*σῶμα/);
  assert.equal(read("영·혼·몸 한국어로만").english,undefined);
  assert.equal(read("영·혼·몸 원어 없이").original,undefined);
  assert.equal(read("오늘은 무엇을 읽을까요").english,undefined);
  assert.match(studyVerse(rows,"마태복음 10:20","아버지의 영 원어","ko").original,/Πατρὸς/);
});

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
