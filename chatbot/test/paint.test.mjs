import {test} from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
import {buildIndex} from "../src/search.mjs";
import {backgroundFor,createGroundedAnswer} from "../src/retrieval.mjs";

const draw=vm.runInNewContext(fs.readFileSync(new URL("../web/paint.js",import.meta.url),"utf8")+"\npaintScene.compose");
test("서로 다른 새 장면을 반복 수와 위치, 회전으로 구성한다",()=>{
  const a=draw("wheel*4 50 30 50;arrow 20 60 80 60");
  assert.equal((a.match(/<circle/g)||[]).length,8);
  assert.notEqual(a,draw("wheel*5 50 30 50;arrow 80 60 20 60"));
  assert.match(draw("key@45 20 40 22"),/rotate\(45\)/);
  assert.match(draw("coin*300 50 35 30"),/×300/);
  assert.equal((draw(Array(14).fill("dot 1 1 2").join(";")).match(/<circle/g)||[]).length,14);
  assert.notEqual(draw("poly 4 20 8 4 12 20"),draw("box 4 20 8 4"));
});
test("장면의 임의 마크업, 과도한 반복과 잘못된 수치를 거른다",()=>{
  for(const code of ['<script> 2 3 4','__proto__ 1 2 3','constructor 2 3 4','dot NaN 1 2','boat*999999999 3 3 5','line 0 0 3 Infinity','bird 1 1 1 onload=x']) assert.equal(draw(code),"");
});
test("새로운 장절의 희소어가 같은 장의 실제 발화에 있을 때만 배경으로 연결한다",async()=>{
 const line="예레미야 18장에서 토기장이 이야기를 읽습니다.";
 const index=buildIndex(Array.from({length:500},(_,i)=>{
   const text=i?"일반 배경 설명":line;
   return {id:i,file:String(i),title:"강의",tier:"1순위",text,display:"[2:03](https://youtu.be/abcdefghijk?t=123) "+text};
 }));
 const title="예레미야 18:4",quote="토기장이";
 assert.equal(backgroundFor(index,title,{verse:{title,quote}})?.time,"2:03");
 assert.equal(backgroundFor(index,"다른 장",{verse:{title:"예레미야 9:2",quote}}),undefined);
 const ask=createGroundedAnswer({index,system:[],getVerse:async()=>[{ko:quote}],generate:async()=>JSON.stringify({answer:"본문 설명",background:98765,citations:[],diagram:{type:"none",title:"",items:[]}})});
 const d=await ask({question:"예레미야 9:2",session:{history:[]}});
 assert.equal(d.background,undefined);
});
import {createApp} from "../src/app.mjs";
test("같은 세션에서 성경 본문과 그림을 다시 요청하면 모델 호출을 생략한다",async()=>{
 let calls=0;
 const app=createApp({index:buildIndex([]), answerFn:async()=>{
   calls++;
   return {text:"답",verse:{quote:"본문"},diagram:{type:"compare"}};
 }});
 const body={sessionId:"session-0001",message:"본문을 비교해 주세요"};
 assert.equal((await app(body)).status,200);
 assert.equal((await app(body)).status,200);
 assert.equal(calls,1);
});
