// 항목의 이름과 설명만 읽어 장면을 조립한다. 모델이 준 SVG나 URL은 받지 않는다.
const illustrate = (() => {
  const umber="#6d5236", green="#698059", gold="#c38e43", blue="#679095";
  // 같은 사물이라도 장면의 배경, 대상, 동작에 따라 크기와 위치가 달라진다.
  const things = [
    ["head",/^머리$|머리가|머리와/],["foot",/^발$|발이|발과/],
    ["wind",/호흡|숨결|불어넣/],["lamp",/지혜|깨달|이해|명철|판단|분별/],
    ["family",/가족|친족|친척|무리|이웃|공동체/],["voice",/하나님$|음성|말씀하|아버지의 영|성령|부르심/],
    ["basin",/씻|대야|수건/],["weigh",/평가|기준|저울|공의|판단하는/],
    ["rainbow",/무지개/],["door",/문에|문설주|문기둥|인방|집의 문|문틀|문짝|대문|피를 바/],
    ["hand",/손(?:이|을|에게|과|으로|의|$)|손길/],["eye",/눈(?:이|을|에|과|의|물|$)|보다|바라보|시선|들보|형제의 티/],
    ["well",/우물|물동이/],["spring",/샘물|생수|솟아|주는 물|주시는 물/],
    ["grain",/만나를|만나가|만나$|빵|양식|거두|거둠|먹을 것|하루치|하루 분량/],
    ["fruit",/열매|선악과|과일/],["sheep",/양 떼|양떼|어린양|숫양|양을|양들|^양$|아벨/],
    ["staff",/목자|양치기/],["hill",/땅|고향|지역|흙|밭|토양|육지|초원|가나안|골짜기/],
    ["cloud",/하늘|구름/],["boat",/그물|바다|물 위|풍랑|파도|물에 빠|배에|배로|바람/],
    ["house",/집|마을|고향|주막|여관/],["vine",/포도나무|가지|나무/],
    ["cross",/십자가|대속|죄를 대신|대신 죽|희생|채찍/],
    ["coins",/재물|돈|데나리|비용|용돈|보물|삯|대가/],["grave",/무덤|죽음|사망|장례/],
    ["scroll",/말씀|성경|기록|율법|계명|약속|언약|창세기|복음 \d+장/],
    ["heart",/마음|연민|사랑|용서|자비|감정|위로/],
    ["seed",/생명|영생|성장|자라|새싹/],["gift",/선물|은혜/],
    ["person",/사람|아담|이브|세리|바리새인|제자|아브|이삭|사마리아인|형제|친구|우리|몸|육신|부모|아버지|아들/],
  ];
  const actions = [
    ["give",/건네|전달|베풀|주셨|주시는|주심|내어주|선물|나누|섬기|도와|돕|받아|돌보/],
    ["go",/떠나|걸어|인도|데려|올라가|돌아|도착|따라가|향해|나아가/],
    ["speak",/기도|말하|질문|묻|대화|부르|외치|소리|고백|권면/],
    ["see",/바라|보게|발견|시선|보다|봤|살펴/],
    ["hide",/숨었|숨어|숨음|숨는|피해/],
  ];
  const find = (text,list) => list.filter(([,r])=>r.test(text)).map(([name])=>name);
  function render(p,data,i,question) {
    const {label,detail}=data.items[i];
    const name=label.replace(/^[①-⑥\d.\s]+/,"").trim();
    const topic=name+" "+detail;
    const frame=data.title+" "+question;
    const detected=[...new Set([...find(name,things),...find(detail,things)])];
    const action=find(topic,actions)[0];
    const {svg,add,line,stroke,draw,grass,ground,random}=p;
    // 도식 전용 그림이 있으면 우선한다.
    if(/탕자|씨(?:를)?\s*뿌|다윗|영과 혼|영·혼|가시와 징계|신앙 일기|단톡|회개와 구원/.test(frame) ||
       /가시|징계|부활|재림|휴거|환란|천년왕국|공중|초실절|유월절|상급|보상/.test(name))return false;
    const set = key=>detected.includes(key);
    // 같은 명사가 여러 번 나올 때에는 해당 단계에서 새로 등장하는 대상을 우선한다.
    const used=data.items.slice(0,i).flatMap(a=>find(a.label+" "+a.detail,things));
    const fresh=detected.findIndex(k=>!used.includes(k));
    if(fresh>0 && !find(name,things).length)detected.unshift(...detected.splice(fresh,1));
    const primary=detected[0];
    const backdrop= /포도나무|포도밭|포도송이/.test(frame+topic) && /가지|열매|포도/.test(topic);
    const flock=/목자|양치기/.test(frame) && /양인|양$|위로|돌봄|인도|보살|돌보|먹이/.test(topic);
    if(!primary&&!action&&!backdrop&&!flock)return false;

    function part(x,y,scale,fn,angle=0) {
      const g=add("g",{transform:"translate("+x+" "+y+") rotate("+angle+") scale("+scale+")"});
      fn();
      while(g.nextSibling)g.append(g.nextSibling);
    }
    function oval(cx,cy,rx,ry,fill,stroke="none",opacity=1){
      add("ellipse",{cx,cy,rx,ry,fill,stroke,opacity,"stroke-width":1.35});
    }
    function cloud(x,y,s) {
      part(x,y,s,()=>line("M-56 6Q-58 -9 -36 -10C-36 -38 3 -37 11 -17Q36 -24 39 -5Q60 -7 55 6Q-1 12 -56 6",blue,1.2,"#f1f5ed"));
    }
    function land(sky) {
      const x=sky?150:66;
      oval(x,57,30,30,"#f3d48e");
      for(let a=0;a<12;a++){
        const t=a*Math.PI/6;
        stroke(x+34*Math.cos(t),57+34*Math.sin(t),x+41*Math.cos(t),57+41*Math.sin(t),gold,.8);
      }
      cloud(72,53,.76);cloud(172,76,.53);
      if(sky){
        for(let j=0;j<4;j++)line("M"+(48+random()*120)+" "+(80+random()*30)+"q6 -2 10 5q2 -7 11 -7",umber,1.25);
      } else {
        line("M12 100Q56 46 101 81T226 77L221 120Q108 144 12 100",green,1,"#c8d3b0");
        line("M13 112Q64 130 121 95T227 110Q132 156 13 112",green,1,"#99b48b");
        line("M123 94Q212 97 118 133L76 130Q193 100 123 94",gold,1,"#f6dfac");
        grass(22,123,7);grass(187,126,7);
      }
    }
    function actor(x,y,s,robe,tilt=0){
      part(x,y,s,()=>{
        line("M-16 26Q-14 -15 -6 -18L8 -18Q15 -9 20 26Q3 32 -16 26Z",umber,1.5,robe);
        oval(1,-30,11,13,"#e1b587",umber);
        line("M-11 -28Q-14 -45 1 -45Q15 -44 12 -34L3 -37L-8 -23Z",umber,1,umber);
        stroke(-6,28,-7,34,umber,2);stroke(8,28,11,34,umber,2);
        stroke(-4,-8,-8,21,umber,.7);
        line("M2 -12Q11 2 25 -6",umber,3.5);
      },tilt);
    }
    function vine(x,y,ripe) {
      part(x,y,1,()=>{
        line("M-94 -22C-5 19 -26 -50 89 -29",umber,4);
        for(let j=0;j<6;j++){
          const a=j*28-78,b=-13-(j>2?17:0);
          part(a,b,.8,()=>line("M0 0Q-20 -21 -7 -36L0 -30L10 -42L14 -25L23 -24Q19 -4 0 0",green,1.2,j%2?"#8da970":"#abc28a"),j%2?41:-138);
        }
        if(ripe) {
          stroke(0,-24,0,-4,umber,2);
          for(let r=0;r<4;r++)for(let j=0;j<4-r;j++){
            const a=(j-(3-r)/2)*15,b=r*14-1;
            oval(a,b,9,10,["#8d7387","#766381","#a78695"][(r+j)%3],"#5b4958");
            oval(a-3,b-4,2,2,"#f9e7db");
          }
        }
      });
    }
    function motif(key,x,y,s) {
      part(x,y,s,()=>{
        switch(key) {
          case "head":
            line("M-30 42Q-17 13 -30 0C-68 -62 38 -72 34 -17L46 3L33 7Q35 31 15 25L13 43Z",umber,1.8,"#e4bc93");
            line("M-31 1C-74 -63 30 -76 34 -31Q18 -24 -5 -26L-10 0L-22 -4Z",umber,1.5,"#85613e");
            oval(21,-11,2.6,2.6,umber);
            line("M-15 6Q-29 -14 -9 -8M33 14Q27 17 23 14",umber,1.3);break;
          case "foot":
            line("M-45 -43L-9 -43Q-13 -8 4 2L47 20Q62 36 36 38H-35Q-57 39 -49 14Q-42 -5 -45 -43Z",umber,1.8,"#e6bc95");
            line("M-50 22Q4 31 53 26Q50 43 32 42H-36Q-50 42 -50 22",umber,1.6,"#ad804e");
            line("M-19 30L-5 -3L6 3L-3 29M15 29L26 11L37 15L29 29",umber,1.6,"#b28750");break;
          case "wind":
            line("M-65 -13H11C46 -13 20 -57 4 -32M-47 0H49C76 0 65 -34 43 -18M-60 13H20C59 13 25 54 12 30",blue,3);
            line("M-48 -25Q-26 -42 -9 -20Q-32 -12 -48 -25",green,1,"#acc285");break;
          case "voice":
            cloud(0,-19,1.1);
            for(let j=-3;j<=3;j++)stroke(j*10,-4,j*16,42-Math.abs(j)*6,gold,1.9);
            break;
          case "lamp":
            oval(0,22,37,16,"#d7a95f",umber);
            line("M-52 4Q-26 12 35 7Q38 28 2 30Q-32 29 -52 4Z",umber,1.6,"#dfa962");
            line("M-42 1Q-61 -13 -35 -43Q-15 -12 -42 1",gold,1.7,"#f3c461");
            line("M34 10Q65 -14 58 12T31 20",umber,2.4);
            for(let j=0;j<3;j++)stroke(-13,-16+j*6,3,-25+j*12,gold);break;
          case "family":
            actor(-25,0,1,"#acb19a",-4); actor(26,0,1,"#dbb77e",5);
            actor(0,19,.6,"#91acb2");break;
          case "weigh":
            stroke(0,38,0,-46,umber,3);stroke(-52,-28,52,-28,umber,2);stroke(-26,38,26,38,umber,4);
            for(const x of [-44,44]) {
              line("M"+x+" -28l-23 43h46Z",umber,1.3);
              line("M"+(x-23)+" 15q23 36 46 0Z",umber,1.5,"#dabb7e");
            }
            break;
          case "basin":
            line("M-65 -9Q0 84 65 -9Z",umber,1.8,"#d4b586");
            oval(0,-9,65,16,"#9ac7c7",umber);
            line("M18 -21L47 -17L40 41L10 37Z",blue,1.6,"#fff9e5");
            line("M-26 -52q-13 25 0 20t0 -20",blue,1.5,"#aacecc");
            break;
          case "staff":
            actor(-3,8,1.1,"#8da595");
            line("M29 44L29 -33Q28 -51 14 -42L13 -35",umber,3.5);break;
          case "person": actor(0,6,1.1,"#a9b7a0",action==="speak"?10:0);break;
          case "eye":
            line("M-63 0Q-4 -59 63 0Q2 52 -63 0Z",umber,2,"#fffdf7");
            oval(0,0,22,23,"#88a5a0",umber);oval(0,-1,11,13,"#384846");oval(6,-8,4,5,"white");
            if(/들보/.test(name))line("M-69 -34L70 3L66 19L-73 -18Z",umber,2,"#be8e53");
            else if(/티/.test(name))oval(31,-2,3,3,umber);
            else if(/눈물|울었/.test(topic))line("M40 19q-20 25 0 26q14 -1 0 -26",blue,1.2,"#badbe3");
            break;
          case "hand":
            line("M-15 46Q-15 30 -33 9L-45 -7Q-47 -21 -36 -13L-20 1L-25 -36Q-24 -49 -15 -42L-9 -10L-9 -48Q-6 -59 2 -50L4 -12L10 -42Q18 -50 21 -38L17 -6L27 -27Q38 -31 36 -18L29 13Q25 29 16 34L16 46Z",umber,1.6,"#e7c29c");
            line("M-20 3Q0 7 -1 25M-7 -2Q5 4 22 -1",umber,1);break;
          case "grain":
            line("M-57 -3Q-44 67 0 42Q47 56 57 -3Z",umber,1.8,"#c99b60");
            oval(0,-4,57,14,"#ebca8b",umber);
            for(let j=0;j<55;j++){
              const t=random()*2-1;
              oval(t*49,-5-random()*(1-t*t)*23,4,3,"#fff1c7",gold);
            }
            for(let j=-3;j<=3;j++)stroke(j*13,9,j*9,36,umber,1);
            line("M-47 19Q2 30 47 19",umber,1.5);break;
          case "well":
            line("M-43 -4V36Q0 59 43 36V-4Z",umber,1.7,"#d8c7a6");
            oval(0,-4,43,13,"#a4c7c9",umber);
            for(const a of [-34,34])stroke(a,-4,a,-42,umber,4);
            stroke(-45,-41,45,-41,umber,4);
            stroke(6,-40,6,-24,umber);
            line("M-5 -24h22l-4 18H-1Z",umber,1.5,"#ba8754");
            line("M-42 15Q0 32 42 15",umber,1);
            for(let j=-2;j<=2;j++)stroke(16*j,9,16*j,19,umber);break;
          case "spring":
            for(let j=0;j<4;j++)oval(0,32,64-j*14,15-j*3,j%2?"#dce8df":"#adcdce",blue);
            for(let j=-2;j<=2;j++)line("M0 31q"+j*12+" -102 "+j*24+" -48",blue,3);
            for(let j=0;j<14;j++)oval(random()*110-55,random()*55-49,1.7,3,blue);break;
          case "door":
            line("M-62 45V-23L0 -57L62 -23V45Z",umber,1.5,"#e6d3ac");
            line("M-69 -22L0 -62L69 -22",umber,5);
            line("M-25 45V-18H25V45Z",umber,2,"#ab845a");
            for(let j=-2;j<=2;j++)stroke(j*9,-15,j*9,42,umber,.8);
            if(/어린양|유월절|피[가를의 ]/.test(frame+topic))line("M-29 38V-23H29V38","#964e37",5);
            oval(16,16,3,3,"#f5d690");break;
          case "coins":
            for(let k=0;k<3;k++)for(let j=0;j<[4,7,3][k];j++)oval(k*35-35,27-8*j,22,7,"#e6bd61",umber);break;
          case "grave":
            line("M-73 37Q-49 -62 4 -51Q61 -45 75 37Z",umber,1.4,"#d5bf99");
            line("M-35 36V6A26 26 0 0 1 17 6V36Z",umber,1,umber);
            oval(25,7,32,33,"#b3ac98",umber);break;
          case "cross":
            line("M-7 44V-13H-35V-26H-7V-54H7V-26H35V-13H7V44Z",umber,1.5,"#bb8b58");break;
          case "fruit":
            oval(-11,4,24,29,"#d28053",umber);oval(11,4,24,29,"#cb7349");
            line("M0 -16q-2 -19 9 -26",umber,3);
            line("M4 -32q10 -20 31 -10q-8 16 -31 10",green,1,"#8da774");break;
          default:draw(({sheep:"lamb",house:"home",vine:"tree"})[key]||key,0,0,135,98);
        }
      });
    }
    if(/거둠|거두|하루치/.test(topic)&&/만나|빵|양식|하루치/.test(frame)) {
      const twice=/두\s*배|2배/.test(topic);
      const count=twice?2:1;
      for(let j=0;j<count;j++)motif("grain",120+(j-(count-1)/2)*99,94,twice ? .81 : 1);
      if(/내린|하늘/.test(topic)) {
        cloud(120,37,.84);
        for(let j=0;j<14;j++)oval(65+random()*106,48+random()*19,2,2,gold);
      } else if(!twice) {
        const days=name.match(/[첫둘셋넷다섯여섯]+째/g)||[];
        const n=days.length>1?3:1;
        for(let j=0;j<n;j++)oval(120+(j-(n-1)/2)*33,35,11,11,"#efc368",gold);
      }
      ground(120,133,152);
    } else if(flock){
      land(false);
      const many=/모든|여러|무리/.test(name);
      motif("sheep",125,98,many ? .58 : .78);
      if(many)motif("sheep",181,114,.49);
      if(many||/함께|위로|인도|돌보|데려/.test(topic))motif("staff",60,78,.92);
      if(/먹|배고/.test(topic))for(let j=0;j<3;j++)grass(45+j*12,114);
    } else if(/하나님$|아버지의 영|성령/.test(name)) {
      motif("voice",120,78,1.2);
    } else if(/숨음|숨었|숨어|숨는/.test(topic)) {
      ground(116,138,169);
      actor(91,90,.88,"#b2b899",14);
      draw("tree",138,81,151,120);
    } else if(set("rainbow")){
      for(let j=0;j<6;j++) {
        const r=87-j*6;
        line("M"+(120-r)+" 112a"+r+" "+r+" 0 0 1 "+r*2+" 0",["#cf8057","#e7aa52","#eac967","#94ad77","#77a5b1","#a598b5"][j],5);
      }
      cloud(48,115,.7);cloud(190,115,.65);
    } else if(backdrop || primary==="vine" && /포도/.test(frame)) {
      if(/나무|뿌리|몸통/.test(name))draw("tree",120,77,168,130);
      else vine(120,85,/송이|열매|맺/.test(topic)&&!/떨어|분리|없이|못/.test(topic));
    } else if(primary==="cloud" || primary==="hill"){
      land(primary==="cloud");
      if(/흙/.test(name))ground(124,131,132);
    } else if(primary==="boat") {
      const aboard=/배에(?!서)|배로|그물/.test(topic);
      const sinking=/빠지|가라앉|잠기/.test(topic);
      const storm=!/잠잠|그쳤|그침|멎|고요/.test(topic) && /바람|무섭|빠지|풍랑/.test(topic);
      cloud(82,40,.83);
      if(storm) for(let j=0;j<6;j++)stroke(120,28+6*j,165+random()*42,25+6*j,blue);
      if(aboard)draw("boat",124,70,144,93);
      else actor(126,sinking?115:75,.85,"#c9915e",sinking?24:storm?9:0);
      for(let j=0;j<4;j++)line("M17 "+(104+j*11)+"q12 "+(storm?-19:-8)+" 25 0t25 0t25 0t25 0t25 0t25 0t25 0t25 0",blue,1.6,"#cce1db");
    } else if(primary==="staff" && /목자/.test(name)) {
      ground(120,134,156);motif("staff",116,77,1.24);
    } else if(primary==="staff"||primary==="sheep"&&/목자/.test(frame)&&!/양$/.test(name)){
      ground(120,134,176);grass(27,130);grass(183,132);
      motif("staff",76,78,1.04);motif("sheep",164,102,.77);
    } else if(action==="go"&&!set("hand")&&!set("eye")){
      land(false);
      actor(83,90,.89,"#c78e60",6);
      motif(set("house")?"house":primary==="person"?"house":primary||"house",169,69,.56);
    } else {
      const objects=detected.filter(k=>!["rainbow","cloud","hill","boat"].includes(k));
      const first=objects[0]||"person";
      const second=objects[1];
      const pair=second && !["door","well","spring","hand","eye","grave","grain"].includes(first) && !/먼저|다음/.test(name);
      if(action==="give"&&!["wind","basin","eye","hand","grave","grain","door","cross","gift","voice"].includes(first)){
        ground(120,136,177);
        actor(55,95,.94,"#bc9662");
        part(185,95,1,()=>actor(0,0,.92,"#8ea797",6));
        svg.lastChild.setAttribute("transform","translate(185 95) scale(-1 1)");
        motif(objects.find(k=>k!=="person")||"heart",121,61,.61);
        line("M88 103q33 14 64 -5l-11 -1m11 1-5 9",green,1.9);
      } else if(action==="speak" && first==="person"){
        actor(87,90,1.1,"#a9b898",8);
        line("M117 20h71q9 0 9 11v19q0 10 -10 10h-45l-21 12 5 -12h-9q-10 0 -10 -10V30q0 -10 10 -10Z",umber,1.4,"#eee4c9");
        for(let j=0;j<3;j++)oval(137+j*15,40,3,3,umber);
        ground(87,134,93);
      } else {
        ground(120,136,148);
        motif(first,pair?85:120,84,pair ? .91 : 1.09);
        if(pair)motif(second,175,65,.65);
        if(["house","sheep","person","staff","vine","grave"].includes(first)) {
          grass(29,135,8);grass(184,135,8);
        }
      }
    }
    return true;
  }

  // 알려지지 않은 명사는 임의의 사물 대신 원문 표제와 항목 관계를 직접 그린다.
  function concept(p,data,i) {
    const {line,add,stroke}=p;
    const label=Array.from(data.items[i].label.replace(/^[①-⑥\d.\s]+/,"")).slice(0,16);
    const fill= ["#e6ecdb","#f3e6c7","#dce9e8","#f2ddd2"][i%4];
    line("M24 45Q80 21 200 39Q224 86 206 114Q136 127 25 108Q9 76 24 45",umber,1.4,fill);
    const half=Math.ceil(label.length/2);
    const lines=label.length>8?[label.slice(0,half),label.slice(half)]:[label];
    lines.forEach((s,j)=>add("text",{x:119,y:83+j*26-(lines.length-1)*12,fill:umber,"text-anchor":"middle","font-size":Math.min(28,168/s.length),"font-weight":600}).textContent=s.join(""));
    stroke(67,119,171,123,gold);
    if(data.type==="flow"&&i<data.items.length-1)line("M204 77h30l-8 -8m8 8-8 8",green,2);
    p.svg.setAttribute("data-concept","true");
  }
  return {render,concept};
})();
