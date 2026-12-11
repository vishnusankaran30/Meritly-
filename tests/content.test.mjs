import assert from "node:assert/strict";
import { test } from "node:test";
import { chunkPage } from "../src/lib/content/chunk.ts";
import { needsOcr } from "../src/lib/content/text-quality.ts";

const words = (text) => text.split(/\s+/).filter(Boolean);

test("good Unicode text does not need OCR", () => {
  assert.equal(needsOcr("தஞ்சை பெரிய கோவிலைக் கட்டியவர் முதலாம் இராசராச சோழன் ஆவார்.", "tamil"), false);
  assert.equal(needsOcr("The Brihadisvara temple was built by Rajaraja Chola I.", "english"), false);
});

test("empty, legacy-font and misordered text needs OCR", () => {
  assert.equal(needsOcr("", "english"), true);
  // Bamini-style bytes: Tamil that extracts as Latin gibberish.
  assert.equal(needsOcr("jQ;ir ngupa Nfhtpiyf; fl;batu; ahu; vd;W njupAkh", "tamil"), true);
  // Vowel signs stored before their consonants.
  assert.equal(needsOcr("தஞ்சை ெபரிய ேகாவிைலக் கட்டியவர் ேசாழன்", "tamil"), true);
  assert.equal(needsOcr("\uF0A7\uF0B2\uF0C1 \uFFFD\uFFFD\uFFFD \uF0A7\uF0B2\uF0C1\uF0A7\uF0B2\uF0C1 \uFFFD\uFFFD", "english"), true);
});

test("invisible joiners from OCR are removed", () => {
  assert.deepEqual(chunkPage("சோழன்\u200C ஆவார்\u200D"), ["சோழன் ஆவார்"]);
});

test("a short page stays one chunk", () => {
  assert.deepEqual(chunkPage("One page.\nTwo lines."), ["One page.\nTwo lines."]);
  assert.deepEqual(chunkPage("  "), []);
});

for (const [label, text] of [
  ["sentences", Array.from({ length: 130 }, (_, i) => `Sentence ${i} has exactly eight words in it here.`).join(" ")],
  ["no punctuation", Array.from({ length: 1700 }, (_, i) => `w${i}`).join(" ")],
]) {
  test(`long page (${label}) splits within limits and keeps every word`, () => {
    const chunks = chunkPage(text);
    assert.ok(chunks.length > 1);
    for (const chunk of chunks) assert.ok(words(chunk).length <= 500, `${words(chunk).length}`);
    for (const chunk of chunks.slice(0, -1)) assert.ok(words(chunk).length >= 300, `${words(chunk).length}`);
    assert.deepEqual(words(chunks.join(" ")), words(text));
  });
}
