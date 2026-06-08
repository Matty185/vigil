import type { CheckStatus } from "@/types";

const styles: Record<CheckStatus, string> = {
  up: "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30",
  down: "bg-red-500/15 text-red-400 border border-red-500/30",
  degraded: "bg-amber-500/15 text-amber-400 border border-amber-500/30",
};

const labels: Record<CheckStatus, string> = {
  up: "Operational",
  down: "Down",
  degraded: "Degraded",
};

export default function StatusBadge({ status }: { status: CheckStatus }) {
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${styles[status]}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${
        status === "up" ? "bg-emerald-400" :
        status === "down" ? "bg-red-400" : "bg-amber-400"
      }`} />
      {labels[status]}
    </span>
  );
}
