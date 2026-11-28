import * as mupdf from "mupdf";
import fs from "fs";
const [,, pdf, ...pages] = process.argv;
const doc = mupdf.Document.openDocument(fs.readFileSync(pdf), "application/pdf");
for (const p of pages) {
  const pg = doc.loadPage(+p - 1);
  const [x0,y0,x1,y1] = pg.getBounds();
  const st = JSON.parse(pg.toStructuredText("preserve-images").asJSON());
  const imgs = st.blocks.filter(b => b.type === "image").map(b => b.bbox).filter(b => b.w > 200);
  console.log(p, (y1-y0).toFixed(0), JSON.stringify(imgs.map(b => [Math.round(b.x), Math.round(b.y), Math.round(b.w), Math.round(b.h)])));
}
