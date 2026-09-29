export type MaintenanceStatus = "active" | "completed";

export type Maintenance = {
  id: string;
  client_id: string;
  project_id: string | null;
  title: string;
  period_start: string;
  period_end: string;
  status: MaintenanceStatus;
  description: string | null;
  created_at: string;
  updated_at: string | null;
  deleted_at: string | null;
};

export type createMaintenanceDTO = Pick<
  Maintenance,
  "client_id" | "title" | "period_start" | "period_end"
> &
  Partial<Pick<Maintenance, "project_id" | "status" | "description">>;
export type updateMaintenanceDTO = Partial<createMaintenanceDTO>;

export type MaintenanceFilters = {
  client_id?: string;
  project_id?: string;
  status?: MaintenanceStatus;
};

export interface MaintenanceRepository {
  createMaintenance: (details: createMaintenanceDTO) => Promise<Maintenance>;
  editMaintenance: (
    maintenanceId: string,
    details: updateMaintenanceDTO,
  ) => Promise<Maintenance>;
  getMaintenance: (maintenanceId: string) => Promise<Maintenance | null>;
  getMaintenances: (filters?: MaintenanceFilters) => Promise<Maintenance[]>;
  deleteMaintenance: (maintenanceId: string) => Promise<void>;
}

export interface MaintenanceService {
  createMaintenance: (
    details: createMaintenanceDTO,
    actingUserId: string,
  ) => Promise<Maintenance>;
  editMaintenance: (
    maintenanceId: string,
    details: updateMaintenanceDTO,
    actingUserId: string,
  ) => Promise<Maintenance>;
  getMaintenance: (maintenanceId: string) => Promise<Maintenance>;
  getMaintenances: (filters?: MaintenanceFilters) => Promise<Maintenance[]>;
  deleteMaintenance: (
    maintenanceId: string,
    actingUserId: string,
  ) => Promise<void>;
}
