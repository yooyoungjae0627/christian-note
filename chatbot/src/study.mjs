// 본문별 대조 어휘. Bible Hub Interlinear의 해당 절 어형을 대조했다.
// 히브리어는 낭송 부호를 생략한다. 교리 해설은 강의에서만 가져온다.
const words = new Map([
  ["마태복음 10:20", ["matthew/10-20","너희 아버지의 영","Spirit of your Father","너희 아버지의 영 Πνεῦμα τοῦ Πατρὸς ὑμῶν"]],
  ["에베소서 5:23", ["ephesians/5-23","교회의 머리","head of the church","머리 κεφαλὴ · 교회의 ἐκκλησίας · 몸의 σώματος"]],
  ["고린도전서 15:20", ["1_corinthians/15-20","첫 열매들","firstfruits","첫 열매들 ἀπαρχὴ"]],
  ["데살로니가전서 4:17", ["1_thessalonians/4-17","붙들려 올라가","caught up","붙들려 올라가다 ἁρπαγησόμεθα"]],
  ["누가복음 15:20", ["luke/15-20","연민을 가졌으며","had compassion","연민을 가졌다 ἐσπλαγχνίσθη"]],
  ["데살로니가전서 5:23", ["1_thessalonians/5-23","영과 혼과 몸","spirit and soul and body","영 πνεῦμα · 혼 ψυχὴ · 몸 σῶμα"]],
  ["에베소서 2:8", ["ephesians/2-8","하나님의 선물","gift of God","은혜 χάριτί · 믿음 πίστεως · 선물 δῶρον"]],
  ["베드로전서 4:10", ["1_peter/4-10","은사","gift","은사 χάρισμα"]],
  ["요한복음 3:16", ["john/3-16","영원한 생명","everlasting life","영원한 생명 ζωὴν αἰώνιον"]],
  ["창세기 1:1", ["genesis/1-1","창조","created","창조하다 בָּרָא"]],
]);

export function studyVerse(rows, name, question, mode) {
  const result = { title:name + " · 표준킹제임스성경", quote:rows.map(v=>v.ko).join("\n") };
  const compare = (name==="데살로니가전서 5:23" && /영(?:과|[,·ㆍ])?\s*혼|혼과?\s*영/.test(question)) ||
    /어휘|어원|단어의?\s*(?:뜻|차이|의미)|번역.*(?:차이|비교)|어떻게 번역/.test(question);
  const original = compare || /원어|헬라어|그리스어|히브리어/.test(question) || mode==="original";
  const english = compare || /영어|영문|한영|\bKJV\b/i.test(question) || mode==="english" || mode==="both";
  const lookup = rows.length===1 && words.get(name);
  if (english && !/(?:영어|영문|한영|KJV)(?:는|를|은|을)?\s*(?:제외|빼|없이|생략)|(?:한글|한국어)(?:로)?만/i.test(question) && rows.every(v=>v.en))
    result.english = rows.map(v=>v.en).join("\n");
  if (lookup && (original || mode==="both") && !/(?:원어|헬라어|그리스어|히브리어)(?:는|를)?\s*(?:제외|빼|없이|생략)|(?:한글|한국어)(?:로)?만/.test(question)) {
    result.original = (lookup[0].startsWith("genesis/")?"히브리어":"그리스어") + " · " + lookup[3];
    result.lexicon = "https://biblehub.com/interlinear/" + lookup[0] + ".htm";
  }
  if (lookup) {
    const key = lookup.slice(1,3).map((term,i)=>{
      const source = i ? rows[0].en : rows[0].ko;
      return [term,...(term==="영원한 생명"?["영생"]:[])].find(t=>source?.includes(t)) ?? "";
    });
    if (key.some(Boolean)) result.key = key;
  }
  return result;
}

// 강의·교재의 장절과 대조한다. 강의 시각은 본문 참조가 아니다.
export function groundedRef(ref, context) {
  if (typeof ref!=="string") return "";
  const m = /^([가-힣]{2,12}) (\d{1,3}):(\d{1,3})$/.exec(ref.trim());
  if (!m) return "";
  const [,book,c,v] = m;
  return new RegExp(book+"\\s*"+c+"(?:\\s*:\\s*|장\\s*)"+v+"(?!\\d)").test(context) ? m[0] : "";
}

export function focusPhrases(text, phrases) {
  if (!Array.isArray(phrases)) return [];
  return phrases.slice(0,3).map(p=>typeof p==="string" && p.trim().length>=2 &&
    p.length<=60 && text.includes(p) && !/[\r\n]/.test(p) ? p : "");
}
