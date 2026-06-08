import Link from "next/link";
import StatusBadge from "./StatusBadge";
import type { ClientWithStatus } from "@/types";

function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

export default function ClientCard({ client }: { client: ClientWithStatus }) {
  const status = client.latest_check?.status ?? "up";
  const openIncident = client.recent_incidents.find((i) => !i.resolved_at);

  return (
    <Link
      href={`/clients/${client.id}`}
      className="block bg-[#1E1E1E] border border-[#2A2A2A] hover:border-[#444] transition-colors p-5 rounded-sm"
    >
      <div className="flex items-start justify-between gap-3 mb-4">
        <div className="min-w-0">
          <p className="text-white font-semibold text-sm truncate">{client.name}</p>
          <p className="text-[#666] text-xs truncate mt-0.5">{client.url}</p>
        </div>
        <StatusBadge status={status} />
      </div>

      <div className="flex items-center justify-between text-xs text-[#666]">
        <span>
          {client.uptime_7d !== null
            ? `${client.uptime_7d.toFixed(1)}% uptime (7d)`
            : "No data yet"}
        </span>
        {openIncident ? (
          <span className="text-red-400">
            Down since {timeAgo(openIncident.started_at)}
          </span>
        ) : client.recent_incidents[0]?.resolved_at ? (
          <span>Last incident {timeAgo(client.recent_incidents[0].resolved_at)}</span>
        ) : (
          <span className="text-emerald-400/60">No incidents</span>
        )}
      </div>
    </Link>
  );
}
