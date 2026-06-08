import Link from "next/link";
import { createAdminClient } from "@/lib/supabase/server";
import ClientCard from "@/components/ClientCard";
import type { ClientWithStatus } from "@/types";

export const dynamic = "force-dynamic";
export const metadata = { title: "Dashboard" };

export default async function DashboardPage() {
  const db = createAdminClient();

  const { data: clients } = await db
    .from("clients")
    .select("*")
    .eq("active", true)
    .order("name");

  const clientsWithStatus: ClientWithStatus[] = await Promise.all(
    (clients ?? []).map(async (client) => {
      const { data: checks } = await db
        .from("checks")
        .select("*")
        .eq("client_id", client.id)
        .order("checked_at", { ascending: false })
        .limit(1);

      const since = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();
      const { data: recentChecks } = await db
        .from("checks")
        .select("status")
        .eq("client_id", client.id)
        .gte("checked_at", since);

      const total = recentChecks?.length ?? 0;
      const up = recentChecks?.filter((c) => c.status === "up").length ?? 0;
      const uptime = total > 0 ? (up / total) * 100 : null;

      const { data: incidents } = await db
        .from("incidents")
        .select("*")
        .eq("client_id", client.id)
        .order("started_at", { ascending: false })
        .limit(3);

      return {
        ...client,
        latest_check: checks?.[0] ?? null,
        uptime_7d: uptime,
        recent_incidents: incidents ?? [],
      };
    })
  );

  const downCount = clientsWithStatus.filter(
    (c) => c.latest_check?.status === "down"
  ).length;

  return (
    <div className="max-w-5xl mx-auto px-4 py-10">
      <div className="flex items-center justify-between mb-10">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Vigil</h1>
          <p className="text-[#666] text-sm mt-0.5">
            {clientsWithStatus.length} clients monitored
            {downCount > 0 && (
              <span className="text-red-400 ml-2">· {downCount} down</span>
            )}
          </p>
        </div>
        <Link
          href="/clients/new"
          className="bg-white text-black text-xs font-semibold px-4 py-2 hover:bg-[#e0e0e0] transition-colors"
        >
          + Add Client
        </Link>
      </div>

      {clientsWithStatus.length === 0 ? (
        <div className="border border-dashed border-[#2A2A2A] rounded-sm p-16 text-center">
          <p className="text-[#666] text-sm mb-4">No clients yet.</p>
          <Link href="/clients/new" className="text-white text-sm underline underline-offset-4">
            Add your first client →
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {clientsWithStatus.map((client) => (
            <ClientCard key={client.id} client={client} />
          ))}
        </div>
      )}
    </div>
  );
}
