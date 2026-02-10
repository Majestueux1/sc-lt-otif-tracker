import AppShell from "@/components/AppShell";
import { prisma } from "@/lib/db";

export default async function PlantsPage() {
  const plants = await prisma.plant.findMany({ orderBy: { code: "asc" } });

  return (
    <AppShell>
      <h1 className="text-2xl font-bold text-nexans-ink">Plants</h1>
      <p className="mt-1 text-sm text-nexans-muted">Select a plant to view KPI curves and monthly meeting module.</p>

      <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
        {plants.map(p => (
          <a key={p.id} href={`/plant/${p.code}`} className="rounded-2xl border border-nexans-line bg-white p-5 shadow-crisp transition hover:shadow-soft">
            <div className="flex items-center justify-between">
              <div className="text-lg font-bold text-nexans-ink">{p.code}</div>
              <div className="text-xs text-nexans-muted">{p.type}</div>
            </div>
            <div className="mt-2 text-sm text-nexans-slate">{p.name}</div>
            <div className="mt-4 text-xs text-nexans-muted">Open plant profile →</div>
          </a>
        ))}
      </div>
    </AppShell>
  );
}
