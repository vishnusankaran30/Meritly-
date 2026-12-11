// Splits one page of text into search chunks. Chunks never cross a page, so every
// quote can be cited with an exact page number.

const MAX_WORDS = 500;
const TARGET_WORDS = 400;

const wordCount = (text: string) => text.split(/\s+/).filter(Boolean).length;

/** Pages up to 500 words stay whole; longer ones split at sentence ends into ~300–500 words. */
export function chunkPage(pageText: string): string[] {
  // OCR scatters invisible joiners (U+200C/D) that would break search and quote matching.
  const text = pageText.replace(/[\u200C\u200D]/g, "").replace(/[ \t]+/g, " ").replace(/\n{3,}/g, "\n\n").trim();
  if (!text) return [];
  const total = wordCount(text);
  if (total <= MAX_WORDS) return [text];

  const parts = Math.ceil(total / TARGET_WORDS);
  const target = total / parts;
  // Keep the whitespace with each sentence so joined text matches the original.
  const sentences = text.split(/(?<=[.!?।]\s)|(?<=\n)/);
  const chunks: string[] = [];
  let current = "";
  let words = 0;

  const flush = () => {
    if (current.trim()) chunks.push(current.trim());
    current = "";
    words = 0;
  };

  for (const sentence of sentences) {
    // A very long run without punctuation is cut by words.
    const pieces =
      wordCount(sentence) > MAX_WORDS
        ? (sentence.match(new RegExp(`(?:\\S+\\s*){1,${TARGET_WORDS}}`, "g")) ?? [sentence])
        : [sentence];
    for (const piece of pieces) {
      const size = wordCount(piece);
      if (words + size > MAX_WORDS) flush();
      current += piece;
      words += size;
      if (words >= target && chunks.length < parts - 1) flush();
    }
  }
  flush();
  return chunks;
}
