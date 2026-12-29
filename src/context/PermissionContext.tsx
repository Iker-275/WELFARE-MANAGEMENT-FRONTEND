import {
    createContext,
    type ReactNode,
    useCallback,
    useState,
} from "react";

import permissionService from "../api/PermissionApi";

import type {
    Permission,
    CreatePermissionPayload,
    UpdatePermissionPayload,
} from "../types/PermissionType";

import type {
    FeedbackType,
} from "../components/customComponents/AlertMessage";

import {
    useOperationMessage,
} from "../hooks/useOperationMessage";

import { getApiError } from "../utils/apiError";

interface PermissionContextType {
    permissions: Permission[];

    loading: boolean;

    message: string;

    messageType: FeedbackType;

    setMessage: (
        message: string,
        type?: FeedbackType,
    ) => void;

    fetchPermissions: () => Promise<boolean>;

    fetchPermission: (
        permissionId: string,
    ) => Promise<Permission | null>;

    createPermission: (
        payload: CreatePermissionPayload,
    ) => Promise<boolean>;

    updatePermission: (
        permissionId: string,
        payload: UpdatePermissionPayload,
    ) => Promise<boolean>;

    deletePermission: (
        permissionId: string,
    ) => Promise<boolean>;

    clearMessage: () => void;
}

interface OperationResponse {
    success: boolean;
    message: string;
}

export const PermissionContext =
    createContext<PermissionContextType | null>(
        null,
    );

interface PermissionProviderProps {
    children: ReactNode;
}

export const PermissionProvider = ({
    children,
}: PermissionProviderProps) => {
    const [permissions, setPermissions] =
        useState<Permission[]>([]);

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
    // INTERNAL COLLECTION LOADER
    // ==================================================

    const loadPermissions = useCallback(
        async (): Promise<Permission[]> => {
            const response =
                await permissionService.getAll();

            if (!response.success) {
                throw new Error(
                    response.message ||
                    "Unable to retrieve permissions.",
                );
            }

            setPermissions(response.data);

            return response.data;
        },
        [],
    );

    // ==================================================
    // FETCH PERMISSIONS
    // ==================================================

    const fetchPermissions = useCallback(
        async (): Promise<boolean> => {
            setLoading(true);
            clearMessage();

            try {
                await loadPermissions();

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
            loadPermissions,
            clearMessage,
            setErrorMessage,
        ],
    );

    // ==================================================
    // FETCH SINGLE PERMISSION
    // ==================================================

    const fetchPermission = useCallback(
        async (
            permissionId: string,
        ): Promise<Permission | null> => {
            setLoading(true);
            clearMessage();

            try {
                let currentPermissions =
                    permissions;

                if (currentPermissions.length === 0) {
                    currentPermissions =
                        await loadPermissions();
                }

                const permission =
                    currentPermissions.find(
                        (item) =>
                            item.id === permissionId,
                    );

                if (!permission) {
                    setErrorMessage(
                        "Permission not found.",
                    );

                    return null;
                }

                return permission;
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
            permissions,
            loadPermissions,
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
            afterSuccess?: () => Promise<unknown> | void,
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
                        setMessage(
                            `${response.message || "Operation completed successfully."} ` +
                            "Unable to refresh permissions. Please reload the page.",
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
    // CREATE PERMISSION
    // ==================================================

    const createPermission = useCallback(
        (payload: CreatePermissionPayload) =>
            executeAction(
                () =>
                    permissionService.create(
                        payload,
                    ),
                loadPermissions,
            ),
        [
            executeAction,
            loadPermissions,
        ],
    );

    // ==================================================
    // UPDATE PERMISSION
    // ==================================================

    const updatePermission = useCallback(
        (
            permissionId: string,
            payload: UpdatePermissionPayload,
        ) =>
            executeAction(
                () =>
                    permissionService.update(
                        permissionId,
                        payload,
                    ),
                loadPermissions,
            ),
        [
            executeAction,
            loadPermissions,
        ],
    );

    // ==================================================
    // DELETE PERMISSION
    // ==================================================

    const deletePermission = useCallback(
        (permissionId: string) =>
            executeAction(
                () =>
                    permissionService.delete(
                        permissionId,
                    ),
                () => {
                    setPermissions(
                        (currentPermissions) =>
                            currentPermissions.filter(
                                (permission) =>
                                    permission.id !==
                                    permissionId,
                            ),
                    );
                },
            ),
        [executeAction],
    );

    return (
        <PermissionContext.Provider
            value={{
                permissions,
                loading,

                message,
                messageType,
                setMessage,
                clearMessage,

                fetchPermissions,
                fetchPermission,

                createPermission,
                updatePermission,
                deletePermission,
            }}
        >
            {children}
        </PermissionContext.Provider>
    );
};