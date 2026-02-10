"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import clsx from "clsx";

const NAV = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/plants", label: "Plants" },
  { href: "/actions", label: "Actions" }
];

export default function AppShell({ children }: { children: React.ReactNode }) {
  const path = usePathname();

  return (
    <div className="min-h-screen bg-nexans-bg">
      <header className="sticky top-0 z-50 border-b border-nexans-line bg-white/80 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-xl bg-nexans-red shadow-crisp" />
            <div className="leading-tight">
              <div className="text-sm font-semibold text-nexans-ink">Supply Chain Tracker</div>
              <div className="text-xs text-nexans-muted">LT & OTIF • Nexans theme</div>
            </div>
          </div>

          <nav className="flex items-center gap-2">
            {NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={clsx(
                  "rounded-xl px-3 py-2 text-sm font-medium transition",
                  path.startsWith(item.href)
                    ? "bg-nexans-ink text-white shadow-crisp"
                    : "text-nexans-slate hover:bg-nexans-bg"
                )}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="hidden md:block text-xs text-nexans-muted">
            “Monthly review that drives action.”
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8">
        <div className="gradient-ring rounded-2xl p-[1px] shadow-soft">
          <div className="rounded-2xl bg-white p-6 md:p-8">{children}</div>
        </div>
      </main>
    </div>
  );
}
