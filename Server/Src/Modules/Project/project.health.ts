import { Database } from "../../Config/Database";
import { ProjectHealth, ProjectStatus } from "./project.types";

type ProjectHealthInputs = {
  status: ProjectStatus;
  budget: number | null;
  compute_cost_to_date: number | null;
};

export function evaluateProjectHealth(
  project: ProjectHealthInputs,
  taskCounts: { total: number; done: number; overdue: number },
): ProjectHealth {
  if (project.status == "completed") return "green";

  const completionRatio =
      taskCounts.total > 0 ? taskCounts.done / taskCounts.total : 1,
    budgetBurnRatio =
      project.budget != null && project.budget > 0
        ? (project.compute_cost_to_date ?? 0) / project.budget
        : null;

  if (taskCounts.overdue >= 3 || (budgetBurnRatio != null && budgetBurnRatio >= 1))
    return "red";

  if (
    taskCounts.overdue >= 1 ||
    (budgetBurnRatio != null && budgetBurnRatio >= 0.8) ||
    completionRatio < 0.5
  )
    return "amber";

  return "green";
}

export type ProjectHealthPayload = {
  project_id: string;
  status: ProjectStatus;
  health: ProjectHealth;
};

export async function buildProjectHealthPayload(
  db: Database,
  projectId: string,
): Promise<ProjectHealthPayload | null> {
  const projectQuery = await db.query(
    "SELECT status FROM project WHERE id=$1 AND deleted_at IS NULL",
    [projectId],
  );

  if (!projectQuery.rowCount) return null;

  const health = await computeProjectHealth(db, projectId);

  if (!health) return null;

  return {
    project_id: projectId,
    status: projectQuery.rows[0].status,
    health,
  };
}

export async function computeProjectHealth(
  db: Database,
  projectId: string,
): Promise<ProjectHealth | null> {
  const projectQuery = await db.query(
    "SELECT status, budget, compute_cost_to_date FROM project WHERE id=$1 AND deleted_at IS NULL",
    [projectId],
  );

  if (!projectQuery.rowCount) return null;

  const projectRow = projectQuery.rows[0],
    taskQuery = await db.query(
      `SELECT
        COUNT(*)::int AS total,
        COUNT(*) FILTER (WHERE status = 'done')::int AS done,
        COUNT(*) FILTER (WHERE due_date < CURRENT_DATE AND status != 'done')::int AS overdue
      FROM task WHERE project_id=$1`,
      [projectId],
    ),
    taskRow = taskQuery.rows[0];

  return evaluateProjectHealth(
    {
      status: projectRow.status,
      budget: projectRow.budget != null ? Number(projectRow.budget) : null,
      compute_cost_to_date:
        projectRow.compute_cost_to_date != null
          ? Number(projectRow.compute_cost_to_date)
          : null,
    },
    {
      total: taskRow.total,
      done: taskRow.done,
      overdue: taskRow.overdue,
    },
  );
}
