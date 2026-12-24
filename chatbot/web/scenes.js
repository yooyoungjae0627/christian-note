// 질문 본문, 제목과 항목을 해석해 브라우저 안에서 그린다.
// 모델이 만든 코드, 경로, URL을 실행하지 않는다. 원문은 글자 노드에만 놓는다.
const lessonArt = (() => {
  const paper = "/notebook.png";
  const ink = "#75583b", ochre = "#b98142", sage = "#728260", air = "#849c9c";
  const crops = {
    bible:[17,96,270,170], path:[309,99,241,168], ring:[625,124,158,98],
    boat:[850,103,233,148], home:[1117,81,272,173], sun:[20,377,254,135],
    wheat:[336,312,196,249], seed:[619,377,167,143], heart:[907,386,140,129],
    person:[1175,318,140,240], church:[6,612,287,198], water:[332,619,207,180],
    dove:[604,600,194,210], gift:[872,631,207,164], crown:[1141,646,231,136],
    people:[14,924,288,147], light:[340,908,178,154], scroll:[573,907,229,159],
    tree:[834,873,266,212], lamb:[1145,939,221,124],
  };
  const hints = [
    [/유월절|어린양/, "lamb"], [/떠나|아버지 집|귀가/, "home"], [/거듭|새 생명|성장|자라|열매/, "seed"],
    [/성령|^영$|오순절/, "dove"], [/말씀|성경|성서/, "bible"], [/사랑|마음|감정|^혼$/, "heart"],
    [/교제|함께|친구|조모임|모임|이웃/, "people"], [/서신|기록|편지|간증/, "scroll"],
    [/교회|예배당/, "church"], [/빛|깨달|기도/, "light"], [/주인|왕국|왕으로|통치|보상/, "crown"],
    [/용서|눈물|침례/, "water"], [/선물|은사/, "gift"], [/소망|부활|새 하늘/, "sun"],
    [/전도|수확/, "wheat"], [/삶|걸음|선택|방향/, "path"], [/성도|역할|섬기|몸/, "person"],
    [/약속|반지|결혼/, "ring"], [/배를|풍랑|파도/, "boat"],
  ];
  function picture(seed, w=240, h=156) {
    let state = 223;
    for (const ch of seed) state = (Math.imul(state,31) + ch.codePointAt(0)) >>> 0;
    const random = () => ((state = (Math.imul(state,1664525)+1013904223)>>>0) / 4294967296);
    const svg = svgElement("svg", { viewBox:"0 0 "+w+" "+h, class:"drawing", "aria-hidden":true,
      fill:"none", "stroke-linecap":"round", "stroke-linejoin":"round" });
    function add(tag, attrs) {
      const n = svgElement(tag, attrs);
      svg.append(n);
      return n;
    }
    function line(d,stroke=ink,width=1.35,fill="none",opacity=1) {
      add("path",{d,stroke,"stroke-width":width,fill,opacity});
    }
    //  종이 위의 선처럼 가장자리에 조금씩 짧은 획을 겹친다.
    function stroke(x,y,X,Y,color=ink,weight=1.2) {
      const length = Math.hypot(X-x,Y-y);
      const wobble = () => (random()-.5)*Math.min(3,length/10);
      for (const k of [1,.42]) {
        line("M"+x+" "+y+" Q"+((x+X)/2+wobble())+" "+((y+Y)/2+wobble())+" "+(X+wobble())+" "+(Y+wobble()),color,weight*k,"none",k);
      }
    }
    function draw(name,x,y,size,height=size) {
      const crop = Object.hasOwn(crops,name) ? crops[name] : crops.bible;
      const view = add("svg",{viewBox:crop.join(" "), x:x-size/2, y:y-height/2, width:size,height,overflow:"hidden",preserveAspectRatio:"xMidYMid meet"});
      // 뷰포트가 원래 비율과 다르면 meet의 빈 곳에 옆 그림이 비치지 않도록 맞춘다.
      const factor = Math.min(size/crop[2],height/crop[3]);
      const width = crop[2]*factor, high = crop[3]*factor;
      for(const [key,val] of Object.entries({x:x-width/2,y:y-high/2,width,height:high}))view.setAttribute(key,val);
      view.append(svgElement("image",{href:paper,width:1402,height:1122}));
    }
    function ground(x,y,width,color=ochre) {
      for(let i=0;i<width/3;i++){
        const v=random()-.5, a=x+width*v,b=y+(random()-.5)*12*(1-2*Math.abs(v));
        stroke(a,b,a+random()*14,b+random()*1.3,color,.4+random()*.45);
      }
    }
    function grass(x,y,n=14) {
      for(let i=0;i<n;i++){
        const a=x+random()*20,b=y+random()*4;
        stroke(a,b,a+random()*15-7,b-random()*14-2,random()>.45?sage:ochre,.9);
      }
    }
    function sky() {
      let d="M6 93";
      for(let i=0;i<4;i++) d+=" q28 "+(-random()*45-10)+" 56 0";
      line(d, sage,.9,"#ebedda",.72);
      for(let i=0;i<3;i++) {
        const x=27+random()*178, y=16+random()*27;
        line("M"+x+" "+y+" q5 -1 9 4 q2 -5 8 -6",ink,1.2,"none",.7);
      }
      grass(15,132);grass(200,133);
    }
    function note(x,y,width,height) {
      line("M"+x+" "+y+"l"+width+" -3v"+height+"l-"+width+" 3Z",ink,1.5,"#fffdf6");
      for(let i=1;i<height/10;i++)stroke(x+6,y+10*i,x+width-6,y+10*i-2,air,.65);
    }
    function writing() {
      note(54,27,124,109);
      for(let i=0;i<6;i++){
        const y=45+i*10;
        for(let x=65;x<65+random()*60+16;x+=14)line("M"+x+" "+y+"q2 -6 5 -1t7 -2",ink,.84);
      }
      line("M114 95L188 10l6 5-73 86-12 6Z",ink,1.4,"#edd5a7");
      stroke(117,97,190,13,ochre);
      line("M109 107l4 -7 3 3Z",ink,1,ink);
    }
    function chat(count) {
      const x=count>1?77:120;
      line("M"+(x-36)+" 24q0 -9 9 -9h54q10 0 10 9v26q0 8 -10 8h-28l-15 12 3 -12h-14q-9 0 -9 -8Z",ink,1.7,"#efe4c9");
      for(const a of [-13,0,13])add("circle",{cx:x+a,cy:37,r:2.8,fill:ink});
      if(count>1) {
        line("M136 12h49q9 0 9 10v19q0 8 -8 8h-9l3 11-16 -11h-27q-9 0 -9 -9V21q0 -9 8 -9Z",sage,1.7,"#e6ecd9");
        stroke(141,26,181,26,sage);stroke(141,34,167,34,sage);
      }
      draw(count>1?"people":"person",120,111,count>1?143:80,80);
    }
    function trail(back) {
      sky();
      const house=back?190:47,walker=back?67:171;
      draw("home",house,63,75);
      const road=back?"M193 84C34 81 186 115 51 143":"M50 84C220 81 64 115 187 143";
      line(road,"#ccae73",14,"none",.32);
      line(road,ochre,1.15);
      draw("person",walker,93,86);
      const x=back?103:77;
      line("M"+x+" 52q16 -13 36 -6l-6 -7m6 7-9 3",sage,1.9);
    }
    return {svg,draw,line,stroke,random,ground,grass,sky,writing,chat,trail,add};
  }

  function scene(data,i,question="") {
    const {label,detail,icon} = data.items[i];
    const name = label.replace(/^[①-⑥]\s*/, "");
    const context = question + " " + data.title;
    const {svg,draw,line,stroke,ground,grass,sky,writing,chat,trail,random} =
      picture(context + name + detail);
    const match = text => hints.filter(([pattern])=>pattern.test(text)).map(([,key])=>key);
    const subjects = [...new Set([...match(name),icon,...match(detail),...match(context)])]
      .filter(key=>Object.hasOwn(crops,key));
    const [main="bible",second] = subjects;
    if (/탕자|집을 떠남/.test(context + data.items[0].label) && /집을 떠|회개|돌아/.test(name)) {
      trail(!/떠/.test(name));
    } else if (/단톡|답장|채팅|온라인 조모임/.test(context+" "+name) && (i===0 || /대화|온라인/.test(name))) {
      chat(/대화|온라인/.test(name)?2:1);
    } else if (/일기|글로 다듬|필사|기록/.test(context) && i===0) {
      writing();
      draw(main,183,117,64,59);
    } else if (/다윗/.test(context) && /왕/.test(name)) {
      const groups = /전체/.test(name)?2:/유다/.test(name)?1:0;
      ground(120,141,180);
      for(let j=0;j<groups;j++)draw("people",j?191:49,113,88);
      draw("person",groups===1?145:120,99,66,91);
      draw("crown",groups===1?145:120,29,75);
    } else if (/가시/.test(name)) {
      line("M16 125 Q86 38 220 53",sage,4);
      for(let j=1;j<10;j++) {
        const t=j/10,x=16+140*t+64*t*t,y=125-174*t+102*t*t;
        line("M"+x+" "+y+(j%2?"l-10 -24 19 20Z":"l-2 25 11 -28Z"),ink,1,ochre);
      }
    } else if (/초실절|수확/.test(name)) {
      ground(120,136,178);
      for(let j=0;j<5;j++)draw("wheat",62+j*29,90-Math.sin(j*.8)*15,77,112);
    } else if (/혼|영|몸/.test(name) && /혼/.test(data.items.map(a=>a.label).join(""))) {
      ground(119,140,116);
      draw(name.startsWith("영")?"dove":name.startsWith("혼")?"heart":"person",120,76,132,124);
    } else if (["home","tree","path","church","boat","sun"].includes(main)) {
      sky();
      draw(main,120,91,165,113);
      if(main==="boat")for(let j=0;j<3;j++)line("M26 "+(128+j*9)+"q10 7 20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0",air);
      if(second && second!=="sun")draw(second,186,41,61,54);
    } else {
      const paired = second && (match(detail).includes(second) || match(name).length);
      const x = paired?91:120;
      ground(x,138,141);
      draw(main,x,83,paired?139:169,112);
      if(paired) {
        draw(second,180,45,85,69);
        line("M146 104q26 2 36 -17",sage,1);
      }
      if(["seed","wheat","lamb","person"].includes(main))grass(x-79,133);
      for(let j=0;j<5;j++) {
        const a=3.44+j*.24, r=75+random()*11;
        stroke(x+Math.cos(a)*66,83+Math.sin(a)*62,x+Math.cos(a)*r,83+Math.sin(a)*r,ochre);
      }
    }
    return svg;
  }

  function plan(data) {
    if(data.type!=="structure" || !/성막/.test(data.title) ||
      data.items.length!==3 || !/성소/.test(data.items[0].label) ||
      !/휘장/.test(data.items[1].label) || !/지성소/.test(data.items[2].label)) return null;
    const {svg,add,line,stroke} = picture(data.title,520,159);
    svg.setAttribute("class","floorplan");
    line("M27 25H303V136H27Z","none",0,"#f5ebce");
    line("M303 25H493V136H303Z","none",0,"#e1e8dc");
    for(const y of [23,27,134,138])stroke(27,y,493,y,ink,1.5);
    for(const x of [27,493])stroke(x,23,x,138,ink,2);
    for(let x=293;x<=312;x+=6)line("M"+x+" 24q7 20 0 40t0 36t0 36",ochre,2.7);
    for(const [x,y,word] of [[154,89,"성소"],[302,156,"휘장"],[401,89,"지성소"]])
      add("text",{x,y,fill:ink,"font-size":word==="휘장"?18:23,"text-anchor":"middle"}).textContent=word;
    return svg;
  }
  return {scene,plan};
})();
