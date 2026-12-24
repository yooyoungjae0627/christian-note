// 검색과 출처 복원은 서버에서 한다. 모델에는 이번 요청에만 쓰는 줄 번호를 준다.
import { search, tokenize } from "./search.mjs";
import { teachingHint } from "./prompt.mjs";
import { plain } from "./format.mjs";
import { focusPhrases, studyVerse, groundedRef } from "./study.mjs";

const NO_MATCH = "어떤 상황이나 성경 구절이 궁금하신가요? 관련된 장절이나 강의에서 들은 표현을 한 가지 더 알려 주세요.";
const refPattern = /([가-힣]{2,12})\s*(\d{1,3})(?:\s*:\s*|장\s*)(\d{1,3})(?:\s*[-~]\s*(\d{1,3}))?\s*절?/;
const reference = (q) => q.match(refPattern)?.slice(1);

export function keywords(question) {
  return (question.normalize("NFC").match(/[가-힣]+|[a-z]+|\d+/gi) ?? [])
    .filter(w => !/^(어떻게|무엇.*|어떤|무슨|다른가요|다르나요|다를까요|차이.*|궁금.*|알려.*|설명.*|주세요|줘요|해주세요|해줘.*|왜|언제|뜻.*|의미.*|관련.*|그럼|그러면|그렇다면|거예요|대해|있나요|인가요|누구.*|나요|에서|하나요|하면|단어|하신|말인가요|구절|말씀|장|절)$/.test(w))
    .map(w => w.replace(/(.+?)(이라는|이라고|이란|이랑|인가요|일까요|이에요|이세요|에게|에서|은|는|이|가|을|를|과|와|의|로|란|란요)$/, "$1"))
    .filter(w => !/^(것|없나요|절|장)$/.test(w)).join(" ");
}

function ranked(index, q, tier, limit, accept) {
  const hits = search(index, keywords(q) || q, { tier, k: 50, accept });
  const ref = reference(q);
  const terms = (keywords(q).split(" ")).filter(w => /[가-힣a-z]/i.test(w));
  const scored = hits.map(({ chunk, score }) => {
    const body = chunk.text.slice(chunk.title.length);
    // 제목이 모든 창에 반복된다. 실제로 질문 낱말을 말한 창을 우선한다.
    for (const t of new Set(terms)) {
      if (body.includes(t)) score += t.length > 1 ? 4 : 1;
    }
    if (ref) {
      const [book, ch, v] = ref;
      const compact = chunk.text.replace(/\[[\d:]+\](?:\([^)]+\))?/g,"").replace(/\s/g, "");
      if (compact.includes(book + ch + "장") || compact.includes(book + ch + ":")) score += 12;
      if (new RegExp(book+ch+"(?:장"+v+"절|:"+v+"(?![0-9]))").test(compact)) score += 24;
    }
    return { chunk, score };
  });
  const out = [];
  for (const { chunk } of scored.sort((a, b) => b.score - a.score)) {
    if (out.filter(c => c.file === chunk.file).length >= (limit >= 4 ? 2 : 1)) continue;
    out.push(chunk);
    if (out.length >= limit) break;
  }
  return out;
}

function lines(chunk) {
  const { tier, title, display, original } = chunk;
  if (tier === "교리") {
    return display.split(/\r?\n/).filter(line => /[가-힣]/.test(line))
      .map(line => ({ tier, title: plain(title), quote: plain(line) }));
  }
  return [...display.matchAll(/^\[([\d:]+)\](?:\((https:\/\/youtu\.be\/[\w-]{11}\?t=\d+)\))? (.+)$/gm)]
    .map(([, time, url, quote]) => ({ tier, title, time, url, quote, original }));
}

// 자동 자막은 문장 중간에서 끊어진다. 클릭한 시각부터 첫 온전한 설명까지 원문을 잇는다.
function excerpt(rows, start) {
  const text = rows.slice(start, start + 8).map(line => line.quote).join(" ");
  if(rows[start].quote.length>=90)return rows[start].quote.slice(0,280);
  const end = text.slice(0, 180).match(/^.{42,}?[.!?。](?=\s|$)/u);
  if (end) return end[0];
  return text.length > 150 ? text.slice(0, 150).replace(/\s+\S*$/, "") + "…" : text;
}

export function findLectures(index, question) {
  const terms = new Set(tokenize(keywords(question)));
  const strength = (line) => tokenize(line.quote).reduce((n, t) => n + Number(terms.has(t)), 0);
  return ranked(index, question, "1순위", 3).flatMap(chunk => {
    const group = lines(chunk);
    if (!group.length) return [];
    const best = group.reduce((a, b) => strength(b) > strength(a) ? b : a);
    const quote = excerpt(group, group.indexOf(best));
    return [{ ...best, quote }];
  });
}

// 쇼츠에서 질문 단어 직후에 나오는 결론이 잘리지 않게 한다.
// 한 번에 가장 잘 맞은 한 편만, 분량 상한 안에서 겹치는 자막을 제거한다.
function topShort(index, chunk) {
  if (!chunk?.file.includes("/5_쇼츠/")) return null;
  const rows = new Set();
  let start = chunk.id;
  while (start > 0 && index.chunks[start - 1].file === chunk.file) start--;
  for (let i = start; index.chunks[i]?.file === chunk.file; i++) {
    const next = index.chunks[i];
    for (const row of next.display.split("\n")) rows.add(row);
    if (rows.size > 68) return null;
  }
  const display = [...rows].join("\n");
  const whole = { ...chunk, display, whole: true };
  return lines(whole).reduce((n, line) => n + line.quote.length, 0) <= 1400 ? whole : null;
}

// 직접 답하는 구간과 별도로, 질문 주제와 판단 근거가 함께 등장하는 구간을 찾는다.
const markers = /조건|목적|기준|원칙|이유|때문|그러니까|왜냐|그래서|위해서|중요한/;
function principleScore(text, terms) {
  if (!markers.test(text)) return 0;
  const overlap = new Set(tokenize(text).filter(t => terms.has(t))).size;
  if (!overlap) return 0;
  return overlap * 10 + (/조건|목적|기준|원칙|이유/.test(text) ? 8 : 1);
}
function findPrinciple(index, terms) {
  if (!terms.size) return null;
  const hits = search(index, [...terms].join(" "), {
    tier: "1순위", k: 40, accept: c => markers.test(c.display),
  });
  let best = null, max = 0;
  for (const { chunk, score } of hits) {
    const weight = Math.max(...lines(chunk).map(row => principleScore(row.quote, terms)));
    if (!weight) continue;
    const value = weight + Math.min(score, 15);
    if (value > max) { best = chunk; max = value; }
  }
  return best;
}

// 긴 생활 질문에서는 상황 묘사가 핵심 신앙 용어를 밀어내기도 한다.
// 검색어만 확장하며 모델에 보내는 근거는 실제 자막으로 제한한다.
const concepts = [
  [/성경\s*해석|말씀\s*해석/, "해석", "성경 해석 원칙 문맥 말씀"],
  [/기도/, "기도", "기도 형식 하나님 마음 대화"],
  [/은사/, "은사", "은사 청지기 섬기라"],
  [/지체|한 몸|머리와/, "지체", "교회 머리 지체 역할 한 몸"],
  [/봉사|섬김|섬기/, "봉사|섬김|섬기", "봉사 섬김 성도 챙기고 선한 일"],
  [/교제|조모임/, "교제", "교제 목적 도움 형제 자매"],
  [/간증/, "간증", "간증 믿음 교제"],
  [/전도/, "전도", "전도 복음 전달"],
  [/징계|가시/, "징계|가시", "징계 가시 고난"],
  [/휴거|재림/, "휴거|재림", "휴거 환란"],
  [/백보좌|천년왕국/, "백보좌|천년왕국|휴거|재림", "주의 날 휴거 재림 환란 천년왕국"],
  [/성막|지성소/, "성막|지성소", "성막 성소 지성소"],
  [/혼의 구원|몸의 구원/, "혼의 구원|몸의 구원", "혼의 구원 몸의 구원 부활"],
  [/하나님께 영광|사람에게 보이/, "영광|인정받", "하나님 영광 사람 인정받고 칭찬"],
  [/믿음/, "믿음", "믿음 선물 확신 말씀"],
  [/상급|보상/, "상급|보상", "상급 보상 구원 선물"],
];

function supplement(index, query, primary) {
  for (const [pattern, words, expansion] of concepts) {
    if (!pattern.test(query)) continue;
    const topic = new RegExp("(?:^|[^가-힣])(?:" + words + ")");
    const contains = c => topic.test(c.display.replace(/\[[^\]]+\](?:\([^)]+\))?/g, " "));
    if (primary.filter(contains).length >= 2) continue;
    const matches = ranked(index, expansion, "1순위", 2, contains);
    if (expansion === "휴거 환란") {
      const [both] = ranked(index, expansion, "1순위", 1, c => /휴거.*환란|환란.*휴거/.test(c.display));
      if (both) matches.splice(0, 1, both);
    }
    // 복합 질문의 두 번째 축도 독립된 근거로 확보한다.
    const related = /은사/.test(words) && /한 몸|지체/.test(query) ? "교회 몸 지체 역할" :
      /휴거/.test(words) && /재림/.test(query) ? "환란 끝 예수님 땅 내려오실" : "";
    if (related) {
      const [other] = ranked(index, related, "1순위", 1, c => related.includes("지체") ? c.display.includes("지체") : c.display.includes("환란"));
      if (other) matches.splice(1, 1, other);
    }
    const added = matches.filter(c => !primary.includes(c));
    if (added.length) {
      primary.splice(2, 0, ...added);
      primary.splice(4);
      return new Map(added.map(c => [c, new Set(tokenize(expansion + " " + related))]));
    }
  }
  return new Map();
}

// 성경 본문을 찾기 위한 표제어다. 해설과 강의 출처는 저장하지 않는다.
const readings = [
  [/씨(?:를)?\s*뿌리.*비유|네 가지 (?:땅|토양)/, "누가복음 8:11-15"],
  [/탕자/, "누가복음 15:20"],
  [/영(?:과|[,·ㆍ])?\s*혼(?:과|[,·ㆍ])?\s*몸|영과 혼의 차이|혼과 영의 차이/, "데살로니가전서 5:23"],
  [/성령.*아버지|아버지의 영/, "마태복음 10:20"],
  [/은사.*(?:몸|섬기|교회)/, "베드로전서 4:10"],
  [/구원과 보상|구원.*선물/, "에베소서 2:8"],
  [/남편.*아내.*교회/, "에베소서 5:23"],
  [/베드로.*부인/, "누가복음 22:61"],
  [/휴거.*재림/, "데살로니가전서 4:17"],
  [/예수님.*부활.*성도.*부활/, "고린도전서 15:20"],
];

// 질문에 나온 비유·사건을 자막에서 흔히 쓰는 말로도 찾는다.
// 본문과 강의의 구분을 위해 연결된 배경 자료는 따로 보관한다.
const themes = [
  [/목자|양 떼/, "양들을 선한 목자", /양들을.*선한 목자|초원.*목자/],
  [/채찍|이사야(?:서)?\s*53.*대속/, "채찍 치유", /채찍.*(?:치유|나음)/],
  [/물 위.*베드로|베드로.*물 위/, "물 위를 걷", /물 위를 걸을|물 위를 걷/],
  [/보물.*마음|마음.*보물/, "하늘 보물", /하늘에.*보물/],
  [/원수|험담/, "원수 화평", /원수.*화평/],
  [/사마리아인.*(?:다친|주막|강도|연민)/, "사마리아인 기름 포도주", /사마리아인.*기름.*포도주/],
  [/아벨|카인|가인과/, "카인 아벨 제사법", /(?:카인|가인).*아벨.*제사|아벨.*제물/],
  [/이삭.*(?:제단|숫양|제물|대속)/, "아브라함 이삭 바치", /아브라함.*이삭.*바치/],
  [/무지개|노아.*언약/, "노아 홍수", /노아의?\s*홍수/],
  [/아브람|아브라함.*(?:떠나|고향|가나안)/, "아브라함 고향 떠날", /아브라함.*고향|고향.*떠나/],
  [/유월절|재앙.*문|어린양의 피/, "유월절 어린 양 피", /유월절.*피|어린\s*양.*피.*바/],
  [/만나를|광야.*만나/, "광야 만나를", /광야.*만나를/],
  [/들보|잘못.*지적|실수.*지적/, "남을 지적 자기부터 돌아보고", /지적.*자기.*돌아보/],
  [/눈이.*손|지체|한 몸/, "서로 지체 역할", /서로에게.*지체|지체들이 서로|지체로서의 역할/],
  [/나사로.*(?:눈물|울|살리)/, "예수님 나사로 살리", /나사로.*살리|살리.*나사로/],
];

function connection(index, query) {
  const theme = themes.find(([p])=>p.test(query));
  if(!theme) return;
  const [,words,pattern] = theme;
  const [chunk] = ranked(index,words,"1순위",1,c=>lines(c).some(l=>l.url && pattern.test(l.quote)));
  if(!chunk) return;
  const rows=lines(chunk);
  const at=rows.findIndex(l=>l.url && pattern.test(l.quote));
  return {chunk, at, words, source:{...rows[at],quote:excerpt(rows,at)}};
}

// 드문 낱말을 기준으로 실제 자막의 인접한 발화에서만 사건을 대조한다.
function sceneMatch(index, question, reading) {
  if(!reading || !index.postings) return;
  const strip=s=>keywords(s.replace(refPattern,"")).split(" ").map(w=>w.replace(/(으로|들이|들을|들|부터|처럼|까지|에게|한테|에서는|에는|에도|하고|에|도|만|과|와|라서|에서|부터|마다)$/,""))
    .filter(w=>w.length>=2 && !/^(그림|사람|하나님|예수|주님|어디|그들|이것|그것|그러|그분|하였|하셨|다시|이후|얼마|모습|위치|이유|주세|설명|궁금|서로|이렇게|하여|어찌|어떻|했어|하니|말씀|비교|시작|정리|보여|대하|나오|대답|알려|아니|하는|있는|없는|되었|무엇|자신|그리|우리|나의|너희|그의|그녀|그가|그때|모든|같은|함께|이는|이르|하더|하리|하라|내가|그런|하나|그곳|하심|것이|하느|하셨|당신|이라|하실|그래|이야기|장면|다른|가장|많은|해서|한다|이제|말하|하고)/.test(w));
  const q=new Set(strip(question)), v=strip(reading), pool=new Map();
  const [book,ch]=reference(question) ?? [];
  const chapter=book && new RegExp(book+"\\s*"+ch+"(?:장|편|:)");
  for(const word of [...q,...v]) {
    const t=word.length>=3 && index.postings.has(word.slice(1,3)) && /[가-힣]/.test(word) ? word.slice(0,3) : word.slice(0,2);
    const key=t.slice(0,2), count=index.postings.get(key)?.length/2;
    if(!count || count>index.chunks.length*.13)continue;
    const weight=Math.log(1+index.chunks.length/count);
    const term={key,word:t,weight,q:q.has(word)};
    if(!pool.has(key)||term.q)pool.set(key,term);
  }
  const candidates=new Set();
  for(const {key} of pool.values()){
    const ids=index.postings.get(key);
    for(let i=0;i<ids.length;i+=2) candidates.add(index.chunks[ids[i]]);
  }
  let best;
  for(const chunk of candidates){
    if(chunk.tier!=="1순위")continue;
    const body=chunk.display;
    const terms=[...pool.values()].filter(t=>body.includes(t.key));
    if(!terms.length)continue;
    const rows=lines(chunk);
    for(let at=0;at<rows.length;at++){
      if(!rows[at].url||!terms.some(t=>rows[at].quote.includes(t.key)))continue;
      const quote=excerpt(rows,at);
      const hits=terms.filter(t=>quote.includes(t.word)|| (t.word.length>2&&quote.includes(t.key)&&v.some(w=>w===t.key)));
      if(!hits.some(t=>t.weight>=4))continue;
      const exactChapter=chapter?.test(rows[at].quote);
      const anchors=hits.filter(t=>t.weight>=5 && reading.includes(t.word) && rows[at].quote.includes(t.word));
      const pair=anchors.length>=2 && anchors.some(t=>t.word.length>=3 && !t.q) && anchors.every(t=>t.weight>=6);
      const strong=anchors.length>0 && (exactChapter || (!/\d+\s*(?:장|편|:)/.test(rows[at].quote) && (anchors.length>=3 || pair)));
      if(!strong && !hits.some(t=>t.q) && !anchors.length)continue;
      const score=hits.reduce((s,t)=>s+t.weight+(t.q?1:0),0)+(strong?30:0)+anchors.length*2;
      if(score>=7 && (!best||score>best.score)) best={chunk,at,score,strong,words:hits.map(t=>t.word).join(" "),source:{...rows[at],quote}};
    }
  }
  return best;
}

// 장절 그 자체를 언급한 자막은 인용 여부와 관계없이 대조할 수 있다.
// 영상 시각, 다른 책의 같은 절 번호, 1절과 10절의 부분 일치는 제외한다.
export function backgroundFor(index,question,answer) {
  if(answer.background || answer.sources?.some(s=>s.url) || !answer.verse) return answer.background;
  const ref=reference(answer.verse.title);
  if(ref) {
    const [book,ch,v]=ref;
    const pattern=new RegExp(book+"\\s*"+ch+"(?:[장편]\\s*"+v+"절|\\s*:\\s*"+v+"(?!\\d))");
    const hits=search(index,book+" "+ch+"장 "+v+"절",{tier:"1순위",k:4,
      accept:c=>pattern.test(c.display.replace(/\[[\d:]+\](?:\([^)]+\))?/g,""))});
    for(const {chunk} of hits) {
      const rows=lines(chunk);
      const at=rows.findIndex(l=>l.url && pattern.test(l.quote));
      if(at>=0) return {...rows[at],quote:excerpt(rows,at)};
    }
  }
  const verified=sceneMatch(index,question,answer.verse.quote);
  return verified?.strong ? verified.source : connection(index,question)?.source;
}

function passages(index, question, history, reading) {
  const previous = history.at(-2)?.content;
  const followUp = !reference(question) && previous && (keywords(question).length < 5 || /^(그|이어서|더 |그러면|또 |왜)/.test(question));
  const query = followUp ? previous + " " + question : question;
  const primary = ranked(index, query, "1순위", 4);
  const compare = query.match(/([가-힣]+)(?:와|과|랑)\s+([가-힣]+)/);
  if (compare && /차이|비교|다르|다른|구분/.test(query)) {
    for (const term of compare.slice(1)) {
      const [best] = ranked(index, term, "1순위", 1);
      if (best && !primary.includes(best)) primary.push(best);
    }
  }
  const apply = /왜|이유|어떻|어떡|기준|조건|필요|목적|반드시|꼭|해도|해야|하나요|할까요|되나요|될까요|적용|중요|옳은|맞나요/.test(question);
  const terms = new Set(tokenize(keywords(query)));
  const principle = apply ? findPrinciple(index, terms) : null;
  if (principle && primary[0] !== principle) {
    const previousIndex = primary.indexOf(principle);
    if (previousIndex > 0) primary.splice(previousIndex, 1);
    primary.splice(1, 0, principle);
    primary.splice(4);
  }
  const focused = supplement(index, query, primary);
  // 주제와 본문에서 따로 찾은 근거를 기존 검색 분량 안에서 보완한다.
  const bridges = [
    [/단톡|서운|무시당/, "교제 목적 상대방 힘 도움"],
    [/퀴즈|꼴찌/, "교제 연약한 형제 도와 사랑"],
    [/간증/, "간증 하나님 영광"],
    [/봉사|순위/, "하나님 동기 목적 평가"],
    [/교제|조모임/, "교회 지체 서로 소통"],
    [/기도/, "성령 아버지 기도"],
  ];
  const extra = reading ? reading.name+" "+reading.rows.map(v=>v.ko).join(" ").slice(0,130)
    : bridges.find(([p])=>p.test(query))?.[1];
  if (extra) {
    const [other] = ranked(index, extra, "1순위", 1, c => !primary.some(a=>a.file===c.file));
    if (other) {
      primary.splice(3,1,other);
      focused.set(other,new Set(tokenize(extra)));
    }
  }
  const candidate=sceneMatch(index,question,reading?.rows.map(r=>r.ko).join(" "));
  const related=candidate ?? connection(index,query);
  if(related) {
    const previous=primary.indexOf(related.chunk);
    if(previous>=0) primary.splice(previous,1);
    primary.splice(1,0,related.chunk);
    primary.splice(4);
    focused.set(related.chunk,new Set(tokenize(related.words)));
  }
  // 긴 사연보다 질문 자체에 답한 짧은 강의를 먼저 읽는다.
  const stem = question.split(/[?？]/)[0].replace(/눈물|울었|울면|우는|울지/g,"울어");
  const subject = [...new Set(keywords(stem).split(" ").map(t=>t.replace(/^([가-힣]{2,})(?:할|하는|하려면|했는데)$/,"$1")).filter(w=>/^[가-힣]{2,}$/.test(w) && !/^(하나|필요|있어|있나|때문|가요|되나|정말|진짜)/.test(w)))];
  const named = !reading && subject.length>=2 && ranked(index, stem, "1순위", 1, c=>
    c.file.includes("/5_쇼츠/") && subject.filter(t=>c.title.includes(t)).length>=Math.max(2,Math.ceil(subject.length*0.65)))[0];
  const short = topShort(index, named || primary[0]);
  const chunks = [
    ...(short ? [short, ...primary.filter(c => c.file !== short.file).slice(0, 2)] : primary),
    ...ranked(index, query, "교리", 1, c => c.file.includes("00_교리")),
    ...ranked(index, query, "교리", 1, c => c.file.includes("/milk")),
    ...ranked(index, query, "교리", 1, c => c.file.includes("이단_판정") &&
      c.file.split("/").pop().slice(0, -3).split("_").some(name => query.includes(name))),
  ];
  const refs = new Map();
  const context = chunks.map(chunk => {
    const all = lines(chunk);
    const targets = focused.get(chunk) ?? terms;
    const size = reading && !/교리|해석|강의/.test(question) ? (chunk.tier==="교리"?2:4) : chunk.whole ? all.length : chunk.tier === "교리" ? 4 : 6;
    // 연속한 줄 중 질문의 핵심어가 가장 많이 모인 곳을 앞뒤 문맥과 함께 보낸다.
    let start = 0, bestScore = -1;
    for (let i = 0; i <= all.length - size; i++) {
      const words = tokenize(all.slice(i, i + size).map(l => l.quote).join(" "));
      const matches = words.filter(word => targets.has(word));
      const score = new Set(matches).size * 5 + matches.length +
        (chunk === principle ? Math.max(...all.slice(i, i + size).map(row => principleScore(row.quote, terms))) : 0);
      if (score > bestScore) { bestScore = score; start = i; }
    }
    if(chunk===related?.chunk) start=Math.max(0,Math.min(related.at-1,all.length-size));
    const group = all.slice(start, start + size);
    const numbered = group.map((line, i) => {
      const id = refs.size + 1;
      const quote = line.time ? excerpt(all, start + i) : line.quote;
      refs.set(id, { ...line, quote: quote.length > 280 ? quote.slice(0, 280) + "…" : quote });
      return "[" + id + "] " + (reading ? line.quote.slice(0,185) : line.quote);
    });
    return "【" + chunk.tier + "】 " + chunk.title + "\n" + numbered.join("\n");
  });
  return { refs, apply, context: context.join("\n\n"), related:candidate && !candidate.strong ? undefined : related?.source };
}

async function exactVerse(question, getVerse) {
  const ref = reference(question);
  if (!ref || !getVerse) return null;
  const [book, ch, a, z] = ref;
  if (z && (+z < +a || +z - +a > 19)) return null;
  const name = book + " " + ch + ":" + a + (z ? "-" + z : "");
  let timer;
  try {
    const vs = await Promise.race([getVerse(name), new Promise(resolve => {
      timer = setTimeout(resolve, 6000);
    })]);
    if (vs?.length) return { name, rows:vs };
  } catch { /* 조회할 수 없을 때는 장절만 표기한다. */ }
  finally { clearTimeout(timer); }
  return null;
}

// 모델의 자료 범위에 관한 부연만 문장 단위로 뺀다. 원문 인용과 실제 교리의 부정문은 유지한다.
function discussesCoverage(sentence) {
  const s = sentence.replace(/\s/g, "");
  const source = /강의|발췌|이대목|이구간|자료|검색결과|제공된|찾은내용|스크립트|자막/.test(s);
  const absent = /확인(?:되지않|할수없|하기어[렵려]|하지못|이안|되지못|할수는없)|찾(지못|을수없)|나오지않|나와있지않|담겨있지않|다루지않|언급하지않|설명하지않|명시하지않|말하지않|단정(하기|할수|짓기)|명확하지않|부족/.test(s);
  const limitation = /않|어렵|못|없|힘들|부족|어려/.test(s);
  return (source && absent && limitation) ||
    (source && /(?:설명|내용|언급|구절|근거|규정|표현|답변|대목|자료)(?:은|는|이|가|까지는|도)?없/.test(s)) ||
    /직접적(?:인)?(설명|언급|근거)(은|이|가|는)?없/.test(s);
}

function explanation(value) {
  return plain(value).split(/(?<=[.!?。])\s+|\n+/u)
    .map(sentence => sentence.replace(/^(?:다만|그런데|하지만|그렇지만)\s+[^.!?]{1,120}?단정하기보다는?[,，]?\s+/, ""))
    .filter(sentence => !discussesCoverage(sentence)).join(" ").trim();
}

export function createGroundedAnswer({ system, index, generate, getVerse }) {
  return async ({ question, session }) => {
    const requested = reference(question) ? question : readings.find(([p])=>p.test(question))?.[1];
    let found = requested ? await exactVerse(requested, getVerse) : null;
    const { refs, apply, context, related } = passages(index, question, session.history, found);
    if (!found && ![...refs.values()].some(line => line.tier === "1순위")) return { text: NO_MATCH };
    const verse = found && studyVerse(found.rows, found.name, "", "ko");
    const lastRef=reference(session.history.at(-2)?.content ?? "");
    const independent=lastRef && reference(question) && lastRef.join()!==reference(question).join() && !/앞서|이전|아까|이어서|비교해 보면/.test(question);
    const input = {
      history: independent ? [] : session.history.slice(-2), question, passages: context,
      responseMode: apply ? "원리 적용" : "직접 설명",
      verse: verse ? verse.title+"\n"+verse.quote : "필요한 장절을 자료에서 골라 ref에 적을 것.",
    };
    const guide = [teachingHint(question)].filter(Boolean);
    // 절 하나로 원인·결과가 잘리지 않도록 같은 장에서만 앞뒤 문맥을 조회한다.
    if (found?.rows.length===1 && /왜|어떻게|이유|약속|전후|이후|장면|이어지|순서|비교|차이/.test(question)) {
      const [book,ch,v]=reference(found.name);
      const near=await exactVerse(book+" "+ch+":"+Math.max(1,+v-3)+"-"+(+v+3),getVerse);
      if(near?.rows.length>1) {
        input.nearby=near.rows.filter(r=>r.ref!==found.rows[0].ref).map(r=>r.ref+" "+r.ko).join("\n");
        guide.push("nearby는 같은 장 문맥입니다. 이유를 물으면 원인과 바로 앞뒤 행동을 연결하고 해당 장절을 쓰세요. 본문에서 읽은 정황과 강사의 해석을 구별하세요.");
      }
    }
    if (/성막|지성소|성령|아버지의 영/.test(question))
      guide.push("밀크 교리 총정리 1-3. 성령은 아버지의 영 그 자체입니다. 본문과 도식 모두 별개 대리인처럼 표현하지 마세요.");
    if (/징계|가시와|고난|핍박/.test(question))
      guide.push("징계에 관한 강의의 질문은 자기 성찰용입니다. 상황 변화로 타인의 잘못이나 고난의 원인을 판정하지 말고, 당사자에게 자책을 유도하지 마세요. 도식에도 이 구분을 지키세요.");
    const raw = await generate([...system.map(block => block.text),...guide].join("\n\n"), JSON.stringify(input));
    const result = JSON.parse(raw.trim().replace(/^\x60\x60\x60(?:json)?\s*|\s*\x60\x60\x60$/gi, ""));
    if (typeof result?.answer !== "string" || !Array.isArray(result.citations)) throw new Error("모델 응답 형식 오류");
    const sources = [];
    for (const id of result.citations) {
      const line = refs.get(id);
      if (!line || sources.some(s => s.title === line.title && s.time === line.time)) continue;
      if (sources.some(s => s.title === line.title) && !line.title.startsWith("쇼츠 ")) continue;
      sources.push(line);
    }
    // 근거 없는 해석이나 모델이 직접 만든 주소는 화면으로 보내지 않는다.
    const text = [result.answer, result.basis, result.application]
      .filter(s => typeof s === "string" && s.trim()).map(explanation).filter(Boolean).join("\n\n");
    const scriptureOnly = found && result.citations.every(id=>refs.has(id)) && !sources.some(s=>s.tier==="1순위");
    if ((!scriptureOnly && !sources.some(s => s.tier === "1순위")) || !text || /https?:\/\//i.test(text)) return { text: NO_MATCH, verse };
    sources.sort((a, b) => Number(!a.url) - Number(!b.url));
    const diagram = result.diagram;
    const omit = diagram?.type==="none" && Array.isArray(diagram.items) && diagram.items.length===0;
    if (!omit && (!["flow", "compare", "group", "timeline", "structure"].includes(diagram?.type) ||
        typeof diagram.title !== "string" || !Array.isArray(diagram.items) ||
        diagram.items.length < 2 || diagram.items.length > (diagram.type === "timeline" ? 6 : diagram.type === "structure" ? 4 : 3) ||
        !diagram.items.every(item => [item?.label, item?.detail].every(s => typeof s === "string" && s.trim())))) {
      throw new Error("그림 형식 오류");
    }
    if (/https?:\/\//i.test(JSON.stringify(diagram))) return { text: NO_MATCH, verse };
    const labels = [diagram.title, ...diagram.items.flatMap(item => [item.label, item.detail])];
    if (!found && !reference(question)) {
      const ref = groundedRef(result.ref, context);
      if (ref) found = await exactVerse(ref, getVerse);
    }
    const passage = found && studyVerse(found.rows, found.name, question, result.language);
    const focus = focusPhrases(text, result.focus);
    const picked=refs.get(result.background);
    const background = sources.some(s=>s.url) ? undefined :
      picked?.url && picked.tier==="1순위" ? picked : related ?? backgroundFor(index, question, {sources,verse:passage});
    return { text, focus, sources: sources.slice(0, 3), background, verse:passage, diagram: omit || labels.some(discussesCoverage) ? undefined : diagram };
  };
}
