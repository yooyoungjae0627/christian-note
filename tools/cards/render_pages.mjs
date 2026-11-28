import * as mupdf from "mupdf";
import fs from "fs";
const [,, pdf, out, scale, q, ...pages] = process.argv;
const doc = mupdf.Document.openDocument(fs.readFileSync(pdf), "application/pdf");
console.log("pages", doc.countPages());
for (const p of pages) {
  const pg = doc.loadPage(+p - 1);
  const pix = pg.toPixmap(mupdf.Matrix.scale(+scale, +scale), mupdf.ColorSpace.DeviceRGB, false, true);
  fs.writeFileSync(`${out}/p${String(p).padStart(3,"0")}.jpg`, pix.asJPEG(+q, false));
}
