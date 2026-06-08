import { notFound } from "next/navigation";
import { createAdminClient } from "@/lib/supabase/server";
import StatusBadge from "@/components/StatusBadge";
import type { CheckStatus } from "@/types";

export const dynamic = "force-dynamic";

function duration(start: string, end: string | null): string {
  const ms = (end ? new Date(end).getTime() : Date.now()) - new Date(start).getTime();
  const mins = Math.round(ms / 60000);
  if (mins < 60) return `${mins}m`;
  return `${Math.floor(mins / 60)}h ${mins % 60}m`;
}

function fmt(dateStr: string): string {
  return new Date(dateStr).toLocaleString("en-IE", {
    day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit",
  });
}

const dotColor: Record<CheckStatus, string> = {
  up: "bg-emerald-500",
  down: "bg-red-500",
  degraded: "bg-amber-500",
};

export default async function ClientDetailPage({ params }: { params: { id: string } }) {
  const db = createAdminClient();

  const { data: client } = await db
    .from("clients")
    .select("*")
    .eq("id", params.id)
    .single();

  if (!client) notFound();

  const { data: incidents } = await db
    .from("incidents")
    .select("*")
    .eq("client_id", client.id)
    .order("started_at", { ascending: false })
    .limit(20);

  const { data: checks } = await db
    .from("checks")
    .select("status, checked_at")
    .eq("client_id", client.id)
    .order("checked_at", { ascending: false })
    .limit(60);

  const latestStatus = checks?.[0]?.status as CheckStatus ?? "up";

  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      {/* Header */}
      <div className="mb-8">
        <a href="/" className="text-[#666] text-xs hover:text-white transition-colors">← Dashboard</a>
        <div className="flex items-center gap-3 mt-3">
          <h1 className="text-xl font-bold">{client.name}</h1>
          <StatusBadge status={latestStatus} />
        </div>
        <a href={client.url} target="_blank" rel="noopener noreferrer"
          className="text-[#666] text-xs hover:text-white transition-colors mt-1 block">
          {client.url} ↗
        </a>
      </div>

      {/* Check history sparkline */}
      {checks && checks.length > 0 && (
        <div className="mb-10">
          <p className="text-xs text-[#666] uppercase tracking-wider mb-3">Last {checks.length} checks</p>
          <div className="flex gap-0.5 flex-wrap">
            {[...checks].reverse().map((c, i) => (
              <div
                key={i}
                title={`${c.status} — ${fmt(c.checked_at)}`}
                className={`w-3 h-6 rounded-sm ${dotColor[c.status as CheckStatus]}`}
              />
            ))}
          </div>
        </div>
      )}

      {/* Incident log */}
      <div>
        <p className="text-xs text-[#666] uppercase tracking-wider mb-4">Incident History</p>
        {!incidents?.length ? (
          <p className="text-[#444] text-sm">No incidents recorded.</p>
        ) : (
          <div className="flex flex-col gap-3">
            {incidents.map((incident) => (
              <div key={incident.id} className="bg-[#1E1E1E] border border-[#2A2A2A] p-4">
                <div className="flex items-center justify-between gap-4 mb-2">
                  <span className="text-sm font-medium">
                    {fmt(incident.started_at)}
                  </span>
                  <div className="flex items-center gap-3 text-xs text-[#666]">
                    {incident.redeployed && (
                      <span className="text-blue-400">Redeployed</span>
                    )}
                    <span>
                      {incident.resolved_at
                        ? `Resolved after ${duration(incident.started_at, incident.resolved_at)}`
                        : <span className="text-red-400">Ongoing</span>}
                    </span>
                  </div>
                </div>
                {incident.diagnosis && (
                  <p className="text-[#888] text-xs leading-relaxed">{incident.diagnosis}</p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
