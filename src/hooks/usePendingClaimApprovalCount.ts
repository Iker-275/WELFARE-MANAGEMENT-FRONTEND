import {
    useEffect,
    useState,
} from "react";

import welfareClaimApprovalService from
    "../api/WelfareClaimApprovalApi";

// ======================================================
// CONFIGURATION
// ======================================================

const REFRESH_INTERVAL_MS = 30_000;

export const PENDING_APPROVALS_CHANGED_EVENT =
    "welfare:pending-approvals-changed";

// ======================================================
// REQUEST IMMEDIATE COUNT REFRESH
// ======================================================

export function notifyPendingApprovalsChanged() {
    window.dispatchEvent(
        new Event(
            PENDING_APPROVALS_CHANGED_EVENT,
        ),
    );
}

// ======================================================
// PENDING APPROVAL COUNT HOOK
// ======================================================

export function usePendingClaimApprovalCount(
    userId: string | null | undefined,
    routeKey: string = "",
) {
    const [result, setResult] = useState<{
        userId: string;
        count: number | null;
    } | null>(null);

    const [loading, setLoading] =
        useState(false);

    const [error, setError] =
        useState(false);

    useEffect(() => {
        if (!userId) {
            setResult(null);
            setLoading(false);
            setError(false);

            return;
        }

        let disposed = false;
        let inFlight = false;
        let refreshRequested = false;

        // ==============================================
        // FETCH PENDING COUNT
        // ==============================================

        const refresh = async () => {
            if (disposed) {
                return;
            }

            if (inFlight) {
                refreshRequested = true;
                return;
            }

            inFlight = true;

            setLoading(true);

            try {
                const response =
                    await welfareClaimApprovalService
                        .getMyPendingApprovals({
                            page: 1,
                            limit: 1,
                        });

                if (disposed) {
                    return;
                }

                if (!response.success) {
                    throw new Error(
                        "Unable to retrieve pending approvals.",
                    );
                }

                const total = Number(
                    response.pagination?.total,
                );

                if (
                    !Number.isSafeInteger(total) ||
                    total < 0
                ) {
                    throw new Error(
                        "Invalid pending approval count.",
                    );
                }

                setResult({
                    userId,
                    count: total,
                });

                setError(false);
            } catch {
                if (!disposed) {
                    setError(true);
                }
            } finally {
                inFlight = false;

                if (!disposed) {
                    setLoading(false);

                    if (refreshRequested) {
                        refreshRequested = false;

                        void refresh();
                    }
                }
            }
        };

        // ==============================================
        // INITIAL FETCH
        // ==============================================

        void refresh();

        // ==============================================
        // PERIODIC REFRESH
        // ==============================================

        const intervalId = window.setInterval(
            () => {
                if (
                    document.visibilityState ===
                    "visible"
                ) {
                    void refresh();
                }
            },
            REFRESH_INTERVAL_MS,
        );

        // ==============================================
        // IMMEDIATE REFRESH EVENTS
        // ==============================================

        const handleRefresh = () => {
            void refresh();
        };

        const handleVisibilityChange = () => {
            if (
                document.visibilityState ===
                "visible"
            ) {
                void refresh();
            }
        };

        window.addEventListener(
            "focus",
            handleRefresh,
        );

        window.addEventListener(
            PENDING_APPROVALS_CHANGED_EVENT,
            handleRefresh,
        );

        document.addEventListener(
            "visibilitychange",
            handleVisibilityChange,
        );

        // ==============================================
        // CLEANUP
        // ==============================================

        return () => {
            disposed = true;

            window.clearInterval(
                intervalId,
            );

            window.removeEventListener(
                "focus",
                handleRefresh,
            );

            window.removeEventListener(
                PENDING_APPROVALS_CHANGED_EVENT,
                handleRefresh,
            );

            document.removeEventListener(
                "visibilitychange",
                handleVisibilityChange,
            );
        };
    }, [userId, routeKey]);

    const count =
        result?.userId === userId
            ? result?.count
            : null;

    return {
        count,
        loading,
        error,

        hasPendingApprovals:
            count !== null && count! > 0,
    };
}

export default usePendingClaimApprovalCount;