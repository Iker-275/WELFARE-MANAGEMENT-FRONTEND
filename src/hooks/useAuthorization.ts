import {
    useCallback,
    useEffect,
    useState,
} from "react";

import { useAuth } from "./useAuth";

import roleService from "../api/RoleApi";

import { getApiError } from "../utils/apiError";

interface AuthorizationState {
    identity: string;
    permissions: Set<string>;
    loading: boolean;
    error: string;
}

export function useAuthorization() {
    const { user, authReady } = useAuth();

    const roleId = user?.roleId;

    const identity =
        user?.id && roleId
            ? `${user.id}:${roleId}`
            : "";

    const [state, setState] =
        useState<AuthorizationState>({
            identity: "",
            permissions: new Set<string>(),
            loading: false,
            error: "",
        });

    const [revision, setRevision] = useState(0);

    useEffect(() => {
        let active = true;

        if (!authReady || !identity || !roleId) {
            setState({
                identity: "",
                permissions: new Set<string>(),
                loading: false,
                error: "",
            });

            return;
        }

        setState({
            identity,
            permissions: new Set<string>(),
            loading: true,
            error: "",
        });

        async function loadPermissions(
            currentRoleId: string,
        ) {
            try {
                const response =
                    await roleService.getRolePermissions(
                        currentRoleId,
                    );

                if (!response.success) {
                    throw new Error(
                        response.message ||
                        "Unable to load permissions.",
                    );
                }

                const permissions = new Set<string>();

                for (const item of response.data) {
                    // Support direct permission records
                    // and nested role-permission records.
                    const record = item as unknown as {
                        slug?: string;
                        permission?: {
                            slug?: string;
                        };
                    };

                    const slug =
                        record.permission?.slug ??
                        record.slug;

                    if (
                        typeof slug === "string" &&
                        slug.trim()
                    ) {
                        permissions.add(slug.trim());
                    }
                }

                if (active) {
                    setState({
                        identity,
                        permissions,
                        loading: false,
                        error: "",
                    });
                }
            } catch (error) {
                if (active) {
                    setState({
                        identity,
                        permissions: new Set<string>(),
                        loading: false,
                        error: getApiError(error).message,
                    });
                }
            }
        }

        void loadPermissions(roleId);

        return () => {
            active = false;
        };
    }, [
        authReady,
        identity,
        roleId,
        revision,
    ]);

    const hasPermission = useCallback(
        (permission: string): boolean => {
            if (
                !authReady ||
                !identity ||
                state.identity !== identity ||
                state.loading ||
                state.error
            ) {
                return false;
            }

            return state.permissions.has(permission);
        },
        [authReady, identity, state],
    );

    const refreshPermissions = useCallback(() => {
        setState((previous) => ({
            ...previous,
            permissions: new Set<string>(),
            loading: true,
            error: "",
        }));

        setRevision((previous) => previous + 1);
    }, []);

    return {
        hasPermission,

        loading:
            !authReady ||
            Boolean(
                identity &&
                (
                    state.identity !== identity ||
                    state.loading
                ),
            ),

        error:
            state.identity === identity
                ? state.error
                : "",

        refreshPermissions,
    };
}

export default useAuthorization;