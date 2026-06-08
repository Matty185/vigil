export type CheckStatus = "up" | "down" | "degraded";

export interface Client {
  id: string;
  name: string;
  url: string;
  vercel_project_id: string | null;
  vercel_token: string | null;
  github_repo: string | null;
  active: boolean;
  created_at: string;
}

export interface Check {
  id: string;
  client_id: string;
  checked_at: string;
  status: CheckStatus;
  response_time_ms: number | null;
  http_status: number | null;
  error_message: string | null;
}

export interface Incident {
  id: string;
  client_id: string;
  started_at: string;
  resolved_at: string | null;
  diagnosis: string | null;
  action_taken: string | null;
  redeployed: boolean;
}

export interface ClientWithStatus extends Client {
  latest_check: Check | null;
  uptime_7d: number | null;
  recent_incidents: Incident[];
}
