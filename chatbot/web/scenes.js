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
    [/눈물|울었|울다|울음/, "water"], [/부인했|말했|자신했|배신|사람|아들|남편|아내/, "person"],
    [/연합|동행|지체|하나가|한마음|협력/, "people"], [/읽|공부|배우|기억/, "bible"],
    [/길|향해|걸어|돌아서|회개|돌아가/, "path"], [/경배|찬양|감사|믿음/, "light"],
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

  // 질문에 나온 지형·식물의 상태를 같은 축척으로 그려 비교한다.
  function field(p, label) {
    const {line,add,random,stroke,grass} = p;
    const rock = /돌|바위/.test(label), thorn = /가시/.test(label), road = /길/.test(label);
    line("M14 105 Q22 93 53 99 T149 97 Q220 93 225 106 L214 138 Q141 154 26 139Z","none",0,"#ebd8ba",.81);
    for(let j=0;j<75;j++) {
      const x=26+random()*186, y=105+random()*33;
      line("M"+x+" "+y+"l"+(1+random()*5)+" -1",ink,.5+random(),"none",.32);
    }
    line("M15 104Q52 96 107 100T225 101",ink,1.6);
    grass(21,101,8); grass(193,99,9);
    if (road) {
      line("M22 97Q51 80 119 77T183 53Q205 78 130 84T78 99",ochre,1,"#ead1a0");
      for(let j=0;j<5;j++)add("ellipse",{cx:65+j*25,cy:95-random()*6,rx:5,ry:3,fill:ochre,stroke:ink});
      line("M63 26Q99 19 122 48Q143 33 177 38Q140 41 120 61Q99 34 63 26Z",ink,1.3,ink);
      return;
    }
    if (rock) {
      for(let x=34;x<195;x+=47) {
        const y=106+random()*7;
        line("M"+x+" "+y+"l15 -6 19 2 14 21 -24 7 -28 -8Z","#827463",1,"#bcb7a7");
        line("M"+x+" "+y+"l18 -1 6 19 -25 -6Z","none",0,"#d6cfc0");
      }
    }
    const ripe=!rock&&!thorn;
    for(let k=0;k<(ripe?3:1);k++) {
      const x=ripe?87+32*k:119,h=rock?26:ripe?54+(k%2)*15:57;
      const bend=ripe?(k-1)*9:random()*10;
      const c=ripe?"#97813b":rock?"#ac8856":"#5f824c";
      for(let j=0;j<7;j++) {
        const dx=(random()-.5)*60,dy=rock?5:10+random()*29;
        line("M"+x+" 99q"+dx/4+" 9 "+dx+" "+dy,ink,.86,"none",.72);
      }
      line("M"+x+" 100q-3 -22 "+bend+" "+(-h),c,2.6);
      for(const d of [-1,1]) {
        const y=92-(d===1?h*.32:0);
        line("M"+x+" "+y+"q"+(d*15)+" -28 "+(d*37)+" -23q"+(-d*15)+" 22 "+(-d*37)+" 23",c,1,ripe?"#c0b46b":"#a0b17c");
        stroke(x,y,x+29*d,y-19,c,.8);
      }
      if(ripe) for(let j=0;j<8;j++) {
        const a=j%2?1:-1,b=x+bend,y=51-h+54-j*3;
        line("M"+b+" "+y+"q"+a*12+" -3 "+a*6+" -11q"+(-a*9)+" 6 "+(-a*6)+" 11",ochre,1,"#e7ae45");
        stroke(b+6*a,y-10,b+10*a,y-18,ochre,.6);
      }
    }
    if(thorn) for(let k=0;k<7;k++){
      const x=42+k*22,d=k%2?-1:1;
      let y=101,a=x;
      for(let j=0;j<4;j++){
        const b=a+random()*34-14,t=y-12-random()*10;
        stroke(a,y,b,t,ink,2);
        line("M"+a+" "+y+"l"+(d*12)+" -14 "+(-d*11)+" 8Z",ink,.8,"#9f8056");
        a=b;y=t;
      }
    }
  }

  // 가지 끝의 위치와 크기를 실제 항목 수와 이름 길이로 결정한다.
  function treePlan(data) {
    const {svg,line,add,random,ground,grass,stroke}=picture(JSON.stringify(data.items),540,229);
    svg.setAttribute("class","floorplan");
    ground(270,207,282); grass(162,205);grass(347,209);
    line("M212 207Q253 191 255 155L258 120L277 119Q272 185 322 208Q261 195 212 207",ink,1.6,"#cda370");
    for(let j=0;j<12;j++){
      const x=259+j*1.5;
      line("M"+x+" 128q-4 54 "+(j-6)*5+" 72",ink,.9,"none",.43);
    }
    data.items.forEach(({label},i)=>{
      const x=540*(i+.5)/data.items.length, y=64+Math.abs(x-270)*.085;
      const branch="M265 157C265 117 "+x+" 160 "+x+" "+y;
      line(branch,ink,10);line(branch,"#c59b66",6);
      // 여러 갈래 잔가지에 잎을 달되 글씨가 놓일 중심은 비운다.
      for(let j=0;j<13;j++){
        const a=j*.38-3.85+random()*.23,r=36+random()*24;
        const X=x+Math.cos(a)*r,Y=y+Math.sin(a)*r*.78;
        line("M"+x+" "+(y+33)+"Q"+(x+8*Math.cos(a))+" "+y+" "+X+" "+Y,ink,1.6);
        for(let k=0;k<4;k++){
          const angle=a*57.3 + (k%2?37:-37)+random()*24;
          const g=add("g",{transform:"translate("+(X+(k-2)*6*Math.cos(a))+" "+(Y+(k-2)*6*Math.sin(a))+") rotate("+angle+") scale("+(.55+random()*.42)+")"});
          const color=["#8c9a61","#6b8970","#b3b470","#cea352"][j%4];
          g.append(svgElement("path",{d:"M0 0Q6 -14 26 0Q10 15 0 0Z",fill:color,opacity:.82}),
            svgElement("path",{d:"M-3 0L19 0",stroke:ink,"stroke-width":.75}));
        }
      }
      add("ellipse",{cx:x,cy:y,rx:Math.max(27,label.length*12+8),ry:25,fill:"#fff9e8",stroke:ochre});
      add("text",{x,y:y+9,fill:"#334831","text-anchor":"middle","font-size":25,"font-weight":700}).textContent=label;
    });
    return svg;
  }

  function sanctuary(data) {
    const {svg,line,stroke,add,ground}=picture(data.title,540,212);
    svg.setAttribute("class","floorplan");
    ground(261,166,410);
    line("M28 155L104 75H506L429 155Z",ink,1.5,"#eed7a8");
    for(let x=46;x<428;x+=18)stroke(x,154,x+75,75,"#c99b59",.8);
    line("M104 75V16H506V75Z",ink,1.6,"#eed6a1");
    for(let x=110;x<505;x+=12)stroke(x,17,x,75,ochre,.9);
    line("M429 155L506 75V16L429 95Z",ink,1.5,"#b2986d");
    line("M28 155L104 75V16L28 95Z",ink,1.5,"#dec58e");
    for(const x of [28,104,429,506])stroke(x,x===28||x===429?93:15,x,x===28||x===429?156:77,ink,3);
    if(data.items.some(i=>/언약궤/.test(i.detail))) {
      line("M353 91L377 71H428L404 91V119H353Z",ink,1.6,"#e2ad43");
      line("M404 91L428 71V99L404 119Z",ink,1,"#b68036");
      line("M350 91H406L431 70H375Z",ink,1.5,"#f6d888");
      for(const y of [94,116])stroke(355,y,402,y,"#fae79d",2);
      for(const x of [360,396])add("circle",{cx:x,cy:104,r:3,stroke:ink});
    }
    for(let j=0;j<12;j++){
      const x=247+6.3*j, y=94-6.5*j;
      line("M"+x+" "+y+"l7 -7q-3 29 0 60l-7 7q-5 -24 0 -60",ink,.8,["#8c5860","#ba7c78","#85748d"][j%3]);
    }
    stroke(244,94,325,11,ink,3);
    for(const [x,y,word] of [[142,132,"성소"],[239,51,"휘장"],[375,190,"지성소"]])
      add("text",{x,y,fill:"#513a28","font-size":22,"font-weight":600,"text-anchor":"middle"}).textContent=word;
    stroke(256,56,275,78,ink);stroke(381,163,392,133,ink);
    return svg;
  }
  // 지형과 시간에 따라 배경과 전경을 겹쳐 그린다.
  function horizon(p,text) {
    const {add,line,random,grass,stroke}=p;
    const night=/환란|어둠|밤|고난|심판|시험/.test(text);
    const lift=/휴거|공중|올라/.test(text);
    const down=/재림|내려/.test(text);
    const x=65+random()*105;
    add("circle",{cx:x,cy:62,r:42,fill:night?"#b4c0ca":"#f3d288",opacity:.6});
    if(!night) for(let j=0;j<11;j++){
      const a=Math.PI*(1+j/10);
      stroke(x+Math.cos(a)*46,62+Math.sin(a)*46,x+Math.cos(a)*56,62+Math.sin(a)*56,ochre);
    }
    for(let k=0;k<3;k++){
      const y=94+k*18;
      let d="M8 "+y;
      d+="c42 "+(-25-random()*45)+" 72 5 112 -18s75 "+(-random()*39)+" 112 18";
      line(d+"L226 "+(y+8)+"H13Z",sage,.75,["#d8e1d8","#b4c3ad","#8eab86"][k]);
    }
    if(lift || down){
      for(let j=0;j<3;j++) {
        const a=91+j*29,b=down?100-j%2*17:24+j%2*17;
        line("M"+a+" "+b+"l-6 "+(down?-9:9)+"m6 "+(down?9:-9)+"l6 "+(down?-9:9)+"M"+a+" "+b+"v"+(down?-51:51),ink,2);
      }
    } else if(/새 땅|왕국|땅|마을/.test(text)){
      for(let k=0;k<7;k++){
        const a=38+k*22,b=106+random()*15,h=12+random()*21;
        line("M"+a+" "+b+"v-"+h+"l10 -8 10 8v"+h+"Z",ink,1,"#f6edcf");
        line("M"+a+" "+(b-h)+"l10 -8 10 8Z",ink,.85,"#bb794b");
        stroke(a+10,b,a+10,b-8,ink,4);
      }
    }
    grass(15,137,9);grass(190,137,9);
  }

  function embrace({line,add,ground,stroke}) {
    ground(122,142,135);
    line("M62 135Q64 67 84 45Q98 33 124 55L135 136Q92 143 62 135",ink,1.8,"#97aba0");
    line("M119 134Q104 80 129 63Q164 51 180 137Q146 144 119 134",ink,1.8,"#e0af7d");
    for(const [x,y,r] of [[102,36,20],[135,53,16]]) {
      add("circle",{cx:x,cy:y,r,fill:"#f2cf9e",stroke:ink,"stroke-width":1.5});
      line("M"+(x-r)+" "+y+"q0 -31 "+(r*2)+" -8q-16 -2 -22 18Z",ink,1,x===102?"#c1b298":ink);
    }
    line("M75 66Q81 112 157 82L153 70Q100 80 95 55",ink,1.8,"#a0b9ac");
    line("M161 77Q151 112 93 95L88 105Q160 131 169 90",ink,1.5,"#e7b883");
    for(let k=0;k<5;k++)stroke(78+k*9,114,75+k*9,133,sage,.7);
  }

  function correction({line,stroke,ground,grass}) {
    ground(119,139,160);grass(140,137);
    stroke(123,19,123,140,ink,4);
    line("M99 140Q130 90 109 74T109 21",sage,3);
    for(const y of [52,87]){
      line("M110 "+y+"q-30 -30 -50 -22q15 31 50 22",sage,1,"#a3b478");
      line("M111 "+y+"q28 -35 59 -27q-19 32 -59 27",sage,1,"#849e76");
    }
    for(let i=0;i<3;i++)stroke(107,69+i*3,129,65+i*3,ochre,2);
  }

  function scene(data,i,question="") {
    const {label,detail,icon} = data.items[i];
    const name = label.replace(/^[①-⑥]\s*/, "");
    const context = question + " " + data.title;
    const p = picture(context + name + detail);
    const {svg,draw,line,stroke,ground,grass,sky,writing,chat,trail,random} = p;
    const topic = name+" "+detail;
    const match = text => hints.filter(([pattern])=>pattern.test(text)).map(([,key])=>key);
    const subjects = [...new Set([...match(name),icon,...match(detail),...match(context)])]
      .filter(key=>Object.hasOwn(crops,key));
    const [main,second] = subjects;
    if (/씨(?:를)?\s*뿌|좋은 (?:땅|토양)|가시나무/.test(context+data.items.map(a=>a.label).join(" ")) && /길가|바위|돌밭|가시|좋은/.test(name)) {
      field(p,name);
    } else if (/탕자|집을 떠남/.test(context + data.items[0].label) && /품에|안아|안으|만난|껴안/.test(topic)) {
      embrace(p);
    } else if (/탕자|집을 떠남/.test(context + data.items[0].label) && /떠|회개|돌아|걸어/.test(topic)) {
      trail(!/떠/.test(topic));
    } else if (/징계|바로잡/.test(name)) {
      correction(p);
    } else if (/공중/.test(name) && /혼인|결혼/.test(detail)) {
      sky();
      draw("ring",120,68,124,86);
    } else if (/예수.*부활|빈 무덤/.test(name)) {
      sky();
      line("M27 129Q38 28 112 29Q181 20 214 129Z",ink,1.6,"#dfc59b");
      line("M61 129V93A36 36 0 0 1 133 93V129Z",ink,2,"#554c3f");
      p.add("circle",{cx:170,cy:94,r:41,fill:"#c1b9a5",stroke:ink,"stroke-width":2});
      for(let k=0;k<28;k++){
        const a=k/27*Math.PI;
        stroke(170+37*Math.cos(a),94+37*Math.sin(a),170+31*Math.cos(a),94+30*Math.sin(a),ink,.8);
      }
      ground(119,134,162);
    } else if (/환란/.test(name) && !/시작|끝/.test(name)) {
      line("M33 63Q11 32 62 37Q74 -1 121 22Q166 4 177 36Q212 24 212 65Z",air,1.6,"#9aa6aa");
      for(let j=0;j<25;j++){
        const x=42+random()*162,y=68+random()*41;
        stroke(x,y,x-7,y+14,air);
      }
      line("M113 45L87 91H109L90 138L147 74H120L147 45Z",ochre,1.5,"#f7d685");
    } else if (/휴거|재림|새 하늘|환란|부활|천년왕국|공중/.test(name)) {
      horizon(p,topic);
    } else if (/보상|상급|^상$/.test(name)) {
      ground(120,135,132);
      draw("crown",120,85,155,91);
    } else if (/선물/.test(topic) && /구원|믿음|은혜/.test(topic)) {
      ground(120,137,151);
      draw("gift",120,83,146,107);
    } else if (/단톡|답장|채팅|온라인 조모임/.test(context+" "+name) && (i===0 || /대화|온라인/.test(name))) {
      chat(/대화|온라인/.test(name)?2:1);
    } else if (/일기|글로 다듬|필사|기록/.test(context) && i===0) {
      writing();
      draw(main,183,117,64,59);
    } else if (/다윗/.test(context) && /왕|선택/.test(topic)) {
      const groups = /전체|통일|온 이스라엘/.test(topic)?2:/유다/.test(topic)?1:0;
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
    } else if (/서로|나누|도와|돕|섬기|전하|전해|전달/.test(topic)) {
      // 행동의 주체와 대상을 배치하고, 나누는 것이 분명할 때만 가운데에 그린다.
      const object = subjects.find(k=>["bible","heart","gift","light","scroll","wheat"].includes(k));
      const mutual = /서로|함께|나누/.test(topic);
      ground(119,133,174);
      draw("person",50,81,72,102);
      draw(mutual?"person":"people",mutual?190:179,mutual?81:105,mutual?72:116,mutual?102:63);
      if(object)draw(object,119,46,78,67);
      line("M84 88q35 18 70 0l-9 -2m9 2-4 8",sage,1.8);
      if(mutual)line("M84 88l9 -2m-9 2 4 8",sage,1.8);
    } else if (!main) {
      // 모르는 대상을 특정 물건으로 표현하지 않고 단계 또는 관계만 나타낸다.
      const count=data.items.length;
      for(let j=0;j<count;j++){
        const x=120+(j-(count-1)/2)*Math.min(42,184/count);
        if(j)stroke(x-Math.min(42,184/count),78,x,78,ochre);
        p.add("circle",{cx:x,cy:78,r:j===i?13:8,stroke:ink,fill:j===i?"#daaa57":"#fffaf1"});
      }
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

  function plan(data,question="") {
    const labels=data.items.map(a=>a.label);
    if(["structure","compare","group"].includes(data.type) && /성막|지성소/.test(question+data.title) && labels.some(a=>/지성소/.test(a)) &&
       labels.some(a=>/성소/.test(a) && !/지성소/.test(a)) && labels.length<=3) return sanctuary(data);
    if(data.type==="structure" && /나무|세 갈래|가지로/.test(question) &&
        labels.every(a=>a.length<=3)) return treePlan(data);
    return null;
  }
  return {scene,plan};
})();
