export function extractMoneyC(text: string, ...labels: string[]): number | null {
  const joined = labels.map(l => l.replace(/[-/\\^$*+?.()|[\]{}]/g, '\\$&')).join('|');
  const re = new RegExp(`(?:${joined})\s*[:\-]?\s*\$?([\d,]+(?:\.\d{2})?)`, 'i');
  const m = re.exec(text);
  if (!m) return null;
  const n = Number(m[1].replace(/,/g, ''));
  return Number.isFinite(n) ? Math.round(n * 100) : null;
}
export function extractDateISO(text: string): string | null {
  const m = /(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{2,4})/.exec(text);
  if (!m) return null;
  const [_, mm, dd, yy] = m;
  const yyyy = yy.length === 2 ? `20${yy}` : yy;
  const m2 = mm.padStart(2, '0');
  const d2 = dd.padStart(2, '0');
  return `${yyyy}-${m2}-${d2}`;
}
export function confidenceFromHits(...hits: Array<number | null>): number {
  const present = hits.filter(h => h && h > 0).length;
  return Math.round((present / hits.length) * 100);
}
