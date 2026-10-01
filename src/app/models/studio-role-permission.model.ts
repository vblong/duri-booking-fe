export interface StudioRole {
    id: string;
    studioId: string;
    name: string;
    slug: string;
    description: string;
    isDefault: boolean;
    isSystem: boolean;
    createdAt: Date;
    updatedAt: Date;
    StudioRolePermissions?: StudioRolePermission[];
}

export interface StudioRolePermission {
    id: string;
    studioRoleId: string;
    permissionKey: string;
    granted: boolean;
    createdAt: Date;
    updatedAt: Date;
}
