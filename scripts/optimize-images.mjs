// Builds responsive AVIF/WebP images from the client's photos (veon/research/img) into public/img
// and writes src/data/images.json (intrinsic sizes + generated widths) for the Pic component.
// Run: node scripts/optimize-images.mjs
import sharp from "sharp";
import fs from "node:fs";
import path from "node:path";

const SRC = path.resolve("../veon/research/img");
const OUT = path.resolve("public/img");
const MANIFEST = path.resolve("src/data/images.json");
fs.mkdirSync(OUT, { recursive: true });
fs.mkdirSync(path.dirname(MANIFEST), { recursive: true });

// One light correction for all photos: a touch cooler, no filters.
const cool = (img) => img.linear([0.98, 1, 1.03], [0, 0, 0]);

/** name, file, widths, optional crop {left, top, width, height} in source pixels */
const jobs = [
  { name: "hero-wide", file: "2019-08-Photo-11.jpg", widths: [800, 1280, 1920, 2560], crop: { left: 0, top: 560, width: 5715, height: 2598 } },
  { name: "hero-tall", file: "2019-08-Photo-12.jpg", widths: [480, 780, 1100], crop: { left: 517, top: 250, width: 1217, height: 1217 } },
  { name: "cottages-water", file: "2016-11-котеджи-вид-з-води-yа-сайт-1048.jpg", widths: [640, 1048] },
  { name: "cottages-row", file: "2016-11-котеджи-всі-1048.jpg", widths: [640, 1048] },
  { name: "day-horse", file: "2025-04-photo_2025-04-26_14-46-20.jpg", widths: [560, 1100] },
  { name: "day-tennis", file: "2025-04-photo_2025-04-26_14-46-03.jpg", widths: [560, 1100] },
  { name: "day-mouflon", file: "2025-04-photo_2023-08-26_16-02-01.jpg", widths: [420, 840] },
  { name: "day-deer", file: "2025-04-photo_2023-05-31_13-43-27.jpg", widths: [420, 840] },
  { name: "eve-sauna", file: "2025-04-photo_2025-04-26_14-46-04.jpg", widths: [560, 1100] },
  { name: "eve-table", file: "2019-08-Photo-18.jpg", widths: [560, 1100, 1600] },
  { name: "morning-hall", file: "2025-06-photo_2022-06-08_15-54-19.jpg", widths: [560, 1080] },
  { name: "pier-banquet", file: "2025-04-photo_2025-04-26_14-01-30-2.jpg", widths: [640, 1280] },
  { name: "pier-wedding", file: "2019-08-Photo-0694.jpg", widths: [420, 840, 1200] },
  { name: "pier-cafe", file: "2025-04-photo_2023-07-18_15-44-11.jpg", widths: [420, 840] },
  { name: "trip-alley", file: "2025-04-photo_2023-11-10_19-34-53.jpg", widths: [640, 1280] },
];

const manifest = {};
for (const j of jobs) {
  const base = () => {
    let img = sharp(path.join(SRC, j.file)).rotate();
    if (j.crop) img = img.extract(j.crop);
    return cool(img);
  };
  const meta = await base().toBuffer({ resolveWithObject: true });
  const w0 = meta.info.width, h0 = meta.info.height;
  const widths = j.widths.filter((w) => w <= w0);
  if (!widths.length) widths.push(w0);
  for (const w of widths) {
    const h = Math.round((h0 * w) / w0);
    await base().resize(w, h).webp({ quality: 76 }).toFile(path.join(OUT, `${j.name}-${w}.webp`));
    await base().resize(w, h).avif({ quality: 52 }).toFile(path.join(OUT, `${j.name}-${w}.avif`));
  }
  manifest[j.name] = { w: w0, h: h0, widths };
  console.log(j.name, w0, h0, widths.join(","));
}

// Logos: trim the empty margin so the mark reads at header size; keep PNG (transparency) + WebP.
for (const [name, file] of [["logo", "logo-rezydentsiya-logo-ua.png"], ["logo-light", "logo-rezydentsiya-logo-white.png"]]) {
  const trimmed = await sharp(path.join(SRC, file)).trim({ threshold: 1 }).png().toBuffer();
  const buf = await sharp(trimmed).extend({ top: 4, bottom: 4, left: 4, right: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toBuffer({ resolveWithObject: true });
  fs.writeFileSync(path.join(OUT, `${name}.png`), buf.data);
  await sharp(buf.data).webp({ quality: 90 }).toFile(path.join(OUT, `${name}.webp`));
  manifest[name] = { w: buf.info.width, h: buf.info.height, widths: [buf.info.width] };
  console.log(name, buf.info.width, buf.info.height);
}

fs.writeFileSync(MANIFEST, JSON.stringify(manifest, null, 2) + "\n");
