import {
  RAILWAY_API_TOKEN,
  RAILWAY_DG_REALTORS_TOKEN,
  RAILWAY_POS_TOKEN,
} from "../Config/Env";
import { Warning } from "./Logger";

const RAILWAY_API_URL = "https://backboard.railway.com/graphql/v2";

// Railway project tokens are scoped to their own project only — confirmed
// live: the general workspace token (RAILWAY_API_TOKEN) is not authorized
// for the `metrics` query, each project needs its own token generated from
// that project's own settings. This map is a deliberately simple stopgap for
// the current small, known set of linked projects — add an entry here (and
// a matching .env var + Env.ts export) whenever a new project gets a
// dedicated Railway token. Falls back to the workspace token for anything
// not listed, in case that ever gains the right scope.
const PROJECT_TOKENS: Record<string, string | undefined> = {
  "27bd7403-2313-4771-8426-3482922ac033": RAILWAY_POS_TOKEN, // FerraPOS
  "b1d2f969-4e35-4103-8f3c-36b25223d6bf": RAILWAY_DG_REALTORS_TOKEN, // D&G Realtors
};

function resolveToken(railwayProjectId: string): string | undefined {
  return PROJECT_TOKENS[railwayProjectId] ?? RAILWAY_API_TOKEN;
}

// Only the two measurements this app currently surfaces — confirmed against
// Railway's live schema (introspection), not assumed from docs. Railway's API
// has no direct dollar-cost field (estimatedUsage/workspaceUsageTotals both
// return raw resource quantities, not a computed bill) — deliberately not
// attempted here.
const METRICS_QUERY = `
  query FerraMetrics($projectId: String!, $startDate: DateTime!, $measurements: [MetricMeasurement!]!) {
    metrics(projectId: $projectId, startDate: $startDate, measurements: $measurements) {
      measurement
      values { ts value }
    }
  }
`;

export type RailwayUsage = {
  cpu_usage: number | null;
  memory_usage_gb: number | null;
};

// Railway's own published per-second pricing (railway.com/pricing, confirmed
// live). Nothing in the public API itself exposes a cost/billing field —
// `estimatedUsage`/`usage` return raw MetricMeasurement quantities whose
// aggregation semantics don't scale linearly with the query's date range in
// a way that's safely reverse-engineerable, so cost is computed here instead
// from the same per-tick usage readings already used for display.
const CPU_PRICE_PER_VCPU_SECOND = 0.00000772;
const MEMORY_PRICE_PER_GB_SECOND = 0.00000386;

export function estimateUsageCost(
  cpuUsage: number | null,
  memoryUsageGb: number | null,
  seconds: number,
): number {
  return (
    (cpuUsage ?? 0) * CPU_PRICE_PER_VCPU_SECOND * seconds +
    (memoryUsageGb ?? 0) * MEMORY_PRICE_PER_GB_SECOND * seconds
  );
}

export type ComputeHistoryPoint = {
  ts: number;
  cpu_usage: number | null;
  memory_usage_gb: number | null;
};

type MetricsResult = {
  measurement: string;
  values: { ts: number; value: number }[];
}[];

const RAILWAY_API_TIMEOUT_MS = 8_000;

async function railwayGraphQL<T>(
  token: string | undefined,
  query: string,
  variables: Record<string, unknown>,
): Promise<T | null> {
  if (!token) {
    Warning("No Railway API token available for this project");
    return null;
  }

  try {
    const response = await fetch(RAILWAY_API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Project-Access-Token": token,
      },
      body: JSON.stringify({ query, variables }),
      // Without a timeout a hung request (and its sweep) lives forever.
      signal: AbortSignal.timeout(RAILWAY_API_TIMEOUT_MS),
    });

    const body = await response.json().catch(() => null);

    if (!response.ok || !body || body.errors) {
      Warning(`Railway API error: ${JSON.stringify(body?.errors ?? response.status)}`);
      return null;
    }

    return body.data as T;
  } catch (error) {
    Warning(`Railway API request failed: ${(error as Error).message}`);
    return null;
  }
}

function latestValue(
  results: MetricsResult | undefined,
  measurement: string,
): number | null {
  const match = results?.find((r) => r.measurement == measurement);

  if (!match || match.values.length == 0) return null;

  return match.values[match.values.length - 1].value;
}

async function fetchMetrics(
  railwayProjectId: string,
  startDate: string,
): Promise<MetricsResult | undefined> {
  const token = resolveToken(railwayProjectId);

  const result = await railwayGraphQL<{ metrics: MetricsResult }>(
    token,
    METRICS_QUERY,
    {
      projectId: railwayProjectId,
      startDate,
      measurements: ["CPU_USAGE", "MEMORY_USAGE_GB"],
    },
  );

  return result?.metrics;
}

// Never throws — a bad Railway response degrades to null fields rather than
// failing the whole sync sweep for every other project.
export async function fetchRailwayUsage(
  railwayProjectId: string,
): Promise<RailwayUsage> {
  const fiveMinutesAgo = new Date(Date.now() - 5 * 60_000).toISOString(),
    metrics = await fetchMetrics(railwayProjectId, fiveMinutesAgo);

  return {
    cpu_usage: latestValue(metrics, "CPU_USAGE"),
    memory_usage_gb: latestValue(metrics, "MEMORY_USAGE_GB"),
  };
}

// CPU_USAGE and MEMORY_USAGE_GB are fetched together but aren't guaranteed to
// land on identical timestamp buckets, so they're merged by ts rather than
// assumed aligned — a gap in one series shows as a null point, not a skew.
function seriesToPoints(metrics: MetricsResult | undefined): ComputeHistoryPoint[] {
  const byTs = new Map<number, ComputeHistoryPoint>();

  for (let { measurement, values } of metrics ?? []) {
    if (measurement != "CPU_USAGE" && measurement != "MEMORY_USAGE_GB") continue;

    for (let { ts, value } of values) {
      const point = byTs.get(ts) ?? { ts, cpu_usage: null, memory_usage_gb: null };

      if (measurement == "CPU_USAGE") point.cpu_usage = value;
      else point.memory_usage_gb = value;

      byTs.set(ts, point);
    }
  }

  return Array.from(byTs.values()).sort((a, b) => a.ts - b.ts);
}

// Never throws, same as fetchRailwayUsage — a bad response just yields an
// empty history rather than breaking the project detail page.
export async function fetchRailwayUsageHistory(
  railwayProjectId: string,
  windowMinutes: number = 60,
): Promise<ComputeHistoryPoint[]> {
  const windowStart = new Date(Date.now() - windowMinutes * 60_000).toISOString(),
    metrics = await fetchMetrics(railwayProjectId, windowStart);

  return seriesToPoints(metrics);
}
