import {
    createContext,
    useCallback,
    useEffect,
    useMemo,
    useState,
    type ReactNode,
} from "react";

import {
    useAuth,
} from "../hooks/useAuth";

import authorizationService
    from "../api/AuthorizationApi";

import type { ModulePermission } from "../config/modulePermissions";

import {
    getApiError,
} from "../utils/apiError";

// ======================================================
// CONFIGURATION
// ======================================================

const PERMISSION_REFRESH_INTERVAL =
    60_000;

const EMPTY_PERMISSIONS: ReadonlySet<string> =
    new Set<string>();

// ======================================================
// TYPES
// ======================================================

interface AuthorizationState {
    identity: string;

    permissions: ReadonlySet<string>;

    loading: boolean;

    error: string;
}

export interface AuthorizationContextValue {
    permissions: ReadonlySet<string>;

    loading: boolean;

    error: string;

    ready: boolean;

    hasPermission: (
        permission: string,
    ) => boolean;

    hasAnyPermission: (
        permissions: readonly string[],
    ) => boolean;

    hasAllPermissions: (
        permissions: readonly string[],
    ) => boolean;

    canAccessModule: (
        permission: ModulePermission,
    ) => boolean;

    refreshPermissions: () => void;
}

interface Props {
    children: ReactNode;
}

// ======================================================
// CONTEXT
// ======================================================

export const AuthorizationContext =
    createContext<
        AuthorizationContextValue | null
    >(null);

// ======================================================
// INITIAL STATE
// ======================================================

function initialState(): AuthorizationState {
    return {
        identity: "",

        permissions:
            EMPTY_PERMISSIONS,

        loading: false,

        error: "",
    };
}

// ======================================================
// PROVIDER
// ======================================================

export function AuthorizationProvider({
    children,
}: Props) {
    const {
        user,
        authReady,
    } = useAuth();

    const userId =
        user?.id ?? "";

    const roleId =
        user?.roleId ?? "";

    const identity =
        userId
            ? `${userId}:${roleId}`
            : "";

    const [state, setState] =
        useState<AuthorizationState>(
            initialState,
        );

    const [revision, setRevision] =
        useState(0);

    // ==================================================
    // MANUAL REFRESH
    // ==================================================

    const refreshPermissions =
        useCallback(() => {
            setRevision(
                (previous) =>
                    previous + 1,
            );
        }, []);

    // ==================================================
    // LOAD EFFECTIVE USER PERMISSIONS
    // ==================================================

    useEffect(() => {
        if (
            !authReady ||
            !userId ||
            !identity
        ) {
            setState(
                initialState(),
            );

            return;
        }

        const controller =
            new AbortController();

        let active = true;

        let requestInProgress =
            false;

        async function loadPermissions(
            background = false,
        ) {
            if (
                !active ||
                requestInProgress
            ) {
                return;
            }

            requestInProgress = true;

            if (!background) {
                setState({
                    identity,

                    permissions:
                        EMPTY_PERMISSIONS,

                    loading: true,

                    error: "",
                });
            }

            try {
                const response =
                    await authorizationService
                        .getMyPermissions(
                            controller.signal,
                        );

                if (
                    !active ||
                    controller.signal.aborted
                ) {
                    return;
                }

                // Never accept permissions belonging
                // to a different authenticated account.

                if (
                    response.userId !== userId
                ) {
                    throw new Error(
                        "Authorization identity mismatch.",
                    );
                }

                const permissions =
                    new Set<string>(
                        response.permissions
                            .map(
                                (permission) =>
                                    permission.trim(),
                            )
                            .filter(Boolean),
                    );

                setState({
                    identity,

                    permissions,

                    loading: false,

                    error: "",
                });

            } catch (error) {
                if (
                    !active ||
                    controller.signal.aborted
                ) {
                    return;
                }

                // Fail closed. Do not retain stale
                // authorization after a failed refresh.

                setState({
                    identity,

                    permissions:
                        EMPTY_PERMISSIONS,

                    loading: false,

                    error:
                        getApiError(error)
                            .message ||
                        "Unable to load permissions.",
                });

            } finally {
                requestInProgress = false;
            }
        }

        // ==============================================
        // INITIAL REQUEST
        // ==============================================

        void loadPermissions();

        // ==============================================
        // REFRESH WHEN APPLICATION REGAINS FOCUS
        // ==============================================

        function handleFocus() {
            void loadPermissions(true);
        }

        function handleVisibilityChange() {
            if (
                document.visibilityState ===
                "visible"
            ) {
                void loadPermissions(true);
            }
        }

        window.addEventListener(
            "focus",
            handleFocus,
        );

        document.addEventListener(
            "visibilitychange",
            handleVisibilityChange,
        );

        // ==============================================
        // PERIODIC REFRESH
        // ==============================================

        const interval =
            window.setInterval(
                () => {
                    if (
                        document.visibilityState ===
                        "visible"
                    ) {
                        void loadPermissions(true);
                    }
                },

                PERMISSION_REFRESH_INTERVAL,
            );

        // ==============================================
        // CLEANUP
        // ==============================================

        return () => {
            active = false;

            controller.abort();

            window.clearInterval(
                interval,
            );

            window.removeEventListener(
                "focus",
                handleFocus,
            );

            document.removeEventListener(
                "visibilitychange",
                handleVisibilityChange,
            );
        };

    }, [
        authReady,
        userId,
        identity,
        revision,
    ]);

    // ==================================================
    // RESOLVED STATE
    // ==================================================

    const loading =
        !authReady ||
        Boolean(
            identity &&
            (
                state.identity !== identity ||
                state.loading
            ),
        );

    const error =
        state.identity === identity

            ? state.error

            : "";

    const ready =
        Boolean(
            authReady &&
            identity &&
            state.identity === identity &&
            !loading &&
            !error,
        );

    const permissions =
        ready

            ? state.permissions

            : EMPTY_PERMISSIONS;

    // ==================================================
    // PERMISSION CHECKS
    // ==================================================

    const hasPermission =
        useCallback(
            (permission: string): boolean => {
                if (
                    !ready ||
                    !permission
                ) {
                    return false;
                }

                return permissions.has(
                    permission,
                );
            },

            [
                ready,
                permissions,
            ],
        );

    const hasAnyPermission =
        useCallback(
            (
                required:
                    readonly string[],
            ): boolean => {
                if (
                    !ready ||
                    required.length === 0
                ) {
                    return false;
                }

                return required.some(
                    hasPermission,
                );
            },

            [
                ready,
                hasPermission,
            ],
        );

    const hasAllPermissions =
        useCallback(
            (
                required:
                    readonly string[],
            ): boolean => {
                if (
                    !ready ||
                    required.length === 0
                ) {
                    return false;
                }

                return required.every(
                    hasPermission,
                );
            },

            [
                ready,
                hasPermission,
            ],
        );

    const canAccessModule =
        useCallback(
            (
                permission:
                    ModulePermission,
            ): boolean =>
                hasPermission(
                    permission,
                ),

            [
                hasPermission,
            ],
        );

    // ==================================================
    // CONTEXT VALUE
    // ==================================================

    const value =
        useMemo<AuthorizationContextValue>(
            () => ({
                permissions,

                loading,

                error,

                ready,

                hasPermission,

                hasAnyPermission,

                hasAllPermissions,

                canAccessModule,

                refreshPermissions,
            }),

            [
                permissions,
                loading,
                error,
                ready,
                hasPermission,
                hasAnyPermission,
                hasAllPermissions,
                canAccessModule,
                refreshPermissions,
            ],
        );

    return (
        <AuthorizationContext.Provider
            value={value}
        >
            {children}
        </AuthorizationContext.Provider>
    );
}