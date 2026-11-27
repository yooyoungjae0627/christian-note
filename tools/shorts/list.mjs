import fs from "node:fs";
const html = fs.readFileSync(process.argv[2], "utf8");
const data = JSON.parse(html.match(/var ytInitialData = (\{.*?\});<\/script>/s)[1]);
const key = html.match(/"INNERTUBE_API_KEY":"([^"]+)"/)[1];
const ver = html.match(/"INNERTUBE_CLIENT_VERSION":"([^"]+)"/)[1];
const out = new Map();
function walk(o, conts) {
  if (!o || typeof o !== "object") return;
  if (o.shortsLockupViewModel) {
    const v = o.shortsLockupViewModel;
    const id = v.onTap?.innertubeCommand?.reelWatchEndpoint?.videoId || v.entityId?.replace("shorts-shelf-item-", "");
    const title = v.overlayMetadata?.primaryText?.content || v.accessibilityText;
    if (id && !out.has(id)) out.set(id, { id, title, views: v.overlayMetadata?.secondaryText?.content });
    return;
  }
  if (o.continuationItemRenderer) { const t = o.continuationItemRenderer.continuationEndpoint?.continuationCommand?.token; if (t) conts.push(t); return; }
  for (const k in o) walk(o[k], conts);
}
// only the selected tab
const tabs = data.contents.twoColumnBrowseResultsRenderer.tabs;
const tab = tabs.find(t => t.tabRenderer?.selected);
let conts = []; walk(tab, conts);
while (conts.length) {
  const token = conts.shift();
  const r = await fetch(`https://www.youtube.com/youtubei/v1/browse?key=${key}`, { method: "POST", headers: { "content-type": "application/json" },
    body: JSON.stringify({ context: { client: { clientName: "WEB", clientVersion: ver, hl: "ko", gl: "KR" } }, continuation: token }) });
  const j = await r.json(); const c2 = []; walk(j.onResponseReceivedActions, c2); conts.push(...c2);
  console.error("page", out.size);
}
fs.writeFileSync(process.argv[3], JSON.stringify([...out.values()], null, 1));
console.error("total", out.size);
