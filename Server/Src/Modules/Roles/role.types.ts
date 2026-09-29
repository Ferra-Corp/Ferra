export type Role = {
  id: string;
  name: string;
  group_name: string;
  description: string;
  created_at: string;
  updated_at: string | null;
};

export type RoleWithPermissions = Role & { permissions: string[] };

export type createRoleDTO = Pick<Role, "name" | "group_name" | "description">;
export type updateRoleDTO = Partial<createRoleDTO>;

export type RoleUser = {
  id: string;
  email: string | null;
  first_name: string;
  last_name: string;
};

export interface RoleRepository {
  createRole: (details: createRoleDTO) => Promise<Role>;
  editRole: (roleId: string, details: updateRoleDTO) => Promise<Role>;
  getRole: (roleId: string) => Promise<Role | null>;
  getRoles: () => Promise<Role[]>;
  deleteRole: (roleId: string) => Promise<void>;
  getRolePermissions: (roleId: string) => Promise<string[]>;
  roleInUse: (roleId: string) => Promise<boolean>;
  permissionExists: (permissionId: string) => Promise<boolean>;
  findRolePermission: (
    roleId: string,
    permissionId: string,
  ) => Promise<boolean>;
  attachPermission: (roleId: string, permissionId: string) => Promise<void>;
  detachPermission: (roleId: string, permissionId: string) => Promise<void>;
  userExists: (userId: string) => Promise<boolean>;
  findUserRole: (userId: string, roleId: string) => Promise<boolean>;
  assignUserRole: (userId: string, roleId: string) => Promise<void>;
  removeUserRole: (userId: string, roleId: string) => Promise<void>;
  getUsersForRole: (roleId: string) => Promise<RoleUser[]>;
}

export interface RoleService {
  createRole: (
    details: createRoleDTO,
    actingUserId: string,
  ) => Promise<RoleWithPermissions>;
  editRole: (
    roleId: string,
    details: updateRoleDTO,
    actingUserId: string,
  ) => Promise<RoleWithPermissions>;
  getRole: (roleId: string) => Promise<RoleWithPermissions>;
  getRoles: () => Promise<RoleWithPermissions[]>;
  deleteRole: (roleId: string, actingUserId: string) => Promise<void>;
  attachPermission: (
    roleId: string,
    permissionId: string,
    actingUserId: string,
  ) => Promise<RoleWithPermissions>;
  detachPermission: (
    roleId: string,
    permissionId: string,
    actingUserId: string,
  ) => Promise<RoleWithPermissions>;
  getUsersForRole: (roleId: string) => Promise<RoleUser[]>;
  assignUserRole: (
    userId: string,
    roleId: string,
    actingUserId: string,
  ) => Promise<void>;
  removeUserRole: (
    userId: string,
    roleId: string,
    actingUserId: string,
  ) => Promise<void>;
}
