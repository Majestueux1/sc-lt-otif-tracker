import clsx from "clsx";
import type { Status } from "@/lib/types";
import { STATUS_LABEL } from "@/lib/types";

export function statusBadge(status: Status) {
  switch (status) {
    case "DONE": return "bg-green-50 text-green-700 border-green-200";
    case "IN_PROGRESS": return "bg-blue-50 text-blue-700 border-blue-200";
    case "DELAYED": return "bg-red-50 text-red-700 border-red-200";
    default: return "bg-gray-50 text-gray-700 border-gray-200";
  }
}

export default function Badge({ text, className }: { text: string; className?: string }) {
  return (
    <span className={clsx("inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-semibold", className)}>
      {text}
    </span>
  );
}

export function StatusBadge({ status }: { status: Status }) {
  return <Badge text={STATUS_LABEL[status]} className={statusBadge(status)} />;
}
