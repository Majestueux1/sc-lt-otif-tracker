import clsx from "clsx";

export default function Card({
  title,
  subtitle,
  right,
  children,
  className
}: {
  title?: string;
  subtitle?: string;
  right?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={clsx("rounded-2xl border border-nexans-line bg-white p-5 shadow-crisp", className)}>
      {(title || subtitle || right) && (
        <div className="mb-4 flex items-start justify-between gap-3">
          <div>
            {title && <div className="text-sm font-semibold text-nexans-ink">{title}</div>}
            {subtitle && <div className="text-xs text-nexans-muted mt-1">{subtitle}</div>}
          </div>
          {right}
        </div>
      )}
      {children}
    </div>
  );
}
