import {
    createContext,
    useCallback,
    useEffect,
    useMemo,
    useState,
    type ReactNode,
} from "react";

import { useAuth } from "../hooks/useAuth";

import authorizationService, {
    type CurrentUserAuthorization,
    type PositionAuthorizationGrant,
} from "../api/AuthorizationApi";

import type {
    ModulePermission,
} from "../config/modulePermissions";

import {
    createEffectiveAuthorizationPolicy,
} from "../config/effectiveAuthorizationPolicy";

import {
    getApiError,
} from "../utils/apiError";

// ======================================================
// CONFIGURATION
// ======================================================

const PERMISSION_REFRESH_INTERVAL = 60_000;

const APPOINTMENT_CLOCK_INTERVAL = 1_000;

const EMPTY_PERMISSIONS: ReadonlySet<string> =
    new Set<string>();

// ======================================================
// TYPES
// ======================================================

interface AuthorizationState {
    identity: string;

    authorization: CurrentUserAuthorization | null;

    loading: boolean;

    error: string;
}

export interface AuthorizationContextValue {

    // Existing role-only permission collection.
    permissions: ReadonlySet<string>;

    rolePermissions: ReadonlySet<string>;

    workspacePermissions: ReadonlySet<string>;

    positionGrants:
        readonly PositionAuthorizationGrant[];

    loading: boolean;

    error: string;

    ready: boolean;

    hasPermission: (
        permission: string,
    ) => boolean;

    hasRolePermission: (
        permission: string,
    ) => boolean;

    hasWorkspacePermission: (
        permission: string,
    ) => boolean;

    hasNavigationPermission: (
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

    getPositionGrantsForPermission: (
        permission: string,
    ) => PositionAuthorizationGrant[];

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

function initialState(): AuthorizationState {

    return {
        identity: "",
        authorization: null,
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

    const userId = user?.id ?? "";

    const roleId = user?.roleId ?? "";

    const identity =
        userId && roleId
            ? `${userId}:${roleId}`
            : "";

    const [state, setState] =
        useState<AuthorizationState>(
            initialState,
        );

    const [revision, setRevision] =
        useState(0);

    const [clock, setClock] =
        useState(Date.now);

    // ==================================================
    // MANUAL REFRESH
    // ==================================================

    const refreshPermissions = useCallback(() => {

        setRevision(
            (previous) => previous + 1,
        );

    }, []);

    // ==================================================
    // LOAD AUTHORIZATION
    // ==================================================

    useEffect(() => {

        if (
            !authReady ||
            !userId ||
            !roleId ||
            !identity
        ) {

            setState(initialState());

            return;
        }

        const controller = new AbortController();

        let active = true;

        let requestInProgress = false;

        async function loadAuthorization(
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
                    authorization: null,
                    loading: true,
                    error: "",
                });
            }

            try {

                const response =
                    await authorizationService
                        .getMyAuthorization(
                            controller.signal,
                        );

                if (
                    !active ||
                    controller.signal.aborted
                ) {
                    return;
                }

                if (
                    response.userId !== userId ||
                    response.roleId !== roleId
                ) {
                    throw new Error(
                        "Authorization identity mismatch.",
                    );
                }

                setClock(Date.now());

                setState({
                    identity,
                    authorization: response,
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

                // Fail closed on authorization errors.

                setState({
                    identity,
                    authorization: null,
                    loading: false,

                    error:
                        getApiError(error).message ||
                        "Unable to load authorization.",
                });

            } finally {

                requestInProgress = false;
            }
        }

        void loadAuthorization();

        function handleFocus() {

            setClock(Date.now());

            void loadAuthorization(true);
        }

        function handleVisibilityChange() {

            if (
                document.visibilityState ===
                "visible"
            ) {
                handleFocus();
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

        const interval = window.setInterval(
            () => {

                if (
                    document.visibilityState ===
                    "visible"
                ) {
                    void loadAuthorization(true);
                }
            },

            PERMISSION_REFRESH_INTERVAL,
        );

        return () => {

            active = false;

            controller.abort();

            window.clearInterval(interval);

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
        roleId,
        identity,
        revision,
    ]);

    // ==================================================
    // APPOINTMENT EXPIRATION CLOCK
    // ==================================================

    const hasAppointments =
        Boolean(
            state.authorization?.positionGrants.length,
        );

    useEffect(() => {

        if (!hasAppointments) {
            return;
        }

        setClock(Date.now());

        const interval = window.setInterval(
            () => setClock(Date.now()),

            APPOINTMENT_CLOCK_INTERVAL,
        );

        return () => {

            window.clearInterval(interval);
        };

    }, [hasAppointments]);

    // ==================================================
    // EFFECTIVE AUTHORIZATION
    // ==================================================

    const currentIdentity =
        state.identity === identity;

    const ready =
        authReady &&
        Boolean(identity) &&
        currentIdentity &&
        !state.loading &&
        !state.error &&
        state.authorization !== null;

    const loading =
        Boolean(identity) &&
        (
            !authReady ||
            !currentIdentity ||
            state.loading
        );

    const policy = useMemo(
        () =>
            createEffectiveAuthorizationPolicy(
                ready
                    ? state.authorization
                    : null,

                clock,
            ),

        [
            ready,
            state.authorization,
            clock,
        ],
    );

    // ==================================================
    // ROLE-ONLY OPERATION CHECKS
    // ==================================================

    const hasPermission = useCallback(
        (permission: string) =>
            ready &&
            policy.hasRolePermission(permission),

        [ready, policy],
    );

    const hasAnyPermission = useCallback(
        (permissions: readonly string[]) =>
            ready &&
            permissions.some(hasPermission),

        [ready, hasPermission],
    );

    const hasAllPermissions = useCallback(
        (permissions: readonly string[]) =>
            ready &&
            permissions.every(hasPermission),

        [ready, hasPermission],
    );

    // ==================================================
    // WORKSPACE AND NAVIGATION CHECKS
    // ==================================================

    const hasWorkspacePermission = useCallback(
        (permission: string) =>
            ready &&
            policy.hasWorkspacePermission(permission),

        [ready, policy],
    );

    const hasNavigationPermission = useCallback(
        (permission: string) =>
            ready &&
            policy.hasNavigationPermission(permission),

        [ready, policy],
    );

    const canAccessModule = useCallback(
        (permission: ModulePermission) =>
            ready &&
            policy.canAccessModule(permission),

        [ready, policy],
    );

    const getPositionGrantsForPermission =
        useCallback(
            (permission: string) =>
                ready
                    ? policy.getPositionGrantsForPermission(
                        permission,
                    )
                    : [],

            [ready, policy],
        );

    // ==================================================
    // CONTEXT VALUE
    // ==================================================

    const value =
        useMemo<AuthorizationContextValue>(
            () => ({

                permissions:
                    ready
                        ? policy.rolePermissions
                        : EMPTY_PERMISSIONS,

                rolePermissions:
                    ready
                        ? policy.rolePermissions
                        : EMPTY_PERMISSIONS,

                workspacePermissions:
                    ready
                        ? policy.workspacePermissions
                        : EMPTY_PERMISSIONS,

                positionGrants:
                    ready
                        ? policy.activePositionGrants
                        : [],

                loading,

                error:
                    currentIdentity
                        ? state.error
                        : "",

                ready,

                hasPermission,

                hasRolePermission: hasPermission,

                hasWorkspacePermission,

                hasNavigationPermission,

                hasAnyPermission,

                hasAllPermissions,

                canAccessModule,

                getPositionGrantsForPermission,

                refreshPermissions,
            }),

            [
                ready,
                policy,
                loading,
                currentIdentity,
                state.error,
                hasPermission,
                hasWorkspacePermission,
                hasNavigationPermission,
                hasAnyPermission,
                hasAllPermissions,
                canAccessModule,
                getPositionGrantsForPermission,
                refreshPermissions,
            ],
        );

    return (
        <AuthorizationContext.Provider value={value}>
            {children}
        </AuthorizationContext.Provider>
    );
}