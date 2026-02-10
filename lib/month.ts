export function monthLabel(ym: string): string {
  const [y, m] = ym.split("-").map(Number);
  const date = new Date(y, m - 1, 1);
  return date.toLocaleDateString("en-GB", { month: "short", year: "numeric" });
}

export function lastNMonths(n: number, fromYm?: string): string[] {
  const base = fromYm
    ? new Date(Number(fromYm.slice(0, 4)), Number(fromYm.slice(5, 7)) - 1, 1)
    : new Date();
  const out: string[] = [];
  for (let i = 0; i < n; i++) {
    const d = new Date(base);
    d.setMonth(d.getMonth() - i);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    out.push(`${y}-${m}`);
  }
  return out.reverse();
}
