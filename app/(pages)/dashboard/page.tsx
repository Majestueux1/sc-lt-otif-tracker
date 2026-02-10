import AppShell from "@/components/AppShell";
import Card from "@/components/Card";
import Button from "@/components/Button";
import { prisma } from "@/lib/db";
import { lastNMonths } from "@/lib/month";
import { perfColorFromPct, ltStatus } from "@/lib/kpi";

function pillClass(kind: "good"|"warn"|"bad") {
  if (kind === "good") return "bg-green-50 text-green-700 border-green-200";
  if (kind === "warn") return "bg-yellow-50 text-yellow-700 border-yellow-200";
  return "bg-red-50 text-red-700 border-red-200";
}

export default async function DashboardPage() {
  const plants = await prisma.plant.findMany({ orderBy: { code: "asc" } });
  const months = lastNMonths(6);
  const latestMonth = months[months.length - 1];

  const latestKpis = await prisma.monthlyKpi.findMany({
    where: { month: latestMonth },
    include: { plant: true }
  });

  const globalOtif =
    latestKpis.length ? latestKpis.reduce((a, b) => a + b.otif, 0) / latestKpis.length : 0;

  const globalLt =
    latestKpis.length ? latestKpis.reduce((a, b) => a + b.leadTimeDays, 0) / latestKpis.length : 0;

  const targetOtif = 98;
  const targetLt = 14;

  const alerts = latestKpis
    .filter(k => k.otif < targetOtif || k.leadTimeDays > targetLt)
    .sort((a,b) => (a.otif - b.otif));

  return (
    <AppShell>
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-nexans-ink">Dashboard</h1>
          <p className="mt-1 text-sm text-nexans-muted">
            Global view for OTIF & Lead Time — latest month: <span className="font-semibold text-nexans-slate">{latestMonth}</span>
          </p>
        </div>
        <form action="/api/seed" method="post">
          <Button type="submit" variant="secondary">Initialize Plants (Seed)</Button>
        </form>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
        <Card title="Overall OTIF" subtitle={`Target: ${targetOtif}%`}>
          <div className="flex items-end justify-between">
            <div className="text-4xl font-extrabold text-nexans-ink">{globalOtif.toFixed(1)}%</div>
            <span className={`rounded-full border px-3 py-1 text-xs font-semibold ${pillClass(perfColorFromPct(globalOtif) as any)}`}>
              {globalOtif >= targetOtif ? "On target" : "Below target"}
            </span>
          </div>
        </Card>

        <Card title="Global Lead Time" subtitle={`Target: ${targetLt} days`}>
          <div className="flex items-end justify-between">
            <div className="text-4xl font-extrabold text-nexans-ink">{latestKpis.length ? globalLt.toFixed(1) : "—"}</div>
            <span className={`rounded-full border px-3 py-1 text-xs font-semibold ${pillClass(ltStatus(globalLt, targetLt) as any)}`}>
              {latestKpis.length && globalLt <= targetLt ? "On target" : "Above target"}
            </span>
          </div>
        </Card>

        <Card title="Quick Alerts" subtitle="Plants below target">
          {alerts.length === 0 ? (
            <div className="text-sm text-nexans-muted">No alerts. Great control.</div>
          ) : (
            <div className="space-y-2">
              {alerts.slice(0,4).map(a => (
                <div key={a.id} className="flex items-center justify-between rounded-xl border border-nexans-line px-3 py-2">
                  <div className="text-sm font-semibold text-nexans-slate">{a.plant.code}</div>
                  <div className="text-xs text-nexans-muted">
                    OTIF {a.otif.toFixed(1)}% • LT {a.leadTimeDays.toFixed(1)}d
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      <div className="mt-6">
        <Card title="Plant performance cards" subtitle="Color coding: green ≥96%, yellow 90–95%, red <90%">
          <div className="grid grid-cols-1 gap-3 md:grid-cols-5">
            {plants.map((p) => {
              const k = latestKpis.find(x => x.plant.code === p.code);
              const otif = k?.otif ?? 0;
              const tone = perfColorFromPct(otif);
              return (
                <a key={p.id} href={`/plant/${p.code}`} className="group rounded-2xl border border-nexans-line p-4 transition hover:shadow-soft">
                  <div className="flex items-center justify-between">
                    <div className="text-sm font-bold text-nexans-ink">{p.code}</div>
                    <span className={`rounded-full border px-2.5 py-1 text-xs font-semibold ${pillClass(tone as any)}`}>
                      {k ? `${otif.toFixed(1)}%` : "No data"}
                    </span>
                  </div>
                  <div className="mt-2 text-xs text-nexans-muted">{p.name}</div>
                  <div className="mt-4 text-xs text-nexans-muted group-hover:text-nexans-slate">Open →</div>
                </a>
              );
            })}
          </div>
        </Card>
      </div>
    </AppShell>
  );
}
