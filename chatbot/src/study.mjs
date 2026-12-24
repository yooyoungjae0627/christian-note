// 본문별 대조 어휘. Bible Hub Interlinear의 해당 절 어형을 대조했다.
// 히브리어는 낭송 부호를 생략한다. 교리 해설은 강의에서만 가져온다.
const words = new Map([
  ["데살로니가전서 5:23", ["1_thessalonians/5-23","영과 혼과 몸","spirit and soul and body","영 πνεῦμα · 혼 ψυχὴ · 몸 σῶμα"]],
  ["에베소서 2:8", ["ephesians/2-8","하나님의 선물","gift of God","은혜 χάριτί · 믿음 πίστεως · 선물 δῶρον"]],
  ["베드로전서 4:10", ["1_peter/4-10","은사","gift","은사 χάρισμα"]],
  ["요한복음 3:16", ["john/3-16","영생","everlasting life","영원한 생명 ζωὴν αἰώνιον"]],
  ["창세기 1:1", ["genesis/1-1","창조","created","창조하다 בָּרָא"]],
]);

export function studyVerse(rows, name, question, mode) {
  const result = { title:name + " · 표준킹제임스성경", quote:rows.map(v=>v.ko).join("\n") };
  const original = /원어|헬라어|그리스어|히브리어/.test(question) || mode==="original";
  const english = /영어|영문|한영|\bKJV\b/i.test(question) || mode==="english" || mode==="both";
  const lookup = rows.length===1 && words.get(name);
  if (english && !/영어(?:는|를)?\s*(?:제외|빼|없이)|한글만/.test(question) && rows.every(v=>v.en))
    result.english = rows.map(v=>v.en).join("\n");
  if (lookup && (original || mode==="both") && !/원어(?:는|를)?\s*(?:제외|빼|없이)|한글만/.test(question)) {
    result.original = (lookup[0].startsWith("genesis/")?"히브리어":"그리스어") + " · " + lookup[3];
    result.lexicon = "https://biblehub.com/interlinear/" + lookup[0] + ".htm";
  }
  if (lookup) result.key = lookup.slice(1,3);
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
