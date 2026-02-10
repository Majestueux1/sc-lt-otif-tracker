import AppShell from "@/components/AppShell";
import Card from "@/components/Card";
import Button from "@/components/Button";
import PlantCharts from "@/components/PlantCharts";
import { prisma } from "@/lib/db";
import { lastNMonths, monthLabel } from "@/lib/month";

export default async function PlantPage({ params }: { params: { code: string } }) {
  const plant = await prisma.plant.findUnique({ where: { code: params.code } });
  if (!plant) return <AppShell>Plant not found</AppShell>;

  const months = lastNMonths(6);
  const kpis = await prisma.monthlyKpi.findMany({
    where: { plantId: plant.id, month: { in: months } },
    orderBy: { month: "asc" }
  });

  const latestMonth = months[months.length - 1];
  const latest = kpis.find(k => k.month === latestMonth);

  const otifData = months.map(m => {
    const k = kpis.find(x => x.month === m);
    return { month: monthLabel(m), value: k?.otif ?? null, target: k?.otifTarget ?? 98 };
  });

  const ltData = months.map(m => {
    const k = kpis.find(x => x.month === m);
    return { month: monthLabel(m), value: k?.leadTimeDays ?? null, target: k?.ltTargetDays ?? 14 };
  });

  return (
    <AppShell>
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-nexans-ink">{plant.code} — {plant.name}</h1>
          <p className="mt-1 text-sm text-nexans-muted">Plant profile: trends, targets, and monthly review.</p>
        </div>
        <a href={`/plant/${plant.code}/monthly/${latestMonth}`}>
          <Button>Open monthly module</Button>
        </a>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
        <Card title="Current month OTIF" subtitle={`Month: ${latestMonth}`}>
          <div className="text-4xl font-extrabold text-nexans-ink">{latest ? `${latest.otif.toFixed(1)}%` : "—"}</div>
          <div className="mt-2 text-xs text-nexans-muted">Target: {latest?.otifTarget ?? 98}%</div>
        </Card>

        <Card title="Current month Lead Time" subtitle="days">
          <div className="text-4xl font-extrabold text-nexans-ink">{latest ? `${latest.leadTimeDays.toFixed(1)}d` : "—"}</div>
          <div className="mt-2 text-xs text-nexans-muted">Target: {latest?.ltTargetDays ?? 14} days</div>
        </Card>

        <Card title="Interconnection (placeholder)" subtitle="Future: product flow map">
          <div className="text-sm text-nexans-muted">
            Next version: raw-material dependencies between plants (EREM → OFFIDA, etc.).
          </div>
          <div className="mt-3 rounded-xl border border-nexans-line bg-nexans-bg p-3 text-xs text-nexans-muted">
            Map module ready to plug-in.
          </div>
        </Card>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
        <Card title="OTIF trend (last 6 months)" subtitle="with target line">
          <PlantCharts data={otifData} yDomain={[80, 100]} />
        </Card>

        <Card title="Lead Time trend (last 6 months)" subtitle="lower is better; target line">
          <PlantCharts data={ltData} />
        </Card>
      </div>
    </AppShell>
  );
}
