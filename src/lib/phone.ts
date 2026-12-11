/** Normalises input to E.164, assuming India for 10-digit numbers. Null if invalid. */
export function toE164(input: string): string | null {
  const compact = input.replace(/[\s\-()]/g, "");
  if (/^[6-9]\d{9}$/.test(compact)) return `+91${compact}`;
  if (/^91[6-9]\d{9}$/.test(compact)) return `+${compact}`;
  if (/^\+[1-9]\d{7,14}$/.test(compact)) return compact;
  return null;
}
