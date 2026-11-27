import fs from "node:fs";
const list = JSON.parse(fs.readFileSync("list.json", "utf8"));
for (const v of list) {
  if (fs.existsSync(`data/${v.id}.json`) || fs.existsSync(`meta/${v.id}.json`)) continue;
  const html = await (await fetch(`https://www.youtube.com/watch?v=${v.id}&hl=ko`, { headers: { "accept-language": "ko-KR" } })).text();
  const m = html.match(/var ytInitialPlayerResponse = (\{.*?\});(?:var|<\/script>)/s);
  const pr = m ? JSON.parse(m[1]) : {}; const vd = pr.videoDetails || {};
  const pub = pr.microformat?.playerMicroformatRenderer?.publishDate || null, length = +vd.lengthSeconds || null, desc = vd.shortDescription || "", title = vd.title || v.title;
  fs.writeFileSync(`meta/${v.id}.json`, JSON.stringify({ ...v, title, length, desc, pub, track: null, events: null, pending: true }));
  console.log(v.id, pub, length);
  await new Promise((r) => setTimeout(r, 800));
}
