// 웹 채팅 요청 하나를 처리하는 로직(HTTP와 떼어 놓아 테스트할 수 있게).
// 돌려주는 값: { status, body } — body.text 가 화면에 보일 글.
import { plain } from "./format.mjs";
import { findLectures } from "./retrieval.mjs";

const SESSION_TTL = 30 * 60_000; // 대화를 이어 가는 시간
const reply = (status, text, extra = {}) => ({ status, body: { text, ...extra } });

export function createApp({
  answerFn, // ({ question, session }) => { text }   — null이면 AI 없이 검색 결과만 보여 준다
  index,
  getLibrary = () => index,
  accessCode = "", // 비어 있으면 주소를 아는 누구나 사용
  dailyLimit = 30, // 한 사람(브라우저)의 하루 질문 수
  dailyTotal = 300, // 서버 전체의 하루 질문 수(비용 보호)
  maxConcurrent = 3, // 동시에 만드는 답의 수
  log = () => {},
}) {
  const sessions = new Map(); // sessionId → { history, ccSessionId, busy, at }
  let day = "", counts = new Map(), total = 0, running = 0;
  const expire = now => {
    for (const [id, s] of sessions) if (!s.busy && now - s.at >= SESSION_TTL) sessions.delete(id);
  };
  setInterval(() => expire(Date.now()), 60_000).unref();

  const overLimit = (who, searchOnly) => {
    const today = new Date(Date.now() + 9 * 3600_000).toISOString().slice(0, 10);
    if (today !== day) { day = today; counts = new Map(); total = 0; }
    if (searchOnly && answerFn) {
      const key = "search/" + who;
      const n = (counts.get(key) ?? 0) + 1;
      if (n > 300) return "오늘의 강의 검색 횟수를 모두 사용했습니다.";
      counts.set(key, n);
      return;
    }
    const n = (counts.get(who) ?? 0) + 1;
    if (n > dailyLimit) return "오늘은 질문을 모두 쓰셨습니다. 내일 다시 물어 주세요.";
    if (total >= dailyTotal) return "오늘은 도우미의 하루 질문 수가 다 찼습니다. 내일 다시 물어 주세요.";
    counts.set(who, n);
    total++;
  };

  return async function chat({ message, sessionId, code = "", ip = "", mode }) {
    if (accessCode && code !== accessCode) return reply(401, code ? "인증 번호가 맞지 않습니다." : "인증 번호가 필요합니다.", { needCode: true });
    const question = typeof message === "string" ? message.trim() : "";
    if (!question) return reply(400, "질문을 적어 주세요.");
    if (question.length > 1000) return reply(400, "질문이 너무 깁니다. 1,000자 안으로 줄여 주세요.");
    if (typeof sessionId !== "string" || !/^[\w-]{8,64}$/.test(sessionId)) return reply(400, "화면을 새로 고친 뒤 다시 보내 주세요.");

    const now = Date.now();
    expire(now);
    const library = getLibrary();
    let session = sessions.get(sessionId);
    if (session?.busy) return reply(429, "앞 질문의 답을 아직 찾고 있습니다. 잠시만 기다려 주세요.");
    // 갱신 전의 큰 색인이 각 세션에 남지 않도록 버전만 보관한다.
    const version = library.version ?? library;
    if (session && session.version !== version) session = null;
    // 같은 대화에서 방금 보낸 질문을 그대로 다시 보낸 경우에만 재사용한다.
    if (answerFn && mode !== "search" && session?.last?.question === question) {
      session.at = now;
      return session.last.response;
    }
    const searchOnly = !answerFn || mode === "search";
    if (!searchOnly && running >= maxConcurrent) return reply(503, "지금 질문이 몰려 있습니다. 잠시 뒤에 다시 보내 주세요.");
    const limited = overLimit(ip || sessionId, searchOnly);
    if (limited) return reply(429, limited);
    if (searchOnly) {
      const sources = findLectures(library.index ?? index, question);
      return reply(200, sources.length ? "첫열매들 강의에서 찾은 대목입니다." : "관련 강의를 찾지 못했습니다. 다른 표현으로 검색해 주세요.", { sources });
    }
    if (!session) sessions.set(sessionId, (session = { version, history: [], ccSessionId: null, busy: false, at: now }));

    session.busy = true;
    running++;
    try {
      const result = await answerFn({ question, session });
      const text = plain(result.text);
      session.history = [...session.history, { role: "user", content: question }, { role: "assistant", content: text }].slice(-6);
      const extra = {};
      if (result.sources?.length) extra.sources = result.sources;
      if (result.background) extra.background = result.background;
      if (result.verse) extra.verse = result.verse;
      if (result.focus?.some(Boolean)) extra.focus = result.focus;
      if (result.diagram) extra.diagram = result.diagram;
      const response = reply(200, text, extra);
      session.last = result.sources?.length || (result.verse?.quote && result.diagram) ? { question, response } : null;
      return response;
    } catch (e) {
      log(`답 실패: ${e?.status ?? e?.name ?? "오류"}`);
      return reply(502, "지금은 답을 만들지 못했습니다. 잠시 뒤에 다시 물어 주세요.");
    } finally {
      session.busy = false;
      session.at = Date.now();
      running--;
    }
  };
}
