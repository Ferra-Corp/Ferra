import { projectRepo } from "../../Data Objects/Dto";
import { estimateUsageCost, fetchRailwayUsage } from "../../Utilities/Railway";
import { emitProjectCompute } from "../../Utilities/Socket";
import { Info, Warning } from "../../Utilities/Logger";

const SYNC_INTERVAL_MS = 30_000;
// fetchRailwayUsage only looks back 5 minutes, so never bill a single reading
// for longer than that (e.g. after the server was asleep or the API was down).
const MAX_ACCRUAL_SECONDS = 5 * 60;

let sweepInFlight = false,
  lastSweepAt: number | null = null;

export async function runRailwaySync(): Promise<void> {
  // Billed by real elapsed time rather than the nominal interval, so a skipped
  // or delayed tick doesn't under-count the accrued cost.
  const now = Date.now(),
    elapsedSeconds = Math.min(
      lastSweepAt == null ? SYNC_INTERVAL_MS / 1000 : (now - lastSweepAt) / 1000,
      MAX_ACCRUAL_SECONDS,
    );

  lastSweepAt = now;

  const linkedProjects = await projectRepo.getProjectsWithRailwayId();

  if (linkedProjects.length <= 0) return;

  for (let project of linkedProjects) {
    try {
      const usage = await fetchRailwayUsage(project.railway_project_id!);

      // Treats this tick's reading as representative of the interval since
      // the last one — a running total accrued from when tracking started,
      // not the project's full historical cost.
      const costIncrement = estimateUsageCost(
        usage.cpu_usage,
        usage.memory_usage_gb,
        elapsedSeconds,
      );

      if (costIncrement > 0)
        await projectRepo.incrementComputeCost(project.id, costIncrement);

      emitProjectCompute({
        project_id: project.id,
        cpu_usage: usage.cpu_usage,
        memory_usage_gb: usage.memory_usage_gb,
        sampled_at: new Date().toISOString(),
      });
    } catch (error) {
      Warning(
        `Railway sync failed for project ${project.id}: ${(error as Error).message}`,
      );
    }
  }
}

export function startRailwaySync(): void {
  setInterval(() => {
    // A slow Railway API must not let sweeps stack up on top of each other.
    if (sweepInFlight) return;

    sweepInFlight = true;

    runRailwaySync()
      .catch((error) =>
        Warning(`Railway sync sweep failed: ${(error as Error).message}`),
      )
      .finally(() => {
        sweepInFlight = false;
      });
  }, SYNC_INTERVAL_MS);

  Info("Railway compute sync scheduled");
}
