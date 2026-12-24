// 웹 채팅 서버.  node chatbot/src/server.mjs   (설정: chatbot/README.md)
//   GET  /           — 채팅 화면(web/index.html). 앱의 웹뷰나 브라우저로 연다
//   GET  /api/info   — 화면이 켜질 때 읽는 정보(인증 번호가 필요한지, 답하는 방식)
//   POST /api/chat   — { message, sessionId, code } → { text }
import fs from "fs";
import http from "http";
import { spawn } from "node:child_process";
import path from "path";
import { fileURLToPath } from "url";
import { personalGenerator, cloudGenerator } from "./generate.mjs";
import { createGroundedAnswer } from "./retrieval.mjs";
import { openLibrary } from "./library.mjs";
import { buildSystem } from "./prompt.mjs";
import { answer, MODEL } from "./agent.mjs";
import { answerWithClaudeCode } from "./claudecode.mjs";
import { createApp } from "./app.mjs";
import { verses } from "../../tools/kjv.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "../..");
const PORT = +(process.env.PORT || 8787);
const hasKey = !!(process.env.ANTHROPIC_API_KEY || process.env.ANTHROPIC_AUTH_TOKEN);
// 개인 계정과 유료 API는 모두 명시적으로 선택한 경우에만 연결한다.
const BACKEND = process.env.CHATBOT_BACKEND || "search";
if (!["codex", "cloud", "claude-code", "api", "search"].includes(BACKEND)) throw new Error(`CHATBOT_BACKEND 값 이상: ${BACKEND}`);
if (BACKEND === "api" && !hasKey) throw new Error("CHATBOT_BACKEND=api 인데 ANTHROPIC_API_KEY가 없습니다.");

const privateMode = BACKEND === "codex" || BACKEND === "claude-code";
const HOST = process.env.CHATBOT_HOST || "127.0.0.1";
const ACCESS_CODE = process.env.CHATBOT_ACCESS_CODE?.trim() || "";
const local = HOST === "127.0.0.1";
if (privateMode && !local) throw new Error("개인 로그인은 127.0.0.1에서만 사용할 수 있습니다.");
if (!local && !ACCESS_CODE) throw new Error("외부 접속에는 CHATBOT_ACCESS_CODE가 필요합니다.");
const log = (msg) => console.log(`${new Date().toISOString()} ${msg}`);
const refresh = openLibrary(ROOT);
let library = refresh();

// 질문 글은 기록하지 않는다(성도의 사적인 질문일 수 있다). 걸린 시간과 토큰 수만 남긴다.
let answerFn = null;
if (BACKEND === "codex" || BACKEND === "cloud") {
  const generate = BACKEND === "codex"
    ? personalGenerator({ usage: u => log("토큰 " + JSON.stringify(u)) })
    : cloudGenerator({ url: process.env.CHATBOT_LLM_URL, key: process.env.CHATBOT_API_KEY, model: process.env.CHATBOT_MODEL });
  answerFn = args => createGroundedAnswer({ ...library, generate, getVerse: verses })(args);
} else if (BACKEND === "api") {
  const { default: Anthropic } = await import("@anthropic-ai/sdk");
  let system = buildSystem(ROOT);
  let previous = library;
  const client = new Anthropic({ maxRetries: 1 });
  answerFn = async ({ question, session }) => {
    const t = Date.now();
    if (previous !== library) { system = buildSystem(ROOT); previous = library; }
    const r = await answer({ question, history: session.history, system, index: library.index, getVerse: verses, client });
    log(`답(api) ${Date.now() - t}ms · ${r.turns}턴 · 입력 ${r.usage.input} (캐시 읽기 ${r.usage.cacheRead}, 쓰기 ${r.usage.cacheWrite}) · 출력 ${r.usage.output}`);
    return r;
  };
} else if (BACKEND === "claude-code") {
  answerFn = async ({ question, session }) => {
    const t = Date.now();
    const r = await answerWithClaudeCode({ question, session, root: ROOT });
    log(`답(claude-code) ${Date.now() - t}ms · ${r.turns ?? "?"}턴`);
    return r;
  };
}

const chat = createApp({
  answerFn, getLibrary: () => library, log,
  accessCode: ACCESS_CODE,
  dailyLimit: +(process.env.CHATBOT_DAILY_LIMIT || 30),
  dailyTotal: +(process.env.CHATBOT_DAILY_TOTAL || 300),
  maxConcurrent: privateMode ? 1 : 3,
});

const assets = new Map([
  ["/", ["index.html", "text/html"]],
  ["/paint.js", ["paint.js", "text/javascript"]],
  ["/illustrate.js", ["illustrate.js", "text/javascript"]],
  ["/scenes.js", ["scenes.js", "text/javascript"]],
  ["/app.js", ["app.js", "text/javascript"]],
  ["/style.css", ["style.css", "text/css"]],
  ["/firstfruits.png", ["firstfruits.png", "image/png"]],
  ["/notebook.png", ["notebook.png", "image/png"]],
  ["/harvest.png", ["harvest.png", "image/png"]],
]);
setInterval(() => {
  try {
    const next = refresh();
    if (next !== library) { library = next; log("자료 갱신 · 강의 " + next.lectures + "편"); }
  } catch (e) { log("자료 갱신 보류 · " + e.name); }
}, 60_000).unref();

function send(res, status, obj) {
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" });
  res.end(JSON.stringify(obj));
}

const server = http.createServer((req, res) => {
  const pathname = req.url.split("?")[0];
  if (local) {
    const host = req.headers.host;
    if (!["127.0.0.1:" + PORT, "localhost:" + PORT].includes(host) ||
        (req.headers.origin && req.headers.origin !== "http://" + host) ||
        req.headers["x-forwarded-for"] || req.headers.forwarded) {
      return send(res, 403, { text: "이 PC에서 직접 열어 주세요." });
    }
  }
  if (req.method === "GET" && assets.has(pathname)) {
    const [file, type] = assets.get(pathname);
    res.writeHead(200, {
      "Content-Type": type === "image/png" ? type : type + "; charset=utf-8",
      "Cache-Control": type === "image/png" ? "public, max-age=86400" : "no-cache",
      "Content-Security-Policy": "default-src 'self'; style-src 'self'; script-src 'self'; img-src 'self' data:; frame-ancestors 'none'; base-uri 'none'; form-action 'none'",
      "X-Content-Type-Options": "nosniff",
      "Referrer-Policy": "no-referrer",
    });
    return res.end(fs.readFileSync(path.join(HERE, "../web", file)));
  }
  if (req.method === "GET" && pathname === "/api/info") return send(res, 200, { needCode: !!ACCESS_CODE, backend: BACKEND, chunks: library.index.chunks.length, lectures: library.lectures });
  if (req.method !== "POST" || pathname !== "/api/chat") return send(res, 404, { text: "없는 주소입니다." });
  // 다른 사이트의 페이지가 방문자의 브라우저로 몰래 질문을 보내지 못하게 JSON 요청만 받는다(교차 출처에서는 사전 확인에 막힌다).
  if (String(req.headers["content-type"] ?? "").toLowerCase().split(";")[0].trim() !== "application/json") return send(res, 415, { text: "JSON으로 보내 주세요." });

  let size = 0;
  const parts = [];
  req.on("data", (d) => {
    size += d.length;
    if (size > 20_000) { send(res, 413, { text: "요청이 너무 큽니다." }); req.destroy(); } else parts.push(d);
  });
  req.on("end", async () => {
    if (res.writableEnded) return;
    let body;
    try { body = JSON.parse(Buffer.concat(parts).toString("utf8")); } catch { return send(res, 400, { text: "요청을 읽지 못했습니다." }); }
    // 프록시(nginx 등) 뒤에 둘 때는 CHATBOT_TRUST_PROXY=1 로 X-Forwarded-For 의 주소를 쓴다.
    const ip = (process.env.CHATBOT_TRUST_PROXY === "1" && String(req.headers["x-forwarded-for"] ?? "").split(",")[0].trim()) || req.socket.remoteAddress || "";
    try {
      const r = await chat({ message: body?.message, sessionId: body?.sessionId, mode: body?.mode, code: typeof body?.code === "string" ? body.code : "", ip });
      send(res, r.status, r.body);
    } catch (e) { log(`처리 실패: ${e.name}`); send(res, 500, { text: "서버 오류입니다. 잠시 뒤에 다시 보내 주세요." }); }
  });
});
server.requestTimeout = 20000;
server.listen(PORT, HOST, () => {
  if (local && process.platform === "win32" && process.env.CHATBOT_OPEN === "1") {
    spawn("explorer.exe", ["http://127.0.0.1:" + PORT + "/"], { windowsHide: true, stdio: "ignore" }).unref();
  }
  const how = { codex: "개인 GPT (이 PC 전용)", cloud: "교회 모델", api: `Claude API (${MODEL})`, "claude-code": "개인 Claude Code 구독 — 본인 시험용", search: "AI 꺼짐(검색 결과만)" }[BACKEND];
  log(`챗봇 서버 http://${HOST}:${PORT} · 자료 ${library.index.chunks.length}조각 · 답: ${how} · 인증 ${ACCESS_CODE ? "켜짐" : "꺼짐"}`);
});
