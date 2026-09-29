export type Staff = {
  id: string;
  email: string | null;
  first_name: string;
  last_name: string;
  job_title: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string | null;
  deleted_at: string | null;
};

export type StaffWithRoles = Staff & { roles: string[] };

export type updateStaffDTO = Partial<{
  first_name: string;
  last_name: string;
  email: string;
  job_title: string;
}>;

export type StaffFilters = {
  is_active?: boolean;
};

export interface StaffRepository {
  getStaff: (staffId: string) => Promise<Staff | null>;
  getStaffs: (filters?: StaffFilters) => Promise<Staff[]>;
  getStaffRoles: (staffId: string) => Promise<string[]>;
  editStaff: (staffId: string, details: updateStaffDTO) => Promise<Staff>;
  deactivateStaff: (staffId: string) => Promise<Staff>;
  activateStaff: (staffId: string) => Promise<Staff>;
  deleteStaff: (staffId: string) => Promise<void>;
}

export interface StaffService {
  getStaff: (staffId: string) => Promise<StaffWithRoles>;
  getStaffs: (filters?: StaffFilters) => Promise<StaffWithRoles[]>;
  editStaff: (
    staffId: string,
    details: updateStaffDTO,
    actingUserId: string,
  ) => Promise<StaffWithRoles>;
  deactivateStaff: (
    staffId: string,
    actingUserId: string,
  ) => Promise<StaffWithRoles>;
  activateStaff: (
    staffId: string,
    actingUserId: string,
  ) => Promise<StaffWithRoles>;
  deleteStaff: (staffId: string, actingUserId: string) => Promise<void>;
}
