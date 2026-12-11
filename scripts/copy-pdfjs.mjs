// Copies PDF.js into public/ so the reader works offline from fixed URLs.
// Runs on install and before every build. After upgrading pdfjs-dist, bump
// VERSION in public/sw.js so installed apps fetch the new files.
import { cp, mkdir, rm } from "node:fs/promises";

const from = "node_modules/pdfjs-dist";
const to = "public/pdfjs";

await rm(to, { recursive: true, force: true });
await mkdir(to, { recursive: true });
for (const file of ["pdf.min.mjs", "pdf.worker.min.mjs"]) {
  await cp(`${from}/legacy/build/${file}`, `${to}/${file}`);
}
for (const folder of ["wasm", "standard_fonts", "cmaps", "iccs"]) {
  await cp(`${from}/${folder}`, `${to}/${folder}`, { recursive: true });
}
