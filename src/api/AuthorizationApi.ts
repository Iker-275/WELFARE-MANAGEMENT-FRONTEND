import api from "./api";

// ======================================================
// RESPONSE TYPES
// ======================================================

export interface CurrentUserPermissions {
    userId: string;

    roleId: string;

    permissions: string[];
}

interface AuthorizationResponse {
    success: boolean;

    message: string;

    data: CurrentUserPermissions;
}

// ======================================================
// AUTHORIZATION API
// ======================================================

export const authorizationService = {

    async getMyPermissions(
        signal?: AbortSignal,
    ): Promise<CurrentUserPermissions> {
        const response =
            await api.get<AuthorizationResponse>(
                "/auth/me/permissions",

                {
                    signal,
                },
            );

        if (!response.data.success) {
            throw new Error(
                response.data.message ||
                "Unable to retrieve user permissions.",
            );
        }

        const data =
            response.data.data;

        if (
            !data ||
            typeof data.userId !== "string" ||
            typeof data.roleId !== "string" ||
            !Array.isArray(data.permissions) ||
            data.permissions.some(
                (permission) =>
                    typeof permission !== "string",
            )
        ) {
            throw new Error(
                "Invalid authorization response.",
            );
        }

        return data;
    },
};

export default authorizationService;