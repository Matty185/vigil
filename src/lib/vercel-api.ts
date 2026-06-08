const VERCEL_API = "https://api.vercel.com";

export async function fetchDeploymentLogs(
  projectId: string,
  token: string
): Promise<string> {
  // Get latest deployment
  const deploymentsRes = await fetch(
    `${VERCEL_API}/v6/deployments?projectId=${projectId}&limit=1&state=READY`,
    { headers: { Authorization: `Bearer ${token}` } }
  );

  if (!deploymentsRes.ok) return "Could not fetch deployments.";

  const { deployments } = await deploymentsRes.json();
  if (!deployments?.length) return "No deployments found.";

  const deploymentId = deployments[0].uid;

  // Fetch build logs
  const logsRes = await fetch(
    `${VERCEL_API}/v2/deployments/${deploymentId}/events?limit=50`,
    { headers: { Authorization: `Bearer ${token}` } }
  );

  if (!logsRes.ok) return "Could not fetch logs.";

  const events = await logsRes.json();
  const lines = events
    .filter((e: { type: string; payload?: { text?: string } }) => e.type === "stdout" || e.type === "stderr")
    .map((e: { payload?: { text?: string } }) => e.payload?.text ?? "")
    .filter(Boolean)
    .slice(-50)
    .join("\n");

  return lines || "No log output found.";
}

export async function triggerRedeploy(
  projectId: string,
  token: string
): Promise<boolean> {
  // Get latest deployment to redeploy from
  const deploymentsRes = await fetch(
    `${VERCEL_API}/v6/deployments?projectId=${projectId}&limit=1&state=READY`,
    { headers: { Authorization: `Bearer ${token}` } }
  );

  if (!deploymentsRes.ok) return false;

  const { deployments } = await deploymentsRes.json();
  if (!deployments?.length) return false;

  const deploymentId = deployments[0].uid;

  const redeployRes = await fetch(`${VERCEL_API}/v13/deployments`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ deploymentId, target: "production" }),
  });

  return redeployRes.ok;
}
