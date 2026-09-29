import { db } from "../../../../Config/Db";
import { MaintenanceRepo } from "./maintenance.repository";
import { MaintenanceServ } from "./maintenance.service";

export const maintenanceRepo = new MaintenanceRepo(db);
export const maintenanceService = new MaintenanceServ(maintenanceRepo);
