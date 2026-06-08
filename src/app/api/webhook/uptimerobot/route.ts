import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/server";
import { diagnoseFault } from "@/lib/claude";
import { fetchDeploymentLogs, triggerRedeploy } from "@/lib/vercel-api";
import { notifyDown, notifyUp } from "@/lib/notify";

export async function POST(req: NextRequest) {
  // Verify webhook secret
  const secret = req.headers.get("x-webhook-secret");
  if (secret !== process.env.WEBHOOK_SECRET) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();

  // UptimeRobot payload fields
  const monitorUrl: string = body.monitorURL ?? body.monitor_url ?? "";
  const alertType: string = body.alertType ?? body.alert_type ?? ""; // "1" = down, "2" = up
  const isDown = alertType === "1" || alertType === "down";
  const isUp = alertType === "2" || alertType === "up";

  if (!monitorUrl || (!isDown && !isUp)) {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  const db = createAdminClient();

  // Find client by URL (strip trailing slash for resilience)
  const normalised = monitorUrl.replace(/\/$/, "");
  const { data: client } = await db
    .from("clients")
    .select("*")
    .or(`url.eq.${normalised},url.eq.${normalised}/`)
    .single();

  if (!client) {
    return NextResponse.json({ error: "Client not found" }, { status: 404 });
  }

  if (isDown) {
    // Fetch logs and diagnose
    let logs = "No Vercel logs available.";
    let redeployed = false;

    if (client.vercel_project_id && client.vercel_token) {
      logs = await fetchDeploymentLogs(client.vercel_project_id, client.vercel_token);
      redeployed = await triggerRedeploy(client.vercel_project_id, client.vercel_token);
    }

    const diagnosis = await diagnoseFault(client.name, client.url, logs);

    // Log incident
    await db.from("incidents").insert({
      client_id: client.id,
      diagnosis,
      action_taken: redeployed ? "Vercel redeploy triggered" : null,
      redeployed,
    });

    // Log check
    await db.from("checks").insert({
      client_id: client.id,
      status: "down",
      error_message: body.alertDetails ?? null,
    });

    await notifyDown(client.name, client.url, diagnosis, redeployed);
  }

  if (isUp) {
    // Resolve open incident
    const { data: openIncident } = await db
      .from("incidents")
      .select("id, started_at")
      .eq("client_id", client.id)
      .is("resolved_at", null)
      .order("started_at", { ascending: false })
      .limit(1)
      .single();

    if (openIncident) {
      const durationMs =
        Date.now() - new Date(openIncident.started_at).getTime();
      const durationMinutes = Math.round(durationMs / 60000);

      await db
        .from("incidents")
        .update({ resolved_at: new Date().toISOString() })
        .eq("id", openIncident.id);

      await notifyUp(client.name, client.url, durationMinutes);
    }

    await db.from("checks").insert({
      client_id: client.id,
      status: "up",
    });
  }

  return NextResponse.json({ ok: true });
}
