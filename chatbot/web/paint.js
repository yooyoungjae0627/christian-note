// Local vector vocabulary. Path data belongs to the app, never to the answer.
const paintScene = (() => {
  const ink="#624e3d", leaf="#80985f", moss="#436d59", sky="#94bdc1", sea="#49818b",
    wheat="#edbc60", sand="#edd4a2", paper="#fff9e9", clay="#c47750", skin="#edbb85";
  const stroke=(d,fill="none",color=ink,w=1.15)=>'<path d="'+d+'" fill="'+fill+'" stroke="'+color+'" stroke-width="'+w+'"/>';
  const circle=(x,y,r,c)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>';
  const at=(x,y,s,d,a=0)=>'<g transform="translate('+x+' '+y+') rotate('+a+') scale('+s+') translate(-20 -20)">'+d+'</g>';
  const rays=Array.from({length:12},(_,i)=>at(20,20,1,stroke("M20 2v4","none",wheat,1.6),i*30)).join("");
  function actor(pose,coat=moss){
    const arms={lift:"M14 20L8 14L8 5M25 20L32 14L32 5",walk:"M16 18L8 25M23 18L31 23",run:"M16 17L6 22L2 16M24 18L32 20L37 13",bow:"M20 19L33 28",kneel:"M20 19L28 23L31 16"}[pose]||"M15 17L11 26M24 17L29 25";
    const legs={run:"M18 28L9 35L3 31M23 27L32 31L34 38H38",walk:"M18 26L10 37H14M21 26L29 37H33",kneel:"M16 27V34H6M22 27L30 33H20"}[pose]||"M16 27V37H19M23 27V37H27";
    const body=stroke(arms,"none",skin,3)+stroke("M14 14Q20 11 25 15L29 30Q19 33 10 30Z",coat)+stroke("M14 16Q20 24 25 20M16 23l-1 6","none",sand)+circle(20,9,5.6,skin)+stroke("M15 13Q10 2 20 2Q26 2 26 7L20 6L17 11Z",ink)+circle(23,9,.75,ink);
    return stroke(legs,"none",ink,2.6)+(pose==="bow"?'<g transform="rotate(49 19 28)">'+body+'</g>':body);
  }
  const waves=(h,c)=>[0,1,2].map(i=>stroke("M1 "+(13+i*8)+"q5 "+(-h)+" 10 0t10 0t10 0t9 0","none",c,2)).join("");
  const seed=stroke("M4 27Q13 3 36 12Q31 37 4 27Z",wheat)+stroke("M6 27L26 17");
  const jar=stroke("M13 4H27L25 11C43 29 28 38 20 38S-3 27 15 11Z",clay)+stroke("M9 18Q20 22 31 18M9 22Q20 26 31 22","none",sand,2)+stroke("M13 5Q20 1 27 5Q20 9 13 5Z",ink);
  const art={
    person:actor("stand"), walk:actor("walk"),run:actor("run",clay),lift:actor("lift"),bow:actor("bow"),kneel:actor("kneel",clay),
    fall:at(20,21,1,actor("stand"),90),
    angel:stroke("M17 19Q2 -8 1 10Q1 27 19 26Q38 29 39 8Q33 0 17 19Z",paper)+actor("stand",sand),
    crowd:at(11,20,.63,actor("stand",sky))+at(29,20,.63,actor("stand",clay))+at(20,24,.78,actor("stand")),
    hand:stroke("M12 37L9 28L2 17Q3 13 11 20L9 6Q11 2 14 6L16 15V3Q18 0 20 3L21 15L23 4Q27 2 27 6L26 16L30 9Q34 7 34 12L31 27L26 37Z",skin)+stroke("M11 20Q19 20 19 26"),
    eye:stroke("M2 20Q19 0 38 20Q20 40 2 20Z",paper)+circle(20,20,9,sea)+circle(20,20,5,ink)+circle(23,17,2,paper),
    mouth:stroke("M2 18Q15 10 20 14Q25 10 38 18Q21 39 2 18Z",clay)+stroke("M3 18Q20 23 37 18"),
    heart:stroke("M20 36C-18 10 12 -6 20 11C31 -6 56 12 20 36Z",clay),
    chain:Array.from({length:4},(_,i)=>at(8+8*i,20,.4,stroke("M4 20Q4 8 20 8T36 20T20 32T4 20Z","none",sea,4),i%2?35:-35)).join(""),
    bed:stroke("M2 10V32M38 16V32M2 26H38","none",ink,2)+stroke("M3 18H37V25H3Z",sky)+stroke("M4 16h9v5H4Z",paper),
    crown:stroke("M4 10L13 20L20 5L27 20L36 10L32 32H8Z",wheat)+stroke("M8 28H32"),
    robe:stroke("M14 3L2 12L6 20L11 16L8 37H32L29 16L34 20L38 12L26 3L20 9Z",sky),
    book:stroke("M2 8Q10 5 20 11Q30 5 38 8V31Q28 28 20 34Q11 28 2 31Z",paper)+stroke("M20 11V34M6 15l10 2M6 20l10 2M24 17l10 -2M24 22l10 -2"),
    scroll:stroke("M4 4H33Q39 5 36 10H32V35H7Q1 34 4 30H8V9H4Z",sand)+stroke("M13 12H27M13 17H26M13 22H25M13 27H23"),
    light:rays+circle(20,20,9,"#edbc6055"),sun:rays+circle(20,20,11,wheat),
    lamp:stroke("M3 21Q20 26 35 16Q35 33 20 34Q8 34 3 21Z",wheat)+stroke("M32 16Q25 13 34 2Q39 14 32 16Z",clay),
    coin:circle(20,20,17,ink)+circle(20,20,16,wheat)+circle(20,20,12,sand)+stroke("M20 11V29M15 15H25M15 24H25"),
    jar,fulljar:jar+stroke("M13 5Q20 1 27 5Q20 9 13 5Z",wheat,wheat),
    basket:stroke("M8 18C6 -1 34 -1 32 18","none",clay,3)+stroke("M2 15Q20 11 38 15L32 33Q20 37 8 33Z",wheat)+stroke("M4 18Q20 22 36 18M6 24Q20 28 34 24M8 30H32M11 20L14 33M19 21V34M28 20L25 33"),
    bread:stroke("M3 25C-1 5 37 3 37 23Q37 34 10 31Q3 31 3 25Z",wheat)+stroke("M10 14l4 7M18 10l4 8M27 11l4 6","none",paper,2),
    fish:stroke("M2 20Q11 3 29 16L38 9V31L29 24Q11 37 2 20Z",sky)+circle(10,18,1.8,ink)+stroke("M14 12Q21 20 14 28"),
    seed,leaf:stroke("M3 32Q3 5 37 5Q36 34 3 32Z",leaf)+stroke("M2 34L30 12M15 23V14M19 20H28"),
    wheat:[-22,0,22].map(a=>at(20,21,.86,stroke("M20 1V39")+[6,13,20].map(y=>stroke("M20 "+y+"l-7 -4q-1 8 7 9q8 -1 7 -9Z",wheat)).join(""),a)).join("")+stroke("M14 27L26 29","none",clay,3),
    fruit:stroke("M20 12C-5 -3 2 44 20 35C39 43 44 -3 20 12Z",clay)+stroke("M20 12Q20 2 31 3Q29 9 20 10",leaf),
    tree:stroke("M18 37L19 18L12 11L21 17L29 10L22 21L24 37Z",clay)+circle(12,17,10,leaf)+circle(28,16,10,moss)+circle(20,11,10,leaf)+stroke("M20 26L13 17M21 22L27 16"),
    thorn:stroke("M4 37L31 5L25 6M12 36L9 4L3 9M38 32L4 12M28 30L34 24L37 25M19 21L21 12","none",moss,2),
    flower:stroke("M20 16V38L11 28","none",leaf,2)+[0,72,144,216,288].map(a=>at(20,15,1,circle(20,12,6,clay),a)).join("")+circle(20,15,5,wheat),
    ant:stroke("M10 20L5 12M9 19L1 17M20 20L12 10M21 20L22 9M21 20L32 11M20 20L10 30M20 20L22 32M21 20L33 29","none",ink,2)+circle(10,20,5,ink)+circle(20,20,4,ink)+circle(30,20,7,ink),
    bird:stroke("M19 19Q13 7 1 6L6 14L3 13Q8 23 17 24L14 33L25 31L22 23Q33 21 39 5L31 9L34 4Q25 6 21 17L16 14L12 17Z",clay)+stroke("M7 12L14 18M32 11L25 18","none",sand),
    sheep:stroke("M11 22V33M25 22V33","none",ink,3)+stroke("M5 23Q0 14 9 13Q13 4 21 10Q33 6 31 21Q25 32 5 23Z",paper)+circle(32,17,6,ink)+circle(34,16,1,paper),
    snake:stroke("M31 6Q5 1 15 15T17 27Q0 22 7 37","none",moss,5)+circle(30,6,5,moss)+circle(32,5,1,ink),
    donkey:stroke("M8 34V22L3 17L20 18L29 9L27 1L33 9L39 17L34 19L28 17L24 25V35L20 25H12Z",sand),
    star:stroke("M20 1L24 14L38 16L27 24L31 38L20 29L8 38L12 24L1 16L16 14Z",wheat),
    cloud:stroke("M8 29Q-6 21 9 16Q15 0 27 14Q41 11 38 26Q34 31 8 29Z",paper,sea),
    rain:Array.from({length:6},(_,i)=>stroke("M"+(8+i*5)+" 9l-6 12m6 0l-6 12","none",sea,1.6)).join(""),
    fire:stroke("M20 38Q-1 35 9 13L14 21Q22 9 18 1Q37 15 28 23L34 17Q39 38 20 38Z",clay)+stroke("M20 37Q9 34 22 19Q31 34 20 37",wheat,wheat),
    rock:stroke("M1 29L9 13L25 9L34 16L39 30Z","#adb1a4")+stroke("M9 13L18 20L34 16M18 20L15 30"),
    hill:stroke("M1 32L14 7L23 19L29 14L39 32Z",leaf),
    sand:stroke("M1 26Q8 16 16 20T39 21V30H1Z",sand)+stroke("M10 24h2M19 27h1M31 25h2"),
    river:waves(3,sky),wave:waves(12,sea),sea:waves(.7,sea),
    boat:stroke("M1 24L39 22L31 33H9Z",clay)+stroke("M20 24V2L34 18H20Z",paper)+stroke("M17 8L7 20H17Z",sand),
    rudder:stroke("M4 6L32 8L31 34L21 29V11L4 9Z",clay),
    net:stroke("M2 6L36 30L5 18L24 37L18 3L31 32L8 6L15 34L36 5L5 24L30 10","none",sea),
    house:stroke("M6 17H34V36H6Z",sand)+stroke("M2 19L20 4L38 19Z",clay)+stroke("M16 36V24H24V36",moss),
    ruin:stroke("M2 35L8 18L16 30L21 17L24 29L36 17L38 36Z",sand)+stroke("M3 17L10 10L24 21L11 20L5 29Z",clay)+stroke("M16 26L26 28L34 22L29 37Z",clay),
    tower:stroke("M9 37L12 11H8V3H14V7H18V3H23V7H27V3H32V11H28L31 37Z",sand)+stroke("M19 16v5h3v-5ZM16 37V28H23V37",ink),
    wall:stroke("M1 8H39V34H1Z",sand)+stroke("M1 17H39M1 25H39M10 8V17M23 8V17M17 17V25M31 17V25M10 25V34M24 25V34"),
    door:stroke("M8 38V12Q20 -5 32 12V38Z",clay)+circle(26,24,2,wheat),
    open:stroke("M11 36V6H33V36Z",paper)+stroke("M11 6L2 2V32L11 36Z",clay)+stroke("M17 23H37L32 18M37 23L32 28","none",leaf,2),
    gate:stroke("M4 37V7H36V37H29V18Q20 7 11 18V37Z",sand),
    ladder:stroke("M11 1V39M29 1V39M11 6H29M11 13H29M11 20H29M11 27H29M11 34H29","none",ink,2.5),
    cross:stroke("M20 2V38M6 13H34","none",ink,4),
    altar:stroke("M3 12H37V18H33V31H37V36H3V31H7V18H3Z",sand)+stroke("M7 18H33M7 31H33"),
    sword:stroke("M4 36L15 24L12 20L32 2H38L36 10L18 27L15 24M8 17L23 32",sky),
    horn:stroke("M3 5Q1 38 37 27L38 23Q10 23 18 3Z",wheat)+stroke("M3 5Q13 10 18 3"),
    tool:stroke("M7 36L29 7","none",ink,3)+stroke("M17 3L36 14L30 19L11 9Z",sky),
    broom:stroke("M31 2L16 24","none",ink,3)+stroke("M14 18L2 28L19 38L22 23Z",wheat)+stroke("M8 30L15 23M14 33L18 26"),
    cup:stroke("M7 4H33Q33 21 20 23V34L30 36H10L20 34V23Q7 20 7 4Z",wheat),
    drop:stroke("M20 2Q-6 35 20 37Q46 35 20 2Z",sky)+stroke("M12 24Q12 31 18 32","none",paper,2),
    well:stroke("M5 21H35V36H5ZM8 21V10H32V21M3 10L20 2L37 10Z",sand)+stroke("M20 10V24M5 29H35"),
    pit:stroke("M2 16Q20 5 38 16L27 35H12Z",ink),
    wheel:circle(20,20,17,ink)+circle(20,20,14,sand)+stroke("M20 5V35M5 20H35M9 9L31 31M9 31L31 9"),
    rope:stroke("M8 2Q26 13 11 23T24 34Q38 28 32 5","none",clay,2.5),
    bowstring:stroke("M5 4Q41 4 34 36ZM2 37L33 6"),
    stone:stroke("M5 28L7 16L18 9L30 11L36 23L26 30Z","#a0a799"),
    shield:stroke("M4 6L20 2L36 6Q39 28 20 38Q3 28 4 6Z",sky)+stroke("M20 5V33"),
    gift:stroke("M4 12H36V36H4Z",clay)+stroke("M20 36V10Q6 0 9 10L20 12Q35 0 31 10L20 12M4 18H36","none",wheat,3),
    scale:stroke("M20 4V36M8 36H32M6 10H34M7 11L1 25H14L7 11M33 11L26 25H39L33 11",wheat),
    clock:circle(20,20,18,ink)+circle(20,20,16,paper)+stroke("M20 9V20L28 25","none",ink,2),
    lock:stroke("M10 18V12Q20 -7 30 12V18","none",ink,3)+stroke("M6 17H34V36H6Z",wheat)+circle(20,26,3,ink),
    key:circle(12,13,9,wheat)+circle(12,13,5,paper)+stroke("M17 19L34 36M28 30L32 26M32 34L36 30","none",clay,3),
    table:stroke("M3 12H37V17H3Z",sand)+stroke("M7 18V34M33 18V34","none",ink,3),
    food:stroke("M3 20Q20 -4 37 20Z",sand)+stroke("M2 20H38Q32 35 20 34Q6 33 2 20Z",sea),
    path:stroke("M17 3Q38 15 18 24L34 38H5Q0 26 17 18T17 3",sand)
  };
  function compose(code){
    if(typeof code!=="string" || code.length>480)return "";
    let result="";
    for(const cmd of code.split(";").slice(0,24)){
      const [id,...args]=cmd.trim().split(/[ ,]+/);
      const nums=args.map(Number);
      if(nums.length>24 || !nums.every(v=>Number.isFinite(v)&&Math.abs(v)<=150))continue;
      const [x,y,size,h]=nums;
      if(["poly","line","arrow"].includes(id)&&nums.length>=4&&nums.length%2===0){
        result+=stroke("M"+nums.join(" ")+(id==="poly"?"Z":""),id==="poly"?sand:"none",id==="arrow"?clay:ink,1.6);
        if(id==="arrow")result+=at(size,h,1,stroke("M15 17L20 20L15 23","none",clay,1.6),Math.atan2(h-y,size-x)*180/Math.PI);
        continue;
      }
      if(nums.length<3||size<1)continue;
      if(id==="dot"){result+=circle(x,y,size/2,clay);continue}
      if(id==="box"&&h>0){result+=stroke("M"+(x-size/2)+" "+(y-h/2)+"h"+size+"v"+h+"h-"+size+"Z",sand);continue}
      const match=id.match(/^([a-z]+)(?:\*(\d{1,6}))?(?:@(-?\d{1,3}))?$/);
      if(!match||!Object.hasOwn(art,match[1]))continue;
      const [,name,count="1",turn="0"]=match;
      if(!+count)continue;
      const n=+count>24?1:+count;
      // A narrow strip near an edge needs a wider grid than a centered object.
      const available=Math.max(24,2*Math.min(y,70-y));
      const cols=Math.min(n,Math.ceil(Math.sqrt(n*Math.max(1,size/available))));
      const rows=Math.ceil(n/cols);
      const cell=Math.min(size,100,(n===1?70:Math.max(available,12*rows))*cols/rows,70*cols/rows)/cols;
      const cx=Math.max(cell*cols/2,Math.min(x,100-cell*cols/2));
      const cy=Math.max(cell*rows/2,Math.min(y,70-cell*rows/2));
      for(let i=0;i<n;i++){
        const row=Math.floor(i/cols), width=Math.min(cols,n-row*cols);
        result+=at(cx+(i%cols-(width-1)/2)*cell,cy+(row-(rows-1)/2)*cell,cell/40,art[name],+turn);
      }
      if(+count>24)result+='<text x="'+cx+'" y="65" text-anchor="middle" font-size="10" stroke="'+paper+'" stroke-width="3" paint-order="stroke" fill="'+ink+'">×'+Number(count)+'</text>';
    }
    return result;
  }
  function render(item){
    const drawing=compose(item.art);
    if(!drawing)return null;
    const svg=document.createElementNS("http://www.w3.org/2000/svg","svg");
    svg.setAttribute("viewBox","-2 -2 104 74");
    svg.setAttribute("class","drawing");
    svg.setAttribute("aria-hidden","true");
    // Only local paths and finite numbers reach SVG. No model-supplied markup.
    svg.innerHTML='<g stroke-linecap="round" stroke-linejoin="round">'+drawing+'</g>';
    return svg;
  }
  render.compose=compose;
  return render;
})();
