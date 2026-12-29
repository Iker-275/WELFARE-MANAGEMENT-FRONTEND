import api from "./api";

import type { Permission } from "../types/RoleType";

export interface OrganizationPositionPermission {
    id: string;
    positionId: string;
    permissionId: string;
    createdAt: string;
    permission: Permission;
}

export interface PositionPermissionSyncResult {
    positionId: string;
    addedCount: number;
    removedCount: number;
    totalPermissions: number;
    permissions: OrganizationPositionPermission[];
}

interface ApiResult<T> {
    success: boolean;
    message: string;
    data: T;
}

export const organizationPositionPermissionService = {

    async getPermissions(
        positionId: string,
        signal?: AbortSignal,
    ): Promise<OrganizationPositionPermission[]> {

        const { data } = await api.get<
            ApiResult<OrganizationPositionPermission[]>
        >(
            `/organization-positions/${positionId}/permissions`,
            { signal },
        );

        if (
            !data.success ||
            !Array.isArray(data.data)
        ) {
            throw new Error(
                data.message ||
                "Unable to retrieve position permissions.",
            );
        }

        return data.data;
    },

    async syncPermissions(
        positionId: string,
        permissionIds: string[],
    ): Promise<PositionPermissionSyncResult> {

        const { data } = await api.put<
            ApiResult<PositionPermissionSyncResult>
        >(
            `/organization-positions/${positionId}/permissions`,
            {
                permissionIds: [
                    ...new Set(permissionIds),
                ],
            },
        );

        if (
            !data.success ||
            !data.data ||
            data.data.positionId !== positionId ||
            !Array.isArray(data.data.permissions)
        ) {
            throw new Error(
                data.message ||
                "Unable to synchronize position permissions.",
            );
        }

        return data.data;
    },
};

export default organizationPositionPermissionService;