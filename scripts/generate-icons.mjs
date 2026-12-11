// Generates favicon + PWA icons from public/logo.svg. Run: npm run icons
import { readFile, writeFile, mkdir } from "node:fs/promises";
import sharp from "sharp";

const INDIGO = "#26215C";
const logo = await readFile("public/logo.svg", "utf8");
// The artwork without the <svg> wrapper and the rounded background tile.
const artwork = logo.replace(/<svg[^>]*>|<\/svg>|<rect[^>]*\/>/g, "").trim();

const render = (svg, size) =>
  sharp(Buffer.from(svg), { density: (72 * size) / 64 })
    .resize(size, size)
    .png()
    .toBuffer();

// Full-bleed square for maskable / Apple icons: the OS applies its own mask, so
// the artwork is scaled into the central safe zone.
const fullBleed = (scale) =>
  `<svg viewBox="0 0 64 64" width="64" height="64" xmlns="http://www.w3.org/2000/svg">` +
  `<rect width="64" height="64" fill="${INDIGO}"/>` +
  `<g transform="translate(32 32) scale(${scale}) translate(-32 -34)">${artwork}</g></svg>`;

const rounded = logo.replace("<svg ", '<svg width="64" height="64" ');

/** Wraps a PNG in a minimal single-image .ico container. */
function toIco(png, size) {
  const header = Buffer.alloc(22);
  header.writeUInt16LE(1, 2); // type: icon
  header.writeUInt16LE(1, 4); // image count
  header.writeUInt8(size, 6);
  header.writeUInt8(size, 7);
  header.writeUInt16LE(1, 10); // colour planes
  header.writeUInt16LE(32, 12); // bits per pixel
  header.writeUInt32LE(png.length, 14);
  header.writeUInt32LE(22, 18); // offset of PNG data
  return Buffer.concat([header, png]);
}

await mkdir("public/icons", { recursive: true });
for (const size of [192, 512]) {
  await writeFile(`public/icons/icon-${size}.png`, await render(rounded, size));
  await writeFile(`public/icons/maskable-${size}.png`, await render(fullBleed(0.9), size));
}
await writeFile("src/app/apple-icon.png", await render(fullBleed(1.05), 180));
await writeFile("src/app/icon.svg", logo);
await writeFile("src/app/favicon.ico", toIco(await render(rounded, 48), 48));
console.log("Icons generated.");
