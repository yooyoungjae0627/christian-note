import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";

// 웹뷰에 넣는 SVG의 내용과 노드 트리를 브라우저 없이 검사한다.
function svgElement(tag,attrs) {
  return {tag,attrs,children:[],
    setAttribute(k,v){this.attrs[k]=v;},
    append(...nodes){
      for(const n of nodes){
        if(n.parent)n.parent.children.splice(n.parent.children.indexOf(n),1);
        Object.defineProperty(n,"parent",{value:this,configurable:true});
        this.children.push(n);
      }
    },
    get lastChild(){return this.children.at(-1);},
    get nextSibling(){return this.parent?.children[this.parent.children.indexOf(this)+1];}
  };
}
const code=["illustrate","scenes"].map(name=>fs.readFileSync(new URL("../web/"+name+".js",import.meta.url),"utf8")).join("\n");
const art=vm.runInNewContext(code+"\nlessonArt",{svgElement});
function scene(label,detail,question="") {
  const svg=art.scene({type:"compare",title:"비교",items:[{label,detail}]},0,question);
  return JSON.stringify(svg,["tag","attrs","children","textContent","href","width","height","d","rx","data-concept"]);
}
test("낯선 장면도 이름을 보존하고 사용자 문자열을 HTML로 실행하지 않는다",()=>{
  const result=scene("별자리","<script>");
  assert.match(result,/별자리/);
  assert.doesNotMatch(result,/script|https?:|NaN/);
  assert.notEqual(scene("하늘","창조"),scene("땅","창조"));
});
test("수량과 사물, 이동 전후를 구분한다",()=>{
  const one=scene("첫날","하루치 거둠","매일 만나");
  const two=scene("다음 날","두 배를 거둠","매일 만나");
  assert.notEqual(one,two);
  assert.doesNotMatch(two,/notebook|NaN/);
  assert.notEqual(scene("배에 오름","바람이 그쳤어요"),scene("물 위를 걸음","배에서 내려요"));
  assert.equal(scene("무지개","구름"),scene("무지개","구름"));
});
