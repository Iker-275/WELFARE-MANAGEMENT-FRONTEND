import {
    createContext,
    useCallback,
    useContext,
    useRef,
    useState,
    type ReactNode,
} from "react";

import welfareClaimApprovalService from
    "../api/WelfareClaimApprovalApi";

import { getApiError } from "../utils/apiError";

import type {
    ClaimPagination,
    ClaimPaginationFilters,
    PendingClaimApproval,
    WelfareClaimDecisionDto,
    WelfareClaimExecution,
} from "../types/WelfareClaimApiType";

import type {
    WelfareClaimRound,
} from "../types/WelfareClaimType";

interface WelfareClaimApprovalContextType {
    pendingApprovals: PendingClaimApproval[];
    pagination: ClaimPagination;

    execution: WelfareClaimExecution | null;
    rounds: WelfareClaimRound[];

    loading: boolean;
    executionLoading: boolean;
    roundsLoading: boolean;
    submitting: boolean;

    message: string | null;
    error: string | null;
    executionError: string | null;
    roundsError: string | null;

    fetchPendingApprovals: (
        filters?: ClaimPaginationFilters,
    ) => Promise<void>;

    fetchExecution: (
        claimId: string,
    ) => Promise<void>;

    fetchApprovalRounds: (
        claimId: string,
    ) => Promise<void>;

    decide: (
        claimId: string,
        payload: WelfareClaimDecisionDto,
    ) => Promise<boolean>;

    clearMessage: () => void;
}

export const WelfareClaimApprovalContext =
    createContext<
        WelfareClaimApprovalContextType | undefined
    >(undefined);

export function WelfareClaimApprovalProvider({
    children,
}: {
    children: ReactNode;
}) {
    const [pendingApprovals, setPendingApprovals] =
        useState<PendingClaimApproval[]>([]);

    const [pagination, setPagination] =
        useState<ClaimPagination>({
            page: 1,
            limit: 20,
            total: 0,
            totalPages: 0,
        });

    const [execution, setExecution] =
        useState<WelfareClaimExecution | null>(null);

    const [rounds, setRounds] =
        useState<WelfareClaimRound[]>([]);

    const [loading, setLoading] = useState(false);

    const [executionLoading, setExecutionLoading] =
        useState(false);

    const [roundsLoading, setRoundsLoading] =
        useState(false);

    const [submitting, setSubmitting] =
        useState(false);

    const [message, setMessage] =
        useState<string | null>(null);

    const [error, setError] =
        useState<string | null>(null);

    const [executionError, setExecutionError] =
        useState<string | null>(null);

    const [roundsError, setRoundsError] =
        useState<string | null>(null);

    const pendingRequest = useRef(0);
    const executionRequest = useRef(0);
    const roundsRequest = useRef(0);

    const mutationLock = useRef(false);

    const filtersRef =
        useRef<ClaimPaginationFilters>({});

    // ==================================================
    // PENDING APPROVALS
    // ==================================================

    const fetchPendingApprovals = useCallback(
        async (
            filters: ClaimPaginationFilters = {},
        ) => {
            const requestId = ++pendingRequest.current;

            filtersRef.current = filters;

            setLoading(true);
            setError(null);

            try {
                const response =
                    await welfareClaimApprovalService
                        .getMyPendingApprovals(filters);

                if (
                    requestId !== pendingRequest.current
                ) {
                    return;
                }

                setPendingApprovals(response.data);

                setPagination(response.pagination);
            } catch (err) {
                if (
                    requestId === pendingRequest.current
                ) {
                    setError(getApiError(err).message);
                }
            } finally {
                if (
                    requestId === pendingRequest.current
                ) {
                    setLoading(false);
                }
            }
        },
        [],
    );

    // ==================================================
    // CURRENT EXECUTION
    // ==================================================

    const fetchExecution = useCallback(
        async (claimId: string) => {
            const requestId =
                ++executionRequest.current;

            setExecution(null);
            setExecutionLoading(true);
            setExecutionError(null);

            try {
                const response =
                    await welfareClaimApprovalService
                        .getCurrentExecution(claimId);

                if (
                    requestId ===
                    executionRequest.current
                ) {
                    setExecution(response.data);
                }
            } catch (err) {
                if (
                    requestId ===
                    executionRequest.current
                ) {
                    setExecutionError(
                        getApiError(err).message,
                    );
                }
            } finally {
                if (
                    requestId ===
                    executionRequest.current
                ) {
                    setExecutionLoading(false);
                }
            }
        },
        [],
    );

    // ==================================================
    // APPROVAL ROUNDS
    // ==================================================

    const fetchApprovalRounds = useCallback(
        async (claimId: string) => {
            const requestId = ++roundsRequest.current;

            setRounds([]);
            setRoundsLoading(true);
            setRoundsError(null);

            try {
                const response =
                    await welfareClaimApprovalService
                        .getApprovalRounds(claimId);

                if (
                    requestId === roundsRequest.current
                ) {
                    setRounds(response.data);
                }
            } catch (err) {
                if (
                    requestId === roundsRequest.current
                ) {
                    setRoundsError(
                        getApiError(err).message,
                    );
                }
            } finally {
                if (
                    requestId === roundsRequest.current
                ) {
                    setRoundsLoading(false);
                }
            }
        },
        [],
    );

    // ==================================================
    // RECORD APPROVAL DECISION
    // ==================================================

    const decide = useCallback(
        async (
            claimId: string,
            payload: WelfareClaimDecisionDto,
        ) => {
            if (mutationLock.current) {
                return false;
            }

            mutationLock.current = true;

            setSubmitting(true);
            setMessage(null);
            setError(null);

            try {
                const response =
                    await welfareClaimApprovalService
                        .decide(claimId, payload);

                if (!response.success) {
                    throw new Error(
                        response.message ||
                            "Decision could not be recorded.",
                    );
                }

                setMessage(
                    response.message ||
                        "Decision recorded successfully.",
                );

                await fetchPendingApprovals({
                    ...filtersRef.current,
                    page: 1,
                });

                return true;
            } catch (err) {
                setError(getApiError(err).message);

                return false;
            } finally {
                mutationLock.current = false;
                setSubmitting(false);
            }
        },
        [fetchPendingApprovals],
    );

    const clearMessage = useCallback(() => {
        setMessage(null);
        setError(null);
    }, []);

    return (
        <WelfareClaimApprovalContext.Provider
            value={{
                pendingApprovals,
                pagination,
                execution,
                rounds,
                loading,
                executionLoading,
                roundsLoading,
                submitting,
                message,
                error,
                executionError,
                roundsError,
                fetchPendingApprovals,
                fetchExecution,
                fetchApprovalRounds,
                decide,
                clearMessage,
            }}
        >
            {children}
        </WelfareClaimApprovalContext.Provider>
    );
}

export function useWelfareClaimApproval() {
    const context = useContext(
        WelfareClaimApprovalContext,
    );

    if (!context) {
        throw new Error(
            "useWelfareClaimApproval must be used within WelfareClaimApprovalProvider.",
        );
    }

    return context;
}