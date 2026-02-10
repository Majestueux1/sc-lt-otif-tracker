export function perfColorFromPct(pct: number) {
  if (pct >= 96) return "good";
  if (pct >= 90) return "warn";
  return "bad";
}

export function ltStatus(leadTimeDays: number, targetDays: number) {
  if (leadTimeDays <= targetDays) return "good";
  if (leadTimeDays <= targetDays * 1.15) return "warn";
  return "bad";
}
