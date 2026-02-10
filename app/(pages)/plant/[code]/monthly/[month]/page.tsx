import AppShell from "@/components/AppShell";
import Card from "@/components/Card";
import { prisma } from "@/lib/db";
import { monthLabel, lastNMonths } from "@/lib/month";
import { StatusBadge } from "@/components/Badge";
import Button from "@/components/Button";
import { LT_CATEGORIES, KPI_IMPACTS } from "@/lib/types";

function statusRowTone(status: string) {
  if (status === "DONE") return "bg-green-50";
  if (status === "IN_PROGRESS") return "bg-blue-50";
  if (status === "DELAYED") return "bg-red-50";
  return "bg-white";
}

export default async function MonthlyModule({ params }: { params: { code: string; month: string } }) {
  const plant = await prisma.plant.findUnique({ where: { code: params.code } });
  if (!plant) return <AppShell>Plant not found</AppShell>;

  const month = params.month;
  const months = lastNMonths(12, month);
  const prevMonth = months.length >= 2 ? months[months.length - 2] : null;

  const kpi = await prisma.monthlyKpi.findUnique({
    where: { plantId_month: { plantId: plant.id, month } }
  });

  const causes = await prisma.ltCause.findMany({
    where: { plantId: plant.id, month },
    orderBy: { createdAt: "desc" }
  });

  const actions = await prisma.actionItem.findMany({
    where: { plantId: plant.id },
    include: { updates: true },
    orderBy: [{ critical: "desc" }, { dueDate: "asc" }]
  });

  const createdThisMonth = actions.filter(a => a.monthCreated === month);

  const openPrevActions = prevMonth
    ? actions.filter(a => a.monthCreated === prevMonth || a.updates.some(u => u.month === prevMonth))
    : [];

  const actionStatusForMonth = (a: any, m: string) => {
    const u = a.updates?.find((x: any) => x.month === m);
    return u?.status ?? a.status ?? "NOT_STARTED";
  };
  const actionCommentForMonth = (a: any, m: string) => {
    const u = a.updates?.find((x: any) => x.month === m);
    return u?.comment ?? a.comment ?? "";
  };

  return (
    <AppShell>
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-nexans-ink">
            {plant.code} Monthly Review — {monthLabel(month)}
          </h1>
          <p className="mt-1 text-sm text-nexans-muted">
            Investigate LT/OTIF performance, capture root causes, assign actions, then follow up next month.
          </p>
        </div>
        <a href={`/plant/${plant.code}`}>
          <Button variant="ghost">Back to plant</Button>
        </a>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
        <Card title="1) Current status (data entry)" subtitle="Save monthly OTIF & LT; targets included.">
          <form action="/api/kpis" method="post" className="space-y-3">
            <input type="hidden" name="plantCode" value={plant.code} />
            <input type="hidden" name="month" value={month} />

            <div className="grid grid-cols-2 gap-3">
              <label className="text-sm">
                <div className="text-xs font-semibold text-nexans-slate mb-1">OTIF (%)</div>
                <input name="otif" defaultValue={kpi?.otif ?? ""} placeholder="e.g. 96.8"
                  className="w-full rounded-xl border border-nexans-line px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-nexans-red/20" />
              </label>

              <label className="text-sm">
                <div className="text-xs font-semibold text-nexans-slate mb-1">Lead Time (days)</div>
                <input name="leadTimeDays" defaultValue={kpi?.leadTimeDays ?? ""} placeholder="e.g. 16.2"
                  className="w-full rounded-xl border border-nexans-line px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-nexans-red/20" />
              </label>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <label className="text-sm">
                <div className="text-xs font-semibold text-nexans-slate mb-1">OTIF target</div>
                <input name="otifTarget" defaultValue={kpi?.otifTarget ?? 98}
                  className="w-full rounded-xl border border-nexans-line px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-nexans-red/20" />
              </label>

              <label className="text-sm">
                <div className="text-xs font-semibold text-nexans-slate mb-1">LT target (days)</div>
                <input name="ltTargetDays" defaultValue={kpi?.ltTargetDays ?? 14}
                  className="w-full rounded-xl border border-nexans-line px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-nexans-red/20" />
              </label>
            </div>

            <div className="flex items-center justify-between pt-2">
              <div className="text-xs text-nexans-muted">Tip: keep targets consistent across months.</div>
              <Button type="submit">Save KPI</Button>
            </div>
          </form>
        </Card>

        <Card title="2) Root cause analysis" subtitle="Capture issues behind weak LT/OTIF (severity + impact).">
          <form action="/api/causes" method="post" className="space-y-3">
            <input type="hidden" name="plantCode" value={plant.code} />
            <input type="hidden" name="month" value={month} />

            <div className="grid grid-cols-2 gap-3">
              <label className="text-sm">
                <div className="text-xs font-semibold text-nexans-slate mb-1">Category</div>
                <select name="category"
                  className="w-full rounded-xl border border-nexans-line px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-nexans-red/20">
                  {LT_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </label>

              <label className="text-sm">
                <div className="text-xs font-semibold text-nexans-slate mb-1">Severity (1–5)</div>
                <input name="severity" defaultValue={3}
                  className="w-full rounded-xl border border-nexans-line px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-nexans-red/20" />
              </label>
            </div>

            <label className="text-sm">
              <div className="text-xs font-semibold text-nexans-slate mb-1">Impact</div>
              <select name="impact"
                className="w-full rounded-xl border border-nexans-line px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-nexans-red/20">
                <option value="LT">LT</option>
                <option value="OTIF">OTIF</option>
                <option value="LT+OTIF">LT + OTIF</option>
              </select>
            </label>

            <label className="text-sm">
              <div className="text-xs font-semibold text-nexans-slate mb-1">Notes</div>
              <textarea name="notes" rows={3} placeholder="Describe what happened, symptoms, scope, evidence…"
                className="w-full rounded-xl border border-nexans-line px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-nexans-red/20" />
            </label>

            <div className="flex items-center justify-between pt-2">
              <div className="text-xs text-nexans-muted">Focus on facts + measurable impact.</div>
              <Button type="submit">Add cause</Button>
            </div>
          </form>

          <div className="mt-4 space-y-2">
            {causes.length === 0 ? (
              <div className="text-sm text-nexans-muted">No causes captured yet.</div>
            ) : causes.slice(0,5).map(c => (
              <div key={c.id} className="rounded-xl border border-nexans-line p-3">
                <div className="flex items-center justify-between">
                  <div className="text-sm font-semibold text-nexans-slate">{c.category}</div>
                  <div className="text-xs text-nexans-muted">Severity {c.severity} • {c.impact}</div>
                </div>
                <div className="mt-2 text-sm text-nexans-muted">{c.notes}</div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <div className="mt-6">
        <Card title="3) Action plan" subtitle="Create and track actions with owners, due dates, criticality and KPI impact.">
          <form action="/api/actions" method="post" className="grid grid-cols-1 gap-3 md:grid-cols-6">
            <input type="hidden" name="plantCode" value={plant.code} />
            <input type="hidden" name="monthCreated" value={month} />

            <input name="title" placeholder="Action (clear and measurable)" className="md:col-span-2 rounded-xl border border-nexans-line px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-nexans-red/20" />
            <input name="department" placeholder="Department" className="rounded-xl border border-nexans-line px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-nexans-red/20" />
            <input name="owner" placeholder="Owner" className="rounded-xl border border-nexans-line px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-nexans-red/20" />
            <input name="dueDate" type="date" className="rounded-xl border border-nexans-line px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-nexans-red/20" />

            <select name="kpiImpact" className="rounded-xl border border-nexans-line px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-nexans-red/20">
              {KPI_IMPACTS.map(k => <option key={k} value={k}>{k}</option>)}
            </select>

            <label className="flex items-center gap-2 text-sm text-nexans-slate">
              <input type="checkbox" name="critical" className="h-4 w-4 accent-nexans-red" />
              Critical
            </label>

            <textarea name="comment" rows={2} placeholder="Comment / expected impact" className="md:col-span-5 rounded-xl border border-nexans-line px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-nexans-red/20" />

            <div className="md:col-span-1 flex justify-end">
              <Button type="submit">Add action</Button>
            </div>
          </form>

          <div className="mt-5 overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead className="text-left text-xs font-semibold text-nexans-muted">
                <tr className="border-b border-nexans-line">
                  <th className="py-2 pr-4">Action</th>
                  <th className="py-2 pr-4">Dept</th>
                  <th className="py-2 pr-4">Owner</th>
                  <th className="py-2 pr-4">Due</th>
                  <th className="py-2 pr-4">Impact</th>
                  <th className="py-2 pr-4">Status</th>
                  <th className="py-2 pr-4">Critical</th>
                  <th className="py-2 pr-4">Comment</th>
                </tr>
              </thead>
              <tbody>
                {createdThisMonth.length === 0 ? (
                  <tr><td className="py-4 text-nexans-muted" colSpan={8}>No actions created for this month yet.</td></tr>
                ) : createdThisMonth.map(a => {
                  const st = actionStatusForMonth(a, month);
                  return (
                    <tr key={a.id} className={`border-b border-nexans-line ${statusRowTone(st)}`}>
                      <td className="py-3 pr-4 font-semibold text-nexans-slate">{a.title}</td>
                      <td className="py-3 pr-4">{a.department}</td>
                      <td className="py-3 pr-4">{a.owner}</td>
                      <td className="py-3 pr-4">{new Date(a.dueDate).toLocaleDateString("en-GB")}</td>
                      <td className="py-3 pr-4">{a.kpiImpact}</td>
                      <td className="py-3 pr-4"><StatusBadge status={st} /></td>
                      <td className="py-3 pr-4">{a.critical ? <span className="rounded-full bg-red-100 px-2 py-1 text-xs font-semibold text-red-700">YES</span> : "—"}</td>
                      <td className="py-3 pr-4 text-nexans-muted">{actionCommentForMonth(a, month)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      </div>

      <div className="mt-6">
        <Card
          title="4) Follow-up (next meeting readiness)"
          subtitle={prevMonth ? `Update statuses for actions from previous month (${prevMonth})` : "No previous month context"}
        >
          {!prevMonth ? (
            <div className="text-sm text-nexans-muted">Select a month with history to activate follow-up.</div>
          ) : (
            <div className="space-y-3">
              {openPrevActions.length === 0 ? (
                <div className="text-sm text-nexans-muted">No actions to follow up from previous month.</div>
              ) : openPrevActions.slice(0,8).map(a => (
                <form key={a.id} action={`/api/actions/${a.id}`} method="post"
                  className="grid grid-cols-1 gap-3 rounded-2xl border border-nexans-line p-4 md:grid-cols-6">
                  <input type="hidden" name="month" value={month} />
                  <div className="md:col-span-2">
                    <div className="text-sm font-semibold text-nexans-slate">{a.title}</div>
                    <div className="mt-1 text-xs text-nexans-muted">
                      Created: {a.monthCreated} • Due: {new Date(a.dueDate).toLocaleDateString("en-GB")}
                    </div>
                  </div>

                  <select name="status" defaultValue={actionStatusForMonth(a, month)}
                    className="rounded-xl border border-nexans-line px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-nexans-red/20">
                    <option value="NOT_STARTED">Not started</option>
                    <option value="IN_PROGRESS">In progress</option>
                    <option value="DONE">Done</option>
                    <option value="DELAYED">Delayed</option>
                  </select>

                  <input name="comment" defaultValue={actionCommentForMonth(a, month)} placeholder="Update / result / blocking point"
                    className="md:col-span-3 rounded-xl border border-nexans-line px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-nexans-red/20" />

                  <div className="md:col-span-1 flex justify-end">
                    <Button type="submit" variant="secondary">Update</Button>
                  </div>
                </form>
              ))}
            </div>
          )}
        </Card>
      </div>
    </AppShell>
  );
}
