import { projectRepo } from "../../Data Objects/Dto";
import { estimateUsageCost, fetchRailwayUsage } from "../../Utilities/Railway";
import { emitProjectCompute } from "../../Utilities/Socket";
import { Info, Warning } from "../../Utilities/Logger";

const SYNC_INTERVAL_MS = 10_000;
const SYNC_INTERVAL_SECONDS = SYNC_INTERVAL_MS / 1000;

export async function runRailwaySync(): Promise<void> {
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
        SYNC_INTERVAL_SECONDS,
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
    runRailwaySync().catch((error) =>
      Warning(`Railway sync sweep failed: ${(error as Error).message}`),
    );
  }, SYNC_INTERVAL_MS);

  Info("Railway compute sync scheduled");
}
