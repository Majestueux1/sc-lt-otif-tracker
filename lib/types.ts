export type Status = "NOT_STARTED" | "IN_PROGRESS" | "DONE" | "DELAYED";

export const STATUS_LABEL: Record<Status, string> = {
  NOT_STARTED: "Not started",
  IN_PROGRESS: "In progress",
  DONE: "Done",
  DELAYED: "Delayed"
};

export const KPI_IMPACTS = ["LT", "OTIF", "OEE", "COST", "SERVICE"] as const;
export const LT_CATEGORIES = ["Sales", "Production", "Supplier", "Transport", "Other"] as const;
