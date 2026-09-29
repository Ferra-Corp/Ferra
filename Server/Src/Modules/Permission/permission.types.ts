export type Permission = {
  id: string;
  name: string;
  description: string;
  created_at: string;
};

export type createPermissionDTO = Pick<Permission, "name" | "description">;
export type updatePermissionDTO = Partial<createPermissionDTO>;

export interface PermissionRepository {
  createPermission: (details: createPermissionDTO) => Promise<Permission>;
  editPermission: (
    permissionId: string,
    details: updatePermissionDTO,
  ) => Promise<Permission>;
  getPermission: (permissionId: string) => Promise<Permission | null>;
  getPermissions: () => Promise<Permission[]>;
  deletePermission: (permissionId: string) => Promise<void>;
}

export interface PermissionService {
  createPermission: (
    details: createPermissionDTO,
    actingUserId: string,
  ) => Promise<Permission>;
  editPermission: (
    permissionId: string,
    details: updatePermissionDTO,
    actingUserId: string,
  ) => Promise<Permission>;
  getPermission: (permissionId: string) => Promise<Permission>;
  getPermissions: () => Promise<Permission[]>;
  deletePermission: (
    permissionId: string,
    actingUserId: string,
  ) => Promise<void>;
}
