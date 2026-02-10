import AppShell from "@/components/AppShell";
import Card from "@/components/Card";
import { prisma } from "@/lib/db";
import { StatusBadge } from "@/components/Badge";

export default async function ActionsPage() {
  const actions = await prisma.actionItem.findMany({
    include: { plant: true, updates: true },
    orderBy: [{ critical: "desc" }, { dueDate: "asc" }]
  });

  return (
    <AppShell>
      <h1 className="text-2xl font-bold text-nexans-ink">Actions</h1>
      <p className="mt-1 text-sm text-nexans-muted">Global action follow-up across all plants.</p>

      <div className="mt-6">
        <Card title="Action list" subtitle="Sorted: critical first, then closest due date">
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead className="text-left text-xs font-semibold text-nexans-muted">
                <tr className="border-b border-nexans-line">
                  <th className="py-2 pr-4">Plant</th>
                  <th className="py-2 pr-4">Action</th>
                  <th className="py-2 pr-4">Owner</th>
                  <th className="py-2 pr-4">Dept</th>
                  <th className="py-2 pr-4">Due</th>
                  <th className="py-2 pr-4">Impact</th>
                  <th className="py-2 pr-4">Status</th>
                  <th className="py-2 pr-4">Critical</th>
                </tr>
              </thead>
              <tbody>
                {actions.length === 0 ? (
                  <tr><td colSpan={8} className="py-4 text-nexans-muted">No actions found.</td></tr>
                ) : actions.map(a => (
                  <tr key={a.id} className="border-b border-nexans-line">
                    <td className="py-3 pr-4 font-semibold text-nexans-slate">
                      <a className="hover:underline" href={`/plant/${a.plant.code}`}>{a.plant.code}</a>
                    </td>
                    <td className="py-3 pr-4">{a.title}</td>
                    <td className="py-3 pr-4">{a.owner}</td>
                    <td className="py-3 pr-4">{a.department}</td>
                    <td className="py-3 pr-4">{new Date(a.dueDate).toLocaleDateString("en-GB")}</td>
                    <td className="py-3 pr-4">{a.kpiImpact}</td>
                    <td className="py-3 pr-4"><StatusBadge status={a.status as any} /></td>
                    <td className="py-3 pr-4">{a.critical ? <span className="rounded-full bg-red-100 px-2 py-1 text-xs font-semibold text-red-700">YES</span> : "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </AppShell>
  );
}
