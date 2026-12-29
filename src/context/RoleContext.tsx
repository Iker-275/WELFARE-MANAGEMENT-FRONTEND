import {
    createContext,
    type ReactNode,
    useCallback,
    useState,
} from "react";

import type {
    Role,
    RolePermission,
    CreateRolePayload,
    UpdateRolePayload,
} from "../types/RoleType";

import type {
    FeedbackType,
} from "../components/customComponents/AlertMessage";

import roleService from "../api/RoleApi";

import { getApiError } from "../utils/apiError";

import {
    useOperationMessage,
} from "../hooks/useOperationMessage";

interface RoleContextType {
    roles: Role[];

    permissions: RolePermission[];

    loading: boolean;

    message: string;

    messageType: FeedbackType;

    setMessage: (
        message: string,
        type?: FeedbackType,
    ) => void;

    fetchRoles: () => Promise<boolean>;

    fetchRole: (
        id: string,
    ) => Promise<Role | null>;

    fetchRolePermissions: (
        roleId: string,
    ) => Promise<boolean>;

    createRole: (
        payload: CreateRolePayload,
    ) => Promise<boolean>;

    updateRole: (
        id: string,
        payload: UpdateRolePayload,
    ) => Promise<boolean>;

    deleteRole: (
        id: string,
    ) => Promise<boolean>;

    syncPermissions: (
        roleId: string,
        permissionIds: string[],
    ) => Promise<boolean>;

    addPermissions: (
        roleId: string,
        permissionIds: string[],
    ) => Promise<boolean>;

    removePermissions: (
        roleId: string,
        permissionIds: string[],
    ) => Promise<boolean>;

    clearMessage: () => void;
}

interface OperationResponse {
    success: boolean;
    message: string;
}

export const RoleContext =
    createContext<RoleContextType | null>(null);

interface RoleProviderProps {
    children: ReactNode;
}

export const RoleProvider = ({
    children,
}: RoleProviderProps) => {
    const [roles, setRoles] =
        useState<Role[]>([]);

    const [permissions, setPermissions] =
        useState<RolePermission[]>([]);

    const [loading, setLoading] =
        useState(false);

    const {
        message,
        messageType,
        setMessage,
        setErrorMessage,
        setResponseMessage,
        clearMessage,
    } = useOperationMessage("");

    // ==================================================
    // INTERNAL DATA LOADERS
    // ==================================================

    const loadRoles = useCallback(
        async (): Promise<void> => {
            const response =
                await roleService.getRoles();

            if (!response.success) {
                throw new Error(
                    response.message ||
                    "Unable to retrieve roles.",
                );
            }

            setRoles(response.data);
        },
        [],
    );

    const loadRolePermissions = useCallback(
        async (
            roleId: string,
        ): Promise<void> => {
            const response =
                await roleService.getRolePermissions(
                    roleId,
                );

            if (!response.success) {
                throw new Error(
                    response.message ||
                    "Unable to retrieve role permissions.",
                );
            }

            setPermissions(response.data);
        },
        [],
    );

    // ==================================================
    // FETCH ROLES
    // ==================================================

    const fetchRoles = useCallback(
        async (): Promise<boolean> => {
            setLoading(true);
            clearMessage();

            try {
                await loadRoles();

                return true;
            } catch (error) {
                setErrorMessage(
                    getApiError(error).message,
                );

                return false;
            } finally {
                setLoading(false);
            }
        },
        [
            loadRoles,
            clearMessage,
            setErrorMessage,
        ],
    );

    // ==================================================
    // FETCH SINGLE ROLE
    // ==================================================

    const fetchRole = useCallback(
        async (
            id: string,
        ): Promise<Role | null> => {
            setLoading(true);
            clearMessage();

            try {
                const response =
                    await roleService.getRole(id);

                if (!response.success) {
                    setResponseMessage(response);

                    return null;
                }

                return response.data;
            } catch (error) {
                setErrorMessage(
                    getApiError(error).message,
                );

                return null;
            } finally {
                setLoading(false);
            }
        },
        [
            clearMessage,
            setResponseMessage,
            setErrorMessage,
        ],
    );

    // ==================================================
    // FETCH ROLE PERMISSIONS
    // ==================================================

    const fetchRolePermissions = useCallback(
        async (
            roleId: string,
        ): Promise<boolean> => {
            setLoading(true);
            clearMessage();

            try {
                await loadRolePermissions(roleId);

                return true;
            } catch (error) {
                setErrorMessage(
                    getApiError(error).message,
                );

                return false;
            } finally {
                setLoading(false);
            }
        },
        [
            loadRolePermissions,
            clearMessage,
            setErrorMessage,
        ],
    );

    // ==================================================
    // SHARED MUTATION HANDLER
    // ==================================================

    const executeAction = useCallback(
        async (
            action: () => Promise<OperationResponse>,
            afterSuccess?: () => Promise<void> | void,
        ): Promise<boolean> => {
            setLoading(true);
            clearMessage();

            try {
                const response = await action();

                setResponseMessage(
                    response,
                    response.success
                        ? "Operation completed successfully."
                        : "Operation failed.",
                );

                if (!response.success) {
                    return false;
                }

                if (afterSuccess) {
                    try {
                        await afterSuccess();
                    } catch {
                        // The mutation succeeded, but the
                        // refreshed collection is unavailable.
                        setMessage(
                            `${response.message || "Operation completed successfully."} ` +
                            "Unable to refresh the list. Please reload the page.",
                            "warning",
                        );
                    }
                }

                return true;
            } catch (error) {
                setErrorMessage(
                    getApiError(error).message,
                );

                return false;
            } finally {
                setLoading(false);
            }
        },
        [
            clearMessage,
            setResponseMessage,
            setErrorMessage,
            setMessage,
        ],
    );

    // ==================================================
    // ROLE MUTATIONS
    // ==================================================

    const createRole = useCallback(
        (payload: CreateRolePayload) =>
            executeAction(
                () => roleService.create(payload),
                loadRoles,
            ),
        [executeAction, loadRoles],
    );

    const updateRole = useCallback(
        (
            id: string,
            payload: UpdateRolePayload,
        ) =>
            executeAction(
                () => roleService.update(id, payload),
                loadRoles,
            ),
        [executeAction, loadRoles],
    );

    const deleteRole = useCallback(
        (id: string) =>
            executeAction(
                () => roleService.delete(id),
                () => {
                    setRoles((currentRoles) =>
                        currentRoles.filter(
                            (role) => role.id !== id,
                        ),
                    );
                },
            ),
        [executeAction],
    );

    // ==================================================
    // ROLE PERMISSION MUTATIONS
    // ==================================================

    const syncPermissions = useCallback(
        (
            roleId: string,
            permissionIds: string[],
        ) =>
            executeAction(
                () =>
                    roleService.syncPermissions(
                        roleId,
                        { permissionIds },
                    ),
                () => loadRolePermissions(roleId),
            ),
        [
            executeAction,
            loadRolePermissions,
        ],
    );

    const addPermissions = useCallback(
        (
            roleId: string,
            permissionIds: string[],
        ) =>
            executeAction(
                () =>
                    roleService.addPermissions(
                        roleId,
                        { permissionIds },
                    ),
                () => loadRolePermissions(roleId),
            ),
        [
            executeAction,
            loadRolePermissions,
        ],
    );

    const removePermissions = useCallback(
        (
            roleId: string,
            permissionIds: string[],
        ) =>
            executeAction(
                () =>
                    roleService.removePermissions(
                        roleId,
                        { permissionIds },
                    ),
                () => loadRolePermissions(roleId),
            ),
        [
            executeAction,
            loadRolePermissions,
        ],
    );

    return (
        <RoleContext.Provider
            value={{
                roles,
                permissions,
                loading,

                message,
                messageType,
                setMessage,
                clearMessage,

                fetchRoles,
                fetchRole,
                fetchRolePermissions,

                createRole,
                updateRole,
                deleteRole,

                syncPermissions,
                addPermissions,
                removePermissions,
            }}
        >
            {children}
        </RoleContext.Provider>
    );
};