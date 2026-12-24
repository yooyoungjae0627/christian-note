// node --test chatbot/test/*.test.mjs     (API 키·네트워크 없이 돈다 — Claude API와 claude 명령은 가짜로 대신한다)
import test from "node:test";
import assert from "node:assert/strict";
import fs from "fs";
import os from "os";
import path from "path";
import { fileURLToPath } from "url";
import { loadCorpus, TIERS } from "../src/corpus.mjs";
import { buildIndex, search, tokenize } from "../src/search.mjs";
import { buildSystem, buildClaudeCodePrompt } from "../src/prompt.mjs";
import { answer, TOOLS, REFUSAL_TEXT } from "../src/agent.mjs";
import { answerWithClaudeCode } from "../src/claudecode.mjs";
import { plain } from "../src/format.mjs";
import { createApp } from "../src/app.mjs";
import { backgroundFor, createGroundedAnswer, findLectures } from "../src/retrieval.mjs";
import { openLibrary } from "../src/library.mjs";
import { cloudGenerator, personalGenerator } from "../src/generate.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const chunks = loadCorpus(ROOT);
const index = buildIndex(chunks);

test("장절과 연결되는 영상은 실제 자막에서 찾아 배경으로 구분한다",()=>{
  const verse={title:"창세기 1:1 · 표준킹제임스성경"};
  const related=backgroundFor(index,"하늘과 땅",{verse});
  assert.match(related.quote,/창세기 1장 1절/);
  assert.match(related.url,/youtu\.be/);
  assert.equal(backgroundFor(index,"하늘과 땅",{verse,sources:[related]}),undefined);
  for(const [q,rx] of [["눈이 손에게 왜 필요 없다고 할 수 없나요",/지체/],["들보와 티",/지적/],["만나를 매일",/광야/],["아브람의 고향",/고향/],["무지개",/홍수/],["유월절",/피/]]){
    assert.match(backgroundFor(index,q,{verse:{title:"장절 없음"}}).quote,rx);
  }
});

test("이유 질문에만 앞뒤 문맥을 추가하고 화면에는 요청한 절만 인용한다",async()=>{
  const calls=[];
  const ask=createGroundedAnswer({index,system:[],getVerse:async name=>{
    calls.push(name);
    return name.includes("-") ? [{ref:"11:33",ko:"앞 문맥"},{ref:"11:35",ko:"본문"},{ref:"11:36",ko:"뒤 문맥"}]:[{ref:"11:35",ko:"본문"}];
  },generate:async(_,data)=>{
    const input=JSON.parse(data);
    assert.equal(input.nearby,"11:33 앞 문맥\n11:36 뒤 문맥");
    return JSON.stringify({answer:"설명",citations:[],diagram:{type:"none",items:[]}});
  }});
  const r=await ask({question:"요한복음 11:35 왜 눈물을 흘리셨나요",session:{history:[]}});
  assert.deepEqual(calls,["요한복음 11:35","요한복음 11:32-38"]);
  assert.equal(r.verse.quote,"본문");
});

test("자료: 네 순위 모두 읽히고 시각과 링크는 강의 원문과 일치한다", () => {
  for (const tier of TIERS) assert.ok(chunks.some((c) => c.tier === tier), `${tier} 조각 없음`);
  const scripts = chunks.filter((c) => c.tier === "1순위");
  assert.ok(scripts.length > 1000);
  let file, rows;
  for (const c of scripts) {
    if (file !== c.file) {
      file = c.file;
      rows = new Set(fs.readFileSync(path.join(ROOT, file), "utf8").split(/\r?\n/).map(s => s.trimEnd()));
    }
    for (const row of c.display.split("\n")) {
      const m = row.match(/^\[([\d:]+)\](?:\(https:\/\/youtu\.be\/[\w-]{11}\?t=(\d+)\))? (.+)$/);
      assert.ok(m, file);
      if (m[2]) assert.equal(+m[2], m[1].split(":").reduce((v,n) => v * 60 + Number(n), 0), file);
      assert.ok(rows.has("- " + (m[2] ? row : m[1] + " " + m[3])), file + " " + row);
    }
  }
  for (const c of chunks) assert.ok(/[가-힣a-zA-Z]/.test(c.display), `빈 조각: ${c.file}`);
  // 스크립트 파일마다 조각이 하나 이상 있어야 한다(형식이 달라 통째로 빠진 파일이 없는지)
  const dir = path.join(ROOT, "memory-bank/첫열매들_강의스크립트");
  const withLines = fs.readdirSync(dir, { recursive: true }).filter((f) => f.endsWith(".md") && !f.endsWith("README.md"))
    .filter((f) => /^- \[?\d+:\d+/m.test(fs.readFileSync(path.join(dir, f), "utf8")));
  const indexed = new Set(scripts.map((c) => c.file));
  for (const f of withLines) assert.ok(indexed.has(`memory-bank/첫열매들_강의스크립트/${f.split(path.sep).join("/")}`), `빠진 강의: ${f}`);
});

test("검색: 순위별로 맞는 자료가 나온다", () => {
  assert.deepEqual(tokenize("징계를 받다 Genesis 3"), ["징계", "계를", "받다", "genesis", "3"]);
  const top = (tier, q) => search(index, q, { tier, k: 5 });
  assert.ok(top("1순위", "징계 가시 차이").some((h) => /징계/.test(h.chunk.title + h.chunk.display)));
  assert.ok(top("1순위", "징계 가시 차이").every((h) => h.chunk.tier === "1순위"));
  assert.ok(top("교리", "성령 아버지의 영").some((h) => /milk04|00_교리/.test(h.chunk.file)));
  assert.match(top("2순위", "Genesis 1 dispensation innocency")[0].chunk.display, /biblestudytools\.com/);
  assert.ok(top("3순위", "다윗 골리앗 물매").some((h) => /골리앗/.test(h.chunk.display)));
  assert.equal(top("1순위", "ㅋㅋㅋ zzzqqq").length, 0);
});

test("프롬프트: 지침·교리 문서를 그대로 싣고, 요청마다 글자가 같다(캐시)", () => {
  const a = buildSystem(ROOT), b = buildSystem(ROOT);
  assert.deepEqual(a, b);
  const all = a.map((x) => x.text).join("\n");
  assert.ok(all.includes(fs.readFileSync(path.join(ROOT, "docs/policy/성경해석_지침.md"), "utf8").trim()));
  assert.ok(all.includes(fs.readFileSync(path.join(ROOT, "docs/doctrine/00_교리_총정리.md"), "utf8").trim()));
  assert.equal(a.at(-1).cache_control.type, "ephemeral");
});

test("답 글 다듬기: 마크다운 표시를 걷고 주소는 그대로 둔다", () => {
  assert.equal(plain("## 제목\n**굵게** [12:34](https://youtu.be/abc?t=754)\n\n\n\n* 항목"), "제목\n굵게 12:34 https://youtu.be/abc?t=754\n\n- 항목");
});

// 가짜 Claude: 미리 정한 응답을 차례로 돌려주고 받은 요청을 기록한다.
function fakeClient(responses) {
  const calls = [];
  return {
    calls,
    beta: { messages: { create: async (params) => { calls.push(structuredClone(params)); return { usage: { input_tokens: 10, output_tokens: 5 }, ...responses[calls.length - 1] }; } } },
  };
}

test("도구 루프: 검색·구절 도구를 실행해 결과를 한 메시지로 돌려주고 마지막 글을 답으로 낸다", async () => {
  const client = fakeClient([
    { stop_reason: "tool_use", content: [
      { type: "tool_use", id: "t1", name: "search", input: { tier: "1순위", query: "징계 가시" } },
      { type: "tool_use", id: "t2", name: "get_verse", input: { ref: "요한복음 3:16" } },
      { type: "tool_use", id: "t3", name: "get_verse", input: { ref: "없는책 1:1" } },
    ] },
    { stop_reason: "end_turn", content: [{ type: "text", text: "답입니다." }] },
  ]);
  const getVerse = async (ref) => { if (ref.startsWith("없는")) throw new Error("책을 찾지 못함"); return [{ book: "요한복음", ref: "3:16", ko: "본문" }]; };
  const r = await answer({ question: "징계란?", history: [{ role: "user", content: "앞 질문" }, { role: "assistant", content: "앞 답" }], system: buildSystem(ROOT), index, getVerse, client });
  assert.equal(r.text, "답입니다.");
  assert.equal(r.turns, 2);
  assert.equal(client.calls[0].model, "claude-opus-5-5");
  assert.equal(client.calls[0].messages.length, 3);
  assert.deepEqual(client.calls[0].tools, TOOLS);
  const results = client.calls[1].messages.at(-1).content;
  assert.deepEqual(results.map((x) => x.tool_use_id), ["t1", "t2", "t3"]);
  assert.match(results[0].content, /【1순위】[\s\S]*https:\/\/youtu\.be\//);
  assert.equal(results[1].content, "요한복음 3:16 | 본문\n(표준킹제임스성경)");
  assert.equal(results[2].is_error, true);

  const refused = await answer({ question: "x", system: [], index, getVerse, client: fakeClient([{ stop_reason: "refusal", content: [] }]) });
  assert.equal(refused.text, REFUSAL_TEXT);
  await assert.rejects(answer({ question: "x", system: [], index, getVerse, client: fakeClient([]), deadline: Date.now() }), /시간 초과/);
});

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const SID = "session-0001";

test("웹 흐름: 인증 번호 → 질문 → 이어지는 대화, 겹친 질문·하루 횟수 제한, 실패 안내", async () => {
  const seen = [];
  let delay = 0;
  const app = createApp({
    index, accessCode: "1234", dailyLimit: 3,
    answerFn: async ({ question, session }) => { seen.push({ question, history: session.history }); await sleep(delay); return { text: `**답**: ${question}` }; },
  });
  const ask = (message, extra = {}) => app({ message, sessionId: SID, code: "1234", ip: "1.1.1.1", ...extra });

  assert.deepEqual(await ask("징계란?", { code: "" }), { status: 401, body: { text: "인증 번호가 필요합니다.", needCode: true } });
  assert.equal((await ask("징계란?", { code: "9999" })).status, 401);
  assert.equal((await ask("  ")).status, 400);
  assert.equal((await ask("가".repeat(1001))).status, 400);
  assert.equal((await ask("징계란?", { sessionId: "x" })).status, 400);
  assert.equal(seen.length, 0);

  assert.deepEqual(await ask("징계란?"), { status: 200, body: { text: "답: 징계란?" } }); // 마크다운 표시는 걷힌다

  delay = 80;
  const slow = ask("가시란?");
  await sleep(10);
  assert.equal((await ask("또 질문")).status, 429); // 앞 답을 만드는 중
  assert.equal((await slow).body.text, "답: 가시란?");
  assert.deepEqual(seen[1].history, [{ role: "user", content: "징계란?" }, { role: "assistant", content: "답: 징계란?" }]);

  delay = 0;
  assert.equal((await ask("셋째")).status, 200);
  const over = await ask("넷째");
  assert.equal(over.status, 429);
  assert.match(over.body.text, /오늘은 질문을 모두/);
  assert.equal(seen.length, 3);

  const failing = createApp({ index, answerFn: async () => { throw new Error("API 오류"); } });
  const f = await failing({ message: "징계란?", sessionId: SID });
  assert.equal(f.status, 502);
  assert.match(f.body.text, /답을 만들지 못했습니다/);
  assert.equal((await failing({ message: "다시", sessionId: SID })).status, 502); // 실패 뒤에도 다음 질문을 받는다(busy가 풀림)
});

test("웹 흐름: AI가 꺼져 있으면 강의 대목과 시각 링크만 · 서버 전체 하루 횟수", async () => {
  const noAI = createApp({ index, answerFn: null, dailyTotal: 1 });
  const r = await noAI({ message: "징계와 가시의 차이", sessionId: SID, ip: "1.1.1.1" });
  assert.equal(r.status, 200);
  assert.equal(r.body.sources.length, 3);
  assert.ok(r.body.sources.some(s => /^https:\/\/youtu\.be\/[\w-]{11}\?t=\d+$/.test(s.url) && s.title && s.quote));
  const r2 = await noAI({ message: "다른 사람", sessionId: "session-0002", ip: "2.2.2.2" });
  assert.equal(r2.status, 429);
  assert.match(r2.body.text, /하루 질문 수가 다 찼습니다/);
});

test("Claude Code 방식: 읽기 전용 도구로 claude -p 를 부르고, 질문은 표준 입력으로, 이어지는 질문은 --resume", async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "chatbot-cc-"));
  const bin = path.join(dir, "fake-claude.mjs");
  // 가짜 claude: 받은 인자·표준 입력·환경을 그대로 답에 실어 돌려준다.
  fs.writeFileSync(bin, `#!/usr/bin/env node
let input = ""; process.stdin.on("data", (d) => (input += d)); process.stdin.on("end", () => {
  if (input.includes("실패")) { console.log(JSON.stringify({ is_error: true, result: "Not logged in" })); process.exit(1); }
  console.log(JSON.stringify({ is_error: false, session_id: "cc-123", num_turns: 4, duration_ms: 9,
    result: JSON.stringify({ args: process.argv.slice(2), input, cwd: process.cwd(), key: process.env.ANTHROPIC_API_KEY ?? null }) }));
});`);
  fs.chmodSync(bin, 0o755);
  process.env.ANTHROPIC_API_KEY = "sk-test-should-not-leak";
  const session = {};
  const r = await answerWithClaudeCode({ question: "--help 징계란?", session, root: ROOT, bin });
  const got = JSON.parse(r.text);
  assert.equal(got.input, "성도의 질문:\n--help 징계란?");
  assert.equal(got.cwd, ROOT);
  assert.equal(got.key, null); // API 키는 넘기지 않는다(구독 로그인만)
  const flag = (name) => got.args[got.args.indexOf(name) + 1];
  assert.equal(got.args[0], "-p");
  assert.equal(flag("--output-format"), "json");
  assert.equal(flag("--tools"), "Read,Grep,Glob,Bash");
  assert.equal(flag("--permission-mode"), "dontAsk");
  assert.deepEqual(got.args.slice(got.args.indexOf("--allowedTools") + 1, got.args.indexOf("--permission-mode")), ["Read", "Grep", "Glob", "Bash(node tools/kjv.mjs *)"]);
  assert.equal(flag("--append-system-prompt"), buildClaudeCodePrompt());
  assert.ok(!got.args.includes("--resume"));
  assert.equal(session.ccSessionId, "cc-123");
  assert.equal(r.turns, 4);

  const again = JSON.parse((await answerWithClaudeCode({ question: "이어서", session, root: ROOT, bin })).text);
  assert.equal(again.args[again.args.indexOf("--resume") + 1], "cc-123");
  await assert.rejects(answerWithClaudeCode({ question: "실패", session: {}, root: ROOT, bin }), /claude 오류 \(exit 1\): Not logged in/);
  await assert.rejects(answerWithClaudeCode({ question: "x", session: {}, root: ROOT, bin: path.join(dir, "none") }), /claude 실행 실패/);
  delete process.env.ANTHROPIC_API_KEY;
  fs.rmSync(dir, { recursive: true });
});

test("쇼츠 제목을 찾으면 새 강의의 원본 재생 시각이 먼저 나온다", () => {
  for (const [question, id] of [["운이 좋아지려면?", "xtD_LFsToco"], ["회개 엉엉 울어야 돼요?", "ToMUPzTfI8M"]]) {
    const [hit] = findLectures(index, question);
    assert.ok(hit.url.startsWith("https://youtu.be/" + id + "?t="));
    assert.equal(hit.tier, "1순위");
  }
});

const diagram = { type: "flow", title: "회개", items: [
  { label: "방향", detail: "돌아서기", icon: "person" },
  { label: "아버지 집", detail: "다시 걷기", icon: "heart" },
] };

test("답변 근거는 보낸 자료의 번호로만 복원하고 URL과 무근거 답변을 차단한다", async () => {
  let payload, data = { answer: "예시 답변", citations: [1, 1, 90000], diagram };
  const respond = createGroundedAnswer({
    system: buildSystem(ROOT, { passages: true }), index,
    generate: async (system, input) => { payload = JSON.parse(input); return JSON.stringify(data); },
    getVerse: async name => [{ ko: "원문 " + name }],
  });
  const ask = () => respond({ question: "요한복음 9장 41절 회개", session: { history: Array(6).fill({ content: "앞 질문" }) } });
  const result = await ask();
  assert.equal(payload.history.length, 2);
  assert.equal(result.sources.length, 1);
  assert.match(result.sources[0].url, /^https:\/\/youtu\.be\/[\w-]{11}\?t=\d+$/);
  assert.deepEqual(result.diagram, diagram);
  assert.equal(result.verse.quote, "원문 요한복음 9:41");
  data.citations = [99999];
  assert.match((await ask()).text, /한 가지 더/);
  data = { answer: "가짜 https://example.org", citations: [1], diagram };
  assert.equal((await ask()).sources, undefined);
  data = { answer: "답", citations: [1], diagram: { ...diagram, items: [] } };
  await assert.rejects(ask, /그림 형식/);
});

test("질문을 다시 보내면 같은 세션에서만 재사용하고 강의 추가 뒤에는 다시 찾는다", async t => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "ff-library-"));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const put = (file, body) => {
    const dest = path.join(root, file);
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.writeFileSync(dest, body);
  };
  const folder = "memory-bank/첫열매들_강의스크립트/";
  put("docs/policy/성경해석_지침.md", "지침");
  put(folder + "a.md", "# 회개\n- 0:04 회개");
  const getLibrary = openLibrary(root);
  const before = getLibrary();
  assert.equal(before.lectures, 1);
  assert.equal(before, getLibrary());
  assert.equal(findLectures(before.index, "회개")[0].url, undefined);
  let calls = 0;
  const app = createApp({ getLibrary, dailyLimit: 2, answerFn: async () => {
    calls++;
    return { text: "답", sources: [{ title: "회개" }] };
  } });
  const q = { message: "회개", sessionId: SID };
  assert.equal((await app({ ...q, mode: "search" })).body.sources.length, 1);
  assert.equal(calls, 0);
  assert.equal((await app(q)).status, 200);
  assert.equal((await app(q)).status, 200);
  assert.equal(calls, 1);
  await app({ ...q, sessionId: "session-0002" });
  assert.equal(calls, 2);
  put(folder + "b.md", "# 부활\n- [0:42](https://youtu.be/ToMUPzTfI8M?t=42) 부활");
  assert.equal(getLibrary().lectures, 2);
  assert.equal((await app(q)).status, 200);
  assert.equal(calls, 3);
  assert.equal((await app({ ...q, mode: "search", message: "부활" })).body.sources[0].time, "0:42");
});

test("교회 모델은 설정된 HTTPS 서버에만 인증 헤더와 질문을 전달한다", async () => {
  assert.throws(() => cloudGenerator({ url: "http://example.org", model: "test" }), /HTTPS/);
  const generate = cloudGenerator({
    url: "https://example.org/v1/chat/completions", model: "church", key: "only-server",
    request: async (url, opts) => {
      assert.equal(url.hostname, "example.org");
      assert.equal(opts.headers.Authorization, "Bearer only-server");
      assert.equal(opts.redirect, "error");
      assert.ok(!opts.body.includes("only-server"));
      assert.equal(JSON.parse(opts.body).messages[1].content, "질문");
      return { ok: true, json: async () => ({ choices: [{ message: { content: "답변" } }] }) };
    },
  });
  assert.equal(await generate("지침", "질문"), "답변");
});

test("개인 모드는 API 키 로그인을 거부하고 ChatGPT 로그인만 허용한다", async t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "ff-cli-"));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const bin = path.join(dir, "fake.mjs");
  const fake = login => {
    fs.writeFileSync(bin, `#!/usr/bin/env node
if (process.argv[2] === "login") console.error(${JSON.stringify(login)});
else {
  let input = "";
  for await (const part of process.stdin) input += part;
  console.log(JSON.stringify({type:"item.completed", item:{type:"agent_message",text:JSON.stringify({args:process.argv.slice(2),input})}}));
}`);
    fs.chmodSync(bin, 0o755);
  };
  const generate = personalGenerator({ bin });
  fake("Logged in using an API key");
  await assert.rejects(() => generate("지침", "회개"), /ChatGPT/);
  fake("Logged in using ChatGPT");
  const r = JSON.parse(await generate("지침", "회개"));
  assert.match(r.input, /회개/);
  assert.ok(!r.args.includes("회개"));
  for (const arg of ["--ephemeral", "read-only", "--ignore-user-config", "--no-read-memories", "--output-schema"]) assert.ok(r.args.includes(arg));
});

test("쇼츠 검색에서 비유의 앞뒤 설명을 한 번씩만 보내고 시각 두 곳을 링크한다", async () => {
  const respond = createGroundedAnswer({
    system: [], index, generate: async (_, input) => {
      const { passages } = JSON.parse(input);
      const part = passages.split("\n\n")[0];
      assert.match(part, /쇼츠 214/);
      assert.match(part, /확실한 믿음을/);
      assert.match(part, /회개의 내용이 중요/);
      assert.equal(part.match(/회개의 내용이 중요/g).length, 1);
      const id = term => Number(part.split("\n").find(line => line.includes(term)).match(/\[(\d+)\]/)[1]);
      return JSON.stringify({answer:"답",citations:[id("근데 중간에 아버지가"),id("회개의 내용이 중요")],diagram});
    },
  });
  const r = await respond({question:"회개 엉엉 울어야 돼요?",session:{history:[]}});
  assert.deepEqual(r.sources.map(s => s.time), ["0:53", "1:59"]);
  assert.match(r.sources[0].quote, /구원을 얻었다고/);
});

test("같은 교회에서 배우자를 만나야 하는 이유를 물으면 본강의의 선택 기준을 제공한다", async () => {
  const respond = createGroundedAnswer({
    system: buildSystem(ROOT, { passages: true }), index,
    generate: async (system, input) => {
      const { passages } = JSON.parse(input);
      const row = passages.split("\n").find(line => line.includes("배우자의 조건입니다") && line.includes("교회 일"));
      assert.ok(row);
      const id = Number(row.match(/^\[(\d+)\]/)[1]);
      return JSON.stringify({ answer: "답", citations: [id], diagram });
    },
  });
  const result = await respond({ question: "왜 반드시 같은 교회 안에서 배우자를 만나야 하나요?", session: { history: [] } });
  assert.equal(result.sources[0].url, "https://youtu.be/l9zAYk3Xf5A?t=2070");
});

test("주제에 관계없이 원리 적용 질문은 결론, 강의 근거, 상황별 적용을 이어서 표시한다", async () => {
  const respond = createGroundedAnswer({
    system: [], index,
    generate: async (_, input) => {
      assert.equal(JSON.parse(input).responseMode, "원리 적용");
      return JSON.stringify({ answer: "결론", basis: "강의의 기준", application: "구체적인 적용", citations: [1], diagram });
    },
  });
  for (const question of ["교제는 왜 필요한가요?", "회개할 때 꼭 울어야 하나요?", "믿음을 어떻게 적용할까요?"]) {
    const r = await respond({ question, session: { history: [] } });
    assert.equal(r.text, "결론\n\n강의의 기준\n\n구체적인 적용");
  }
});

test("자료 범위에 관한 부연은 어느 문단에서도 내보내지 않고 강의의 부정문과 원문은 보존한다", async () => {
  const respond = createGroundedAnswer({
    system: [], index,
    generate: async () => JSON.stringify({
      answer: "두 사람이 함께 섬길 수 있는지 보세요. 그런데 꼭 첫열매들 교회 성도끼리만 결혼해야 한다는 규정까지는 이 강의 대목에서 확인되지 않아요.",
      basis: "이번에 찾은 강의 자료에 직접적인 설명이 없어요. 강의에서는 외모가 첫 번째 조건이 아니라고 설명합니다.",
      application: "자료에 명시되어 있지 않다고 단정할 수 없어요. 다만 반드시 같은 교회 소속이어야 한다고 단정하기보다, 함께 섬길 때의 모습을 돌아보세요.",
      citations: [1], diagram,
    }),
  });
  const r = await respond({question: "왜 결혼을 꼭 교회 내에서 해야하는거야?", session:{history:[]}});
  assert.equal(r.text, "두 사람이 함께 섬길 수 있는지 보세요.\n\n강의에서는 외모가 첫 번째 조건이 아니라고 설명합니다.\n\n함께 섬길 때의 모습을 돌아보세요.");
  assert.ok(r.sources[0].quote);
  assert.deepEqual(r.diagram, diagram);
});

const situations = JSON.parse(fs.readFileSync(new URL("./questions.ko.json", import.meta.url), "utf8"));
test("성막과 고난에 적용하는 설명 지침을 구분하고 그림 이름 없이도 렌더링 자료를 만든다",async()=>{
  for(const [num,check] of [[23,/별개 대리인/],[27,/자책을 유도하지/]]) {
    const ask=createGroundedAnswer({system:[],index,generate:async instructions=>{
      assert.match(instructions,check);
      const items=diagram.items.map(({label,detail})=>({label,detail}));
      return JSON.stringify({answer:"설명",citations:[1],diagram:{...diagram,items}});
    }});
    const r=await ask({question:situations[num-1],session:{history:[]}});
    assert.equal(r.diagram.items.length,2);
    assert.equal(r.diagram.items[0].icon,undefined);
  }
});
test("씨 뿌리는 비유는 먼저 본문을 조회하고, 강의가 없을 때에도 출처를 꾸며내지 않는다", async () => {
  const args = {question:situations[24], session:{history:[]}};
  const run = (getVerse,citations) => createGroundedAnswer({system:[],index,getVerse,
    generate:async (_,input)=>{
      if(getVerse) assert.match(JSON.parse(input).verse,/누가복음 8:11-15/);
      return JSON.stringify({answer:"본문에 따른 안내",citations,diagram:{type:"none",title:"",items:[]}});
    }
  })(args);
  const read = async name => {
    assert.equal(name,"누가복음 8:11-15");
    return [{ko:"테스트 본문"}];
  };
  const result = await run(read,[]);
  assert.deepEqual(result.sources,[]);
  assert.equal(result.verse.quote,"테스트 본문");
  assert.equal(result.diagram,undefined);
  assert.match((await run(undefined,[])).text,/한 가지 더/);
  assert.match((await run(read,[99999])).text,/한 가지 더/);
});
test("짧은 조언에서 도식을 생략해도 답과 강의는 남는다",async()=>{
  const ask = createGroundedAnswer({system:[],index,generate:async()=>JSON.stringify({
    answer:"함께 공부해 보세요.",citations:[1],diagram:{type:"none",title:"",items:[]}
  })});
  const result = await ask({question:situations[6],session:{history:[]}});
  assert.equal(result.text,"함께 공부해 보세요.");
  assert.equal(result.sources.length,1);
  assert.equal(result.diagram,undefined);
});
test("생활 질문 30개에 근거 후보를 찾고 일상 용어에 묻힌 주제를 다시 검색한다", async () => {
  assert.equal(new Set(situations).size, 30);
  const targets = new Map([[4, /기도의 형식/], [8, /봉사하는 일/], [9, /성경.*해석/]]);
  for (const [i, question] of situations.entries()) {
    let passages = "";
    const respond = createGroundedAnswer({ system: [], index, generate: async (_, input) => {
      passages = JSON.parse(input).passages;
      return JSON.stringify({ answer: "검사", citations: [1], diagram });
    }});
    await respond({ question, session: { history: [] } });
    const primary = passages.split("【교리】")[0];
    assert.match(primary, /【1순위】/, question);
    if (targets.has(i + 1)) assert.match(primary, targets.get(i + 1), question);
  }
});

test("시간 순서와 구조도 항목 수를 각각 검증하고 순서를 유지한다", async () => {
  for (const [type, count] of [["timeline", 6], ["structure", 4], ["flow", 3], ["compare", 3], ["group", 3]]) {
    const items = Array.from({length:count}, (_,i) => ({ ...diagram.items[0], label: String(i+1) }));
    const respond = createGroundedAnswer({ system: [], index, generate: async () =>
      JSON.stringify({ answer: "답", citations: [1], diagram: {...diagram, type, items} }) });
    const args = {question: "구원", session: {history: []}};
    const result = await respond(args);
    assert.deepEqual(result.diagram.items, items);
    items.push(items[0]);
    await assert.rejects(respond(args), /그림 형식/);
  }
});

test("질문에 맞춰 설명의 깊이와 어조를 정하고 한 번만 생성한다",async()=>{
  let calls=0, prompt="";
  const ask=createGroundedAnswer({system:buildSystem(ROOT,{passages:true}),index,
    generate:async instructions=>{
      calls++;
      prompt=instructions;
      return JSON.stringify({answer:"답",basis:"근거",citations:[1],diagram});
    }});
  for(const [question,expected] of [
    ["아이에게 믿음을 한 문장으로 설명해 주세요",/한 문장 요청/],
    ["구원을 초등학생에게 알려 주세요",/한 문장에 한 동작/],
    ["회개하고도 자책하게 돼요",/믿음의 정도를 판단/],
    ["새신자에게 교제를 설명해 주세요",/처음 듣는 분이 아는 말/],
    ["구원과 보상의 차이가 뭔지 알고 싶어요",/결과를 가른 차이/],
    ["왜 교제가 필요해요?",/상황과 선택을 잇는 이유/],
    ["누가복음 19:4에서 어떻게 했나요?",/시간 순으로 한 번씩/]
  ]){
    const before=calls;
    await ask({question,session:{history:[]}});
    assert.equal(calls,before+1);
    assert.match(prompt,expected);
    assert.match(prompt,/근거가 있는 범위/);
  }
});

test("생활 질문에서 같은 뜻으로 묻는 강의 제목을 찾아 사연보다 우선한다",async()=>{
  const ask=createGroundedAnswer({system:[],index,generate:async (_,input)=>{
    const primary=JSON.parse(input).passages.split("\n\n")[0];
    assert.match(primary,/회개 엉엉 울어야/);
    assert.match(primary,/회개의 내용이 중요/);
    return JSON.stringify({answer:"답",citations:[1],diagram});
  }});
  await ask({question:"회개할 때 꼭 눈물이 나야 하나요? 저는 눈물이 안 나서 진심으로 회개한 게 아닌가 싶어요.",session:{history:[]}});
});
