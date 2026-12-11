// Decides whether the text layer of a PDF page is usable or the page needs OCR.
// Dependency-free so it can be unit tested with plain Node.

const count = (text: string, pattern: RegExp) => text.match(pattern)?.length ?? 0;

export function needsOcr(text: string, medium: "tamil" | "english"): boolean {
  const compact = text.replace(/\s+/g, "");
  if (compact.length < 20) return true; // empty or a scanned image

  // Replacement, private-use and control characters mean a broken font mapping.
  const broken = count(compact, /[\uFFFD\uE000-\uF8FF\u0000-\u001F]/g);
  if (broken / compact.length > 0.03) return true;

  if (medium === "tamil") {
    const tamil = count(compact, /[\u0B80-\u0BFF]/g);
    const latin = count(compact, /[A-Za-z]/g);
    // Legacy (non-Unicode) Tamil fonts extract as Latin gibberish.
    if (tamil / Math.max(tamil + latin, 1) < 0.5) return true;
    // Some Unicode PDFs store vowel signs in visual order, so words start with one.
    const words = text.split(/\s+/).filter(Boolean);
    const misordered = words.filter((word) => /^[\u0BBE-\u0BCD\u0BD7]/.test(word)).length;
    return misordered / words.length > 0.03;
  }

  // English medium: accented Latin soup, or "words" that mostly lack vowels.
  if (count(compact, /[\u0080-\u00FF]/g) / compact.length > 0.2) return true;
  const words = text.match(/[A-Za-z]{3,}/g) ?? [];
  const vowelless = words.filter((word) => !/[aeiouy]/i.test(word)).length;
  return words.length > 10 && vowelless / words.length > 0.4;
}
