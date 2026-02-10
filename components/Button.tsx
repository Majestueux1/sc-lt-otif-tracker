import clsx from "clsx";

export default function Button({
  children,
  onClick,
  variant = "primary",
  type = "button",
  disabled,
  className
}: {
  children: React.ReactNode;
  onClick?: () => void;
  variant?: "primary" | "secondary" | "ghost";
  type?: "button" | "submit";
  disabled?: boolean;
  className?: string;
}) {
  const base =
    "inline-flex items-center justify-center rounded-xl px-4 py-2 text-sm font-semibold transition focus:outline-none focus:ring-2 focus:ring-nexans-red/30 disabled:opacity-60 disabled:cursor-not-allowed";
  const style =
    variant === "primary"
      ? "bg-nexans-red text-white hover:bg-nexans-redDark shadow-crisp"
      : variant === "secondary"
      ? "bg-nexans-ink text-white hover:bg-nexans-slate shadow-crisp"
      : "bg-transparent text-nexans-slate hover:bg-nexans-bg";

  return (
    <button type={type} disabled={disabled} onClick={onClick} className={clsx(base, style, className)}>
      {children}
    </button>
  );
}
