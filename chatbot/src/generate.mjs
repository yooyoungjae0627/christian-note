import { spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const schema = fileURLToPath(new URL("./reply.schema.json", import.meta.url));

function runCodex(bin, args, input, cwd, timeoutMs) {
  const env = { ...process.env };
  for (const key of Object.keys(env)) {
    if (/^(OPENAI_|CHATBOT_|ANTHROPIC_|CODEX_(API_KEY|ACCESS_TOKEN|THREAD_ID|INTERNAL_ORIGINATOR_OVERRIDE))/.test(key)) delete env[key];
  }
  return new Promise((resolve, reject) => {
    const script = process.platform === "win32" && bin.endsWith(".mjs");
    const child = spawn(script ? process.execPath : bin, script ? [bin, ...args] : args, {
      env, cwd, windowsHide: true, stdio: ["pipe", "pipe", "pipe"],
    });
    let output = "";
    const timer = setTimeout(() => child.kill(), timeoutMs);
    child.stdout.setEncoding("utf8").on("data", part => { output += part; });
    child.stderr.setEncoding("utf8").on("data", part => {
      // login status는 일부 버전에서 stderr로 출력된다. 대화·로그는 수집하지 않는다.
      if (args[0] === "login") output += part;
    });
    child.stdin.on("error", () => {}); // CLI가 먼저 종료된 경우 close에서 처리
    child.on("error", () => { clearTimeout(timer); reject(new Error("Codex 실행 파일을 확인해 주세요.")); });
    child.on("close", code => {
      clearTimeout(timer);
      if (code === 0) resolve(output.trim());
      else reject(new Error(child.killed ? "Codex 시간 초과" : "Codex 실행 실패"));
    });
    child.stdin.end(input);
  });
}

// 개인 PC 전용. 질문은 표준 입력으로만 전달하고 매번 별도 빈 디렉터리에서 실행한다.
export function personalGenerator({ bin = process.env.CODEX_BIN || "codex", model = process.env.CHATBOT_MODEL, timeoutMs = 150000, usage } = {}) {
  return async (instructions, input) => {
    const cwd = fs.mkdtempSync(path.join(os.tmpdir(), "firstfruits-"));
    try {
      const auth = await runCodex(bin, ["login", "status"], "", cwd, 10000);
      if (!/Logged in using ChatGPT/i.test(auth)) throw new Error("개인 ChatGPT 로그인이 필요합니다.");
      const args = [
        "exec", "--sandbox", "read-only", "--ephemeral", "--skip-git-repo-check", "--ignore-user-config",
        "--web-search", "disabled", "--no-read-memories", "--no-subagents",
        "--disable", "shell_tool", "--disable", "apps", "--disable", "plugins",
        "--effort", "low", "--output-schema", schema, "--json",
      ];
      if (model) args.push("--model", model);
      const result = await runCodex(bin, [...args, "-"], instructions + "\n\n입력 자료(JSON)\n" + input, cwd, timeoutMs);
      let answer;
      for (const line of result.split(/\r?\n/)) {
        const event = JSON.parse(line);
        if (event.type === "item.completed" && event.item.type === "agent_message") answer = event.item.text;
        if (event.type === "turn.completed" && event.usage) usage?.(event.usage);
      }
      if (!answer) throw new Error("Codex 응답 없음");
      return answer;
    } finally {
      fs.rmdirSync(cwd);
    }
  };
}

// 교회 모델용 어댑터. 주소와 키는 서버 관리자가 설정한다.
export function cloudGenerator({ url, key, model, request = fetch }) {
  if (!url || !model) throw new Error("CHATBOT_LLM_URL과 CHATBOT_MODEL이 필요합니다.");
  const endpoint = new URL(url);
  const local = ["localhost", "127.0.0.1", "[::1]"].includes(endpoint.hostname);
  if (endpoint.username || endpoint.password || (endpoint.protocol !== "https:" && !(local && endpoint.protocol === "http:"))) {
    throw new Error("교회 모델은 HTTPS 주소를 사용하세요.");
  }
  const format = JSON.stringify(JSON.parse(fs.readFileSync(schema, "utf8")));
  return async (instructions, input) => {
    const response = await request(endpoint, {
      method: "POST", redirect: "error", signal: AbortSignal.timeout(120000),
      headers: { "Content-Type": "application/json", ...(key && { Authorization: "Bearer " + key }) },
      body: JSON.stringify({
        model, stream: false, max_completion_tokens: 2500,
        messages: [{ role: "system", content: instructions + "\nJSON Schema\n" + format }, { role: "user", content: input }],
      }),
    });
    if (!response.ok) throw new Error("교회 모델 연결 실패");
    const result = await response.json();
    return result.choices[0].message.content;
  };
}
