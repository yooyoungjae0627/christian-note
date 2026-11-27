import fs from "node:fs";
const list = JSON.parse(fs.readFileSync("list.json", "utf8"));
fs.mkdirSync("data", { recursive: true });
const UA = "com.google.android.youtube/20.10.38 (Linux; U; Android 11) gzip";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
for (const [i, v] of list.entries()) {
  const f = `data/${v.id}.json`; if (fs.existsSync(f)) continue;
  try {
    const j = await (await fetch("https://www.youtube.com/youtubei/v1/player?prettyPrint=false", { method: "POST", headers: { "content-type": "application/json", "user-agent": UA },
      body: JSON.stringify({ context: { client: { clientName: "ANDROID", clientVersion: "20.10.38", androidSdkVersion: 30, hl: "ko", gl: "KR" } }, videoId: v.id }) })).json();
    const tracks = j.captions?.playerCaptionsTracklistRenderer?.captionTracks || [];
    const pick = tracks.find((t) => t.languageCode === "ko" && t.kind !== "asr") || tracks.find((t) => t.languageCode === "ko") || tracks[0];
    let events = null;
    if (pick) { let r; for (let k = 0; k < 60; k++) { r = await fetch(pick.baseUrl + "&fmt=json3"); if (r.status !== 429) break; console.log("429 wait", k); await sleep(180000); } const t = await r.json(); events = t.events || []; }
    const html = await (await fetch(`https://www.youtube.com/watch?v=${v.id}&hl=ko`, { headers: { "accept-language": "ko-KR" } })).text();
    const pub = html.match(/"publishDate":"([^"]+)"/)?.[1] || html.match(/"uploadDate":"([^"]+)"/)?.[1] || null;
    fs.writeFileSync(f, JSON.stringify({ ...v, title: j.videoDetails?.title || v.title, length: +j.videoDetails?.lengthSeconds || null, desc: j.videoDetails?.shortDescription || "", pub,
      tracks: tracks.map((t) => ({ vss: t.vssId, name: t.name?.runs?.[0]?.text || t.name?.simpleText })), track: pick ? { vss: pick.vssId, kind: pick.kind || "uploaded" } : null, events }));
    console.log(i + 1, v.id, pick?.vssId || "자막 없음", events?.length ?? 0);
  } catch (e) { console.log(i + 1, v.id, "ERR", e.message); }
  await sleep(6000);
}
