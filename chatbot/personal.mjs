// 개인 계정은 항상 로컬에서만 쓴다. 교회 배포용 server.mjs와 분리한 진입점.
process.env.CHATBOT_BACKEND = "codex";
process.env.CHATBOT_HOST = "127.0.0.1";
await import("./src/server.mjs");
