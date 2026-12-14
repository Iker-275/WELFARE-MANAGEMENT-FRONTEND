import {
    createContext,
    useCallback,
    useRef,
    useState,
    type ReactNode,
} from "react";

import welfareClaimDisbursementService from
    "../api/WelfareClaimDisbursementApi";

import {
    getApiError,
} from "../utils/apiError";

import type {
    DisbursementPagination,
    PendingWelfareDisbursement,
    WelfareClaimDisbursement,
    WelfareDisbursementSummary,
    PendingDisbursementFilters,
    ClaimDisbursementFilters,
    RecordWelfareDisbursementDto,
} from "../types/WelfareClaimDisbursementType";

const DEFAULT_PAGINATION: DisbursementPagination = {
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 0,
    hasNext: false,
    hasPrevious: false,
};

interface WelfareClaimDisbursementContextType {
    pendingDisbursements: PendingWelfareDisbursement[];
    pendingPagination: DisbursementPagination;

    disbursements: WelfareClaimDisbursement[];
    historyPagination: DisbursementPagination;

    summary: WelfareDisbursementSummary | null;

    pendingLoading: boolean;
    historyLoading: boolean;
    summaryLoading: boolean;
    submitting: boolean;

    message: string | null;
    error: string | null;

    pendingError: string | null;
    historyError: string | null;
    summaryError: string | null;

    fetchPendingDisbursements: (
        filters?: PendingDisbursementFilters,
    ) => Promise<boolean>;

    fetchDisbursementSummary: (
        claimId: string,
    ) => Promise<WelfareDisbursementSummary | null>;

    fetchClaimDisbursements: (
        claimId: string,
        filters?: ClaimDisbursementFilters,
    ) => Promise<boolean>;

    recordDisbursement: (
        claimId: string,
        payload: RecordWelfareDisbursementDto,
    ) => Promise<boolean>;

    closeClaim: (
        claimId: string,
    ) => Promise<boolean>;

    clearMessage: () => void;
    resetDetails: () => void;
}

export const WelfareClaimDisbursementContext =
    createContext<
        WelfareClaimDisbursementContextType | undefined
    >(undefined);

export function WelfareClaimDisbursementProvider({
    children,
}: {
    children: ReactNode;
}) {
    const [
        pendingDisbursements,
        setPendingDisbursements,
    ] = useState<PendingWelfareDisbursement[]>([]);

    const [
        pendingPagination,
        setPendingPagination,
    ] = useState<DisbursementPagination>({
        ...DEFAULT_PAGINATION,
    });

    const [
        disbursements,
        setDisbursements,
    ] = useState<WelfareClaimDisbursement[]>([]);

    const [
        historyPagination,
        setHistoryPagination,
    ] = useState<DisbursementPagination>({
        ...DEFAULT_PAGINATION,
    });

    const [summary, setSummary] =
        useState<WelfareDisbursementSummary | null>(
            null,
        );

    const [pendingLoading, setPendingLoading] =
        useState(false);

    const [historyLoading, setHistoryLoading] =
        useState(false);

    const [summaryLoading, setSummaryLoading] =
        useState(false);

    const [submitting, setSubmitting] =
        useState(false);

    const [message, setMessage] =
        useState<string | null>(null);

    const [error, setError] =
        useState<string | null>(null);

    const [pendingError, setPendingError] =
        useState<string | null>(null);

    const [historyError, setHistoryError] =
        useState<string | null>(null);

    const [summaryError, setSummaryError] =
        useState<string | null>(null);

    const pendingRequestRef = useRef(0);
    const historyRequestRef = useRef(0);
    const summaryRequestRef = useRef(0);

    const mutationRef = useRef(false);

    const activeClaimRef =
        useRef<string | null>(null);

    const pendingFiltersRef =
        useRef<PendingDisbursementFilters>({
            page: 1,
            limit: 20,
        });

    const historyFiltersRef =
        useRef<ClaimDisbursementFilters>({
            page: 1,
            limit: 20,
        });

    const pendingLoadedRef = useRef(false);

    // ==================================================
    // CLEAR MESSAGES
    // ==================================================

    const clearMessage = useCallback(() => {
        setMessage(null);
        setError(null);
    }, []);

    // ==================================================
    // RESET DETAILS
    // ==================================================

    const resetDetails = useCallback(() => {
        historyRequestRef.current++;
        summaryRequestRef.current++;

        activeClaimRef.current = null;

        setSummary(null);
        setDisbursements([]);

        setHistoryPagination({
            ...DEFAULT_PAGINATION,
        });

        setHistoryError(null);
        setSummaryError(null);

        setHistoryLoading(false);
        setSummaryLoading(false);

        historyFiltersRef.current = {
            page: 1,
            limit: 20,
        };
    }, []);

    // ==================================================
    // SELECT CLAIM
    // ==================================================

    const selectClaim = useCallback(
        (claimId: string) => {
            if (
                activeClaimRef.current !== claimId
            ) {
                resetDetails();
                activeClaimRef.current = claimId;
            }
        },
        [resetDetails],
    );

    // ==================================================
    // FETCH PENDING DISBURSEMENTS
    // ==================================================

    const fetchPendingDisbursements = useCallback(
        async (
            filters: PendingDisbursementFilters = {},
        ): Promise<boolean> => {
            const requestId =
                ++pendingRequestRef.current;

            const normalizedFilters = {
                page: 1,
                limit: 20,
                ...filters,
            };

            pendingFiltersRef.current =
                normalizedFilters;

            pendingLoadedRef.current = true;

            setPendingLoading(true);
            setPendingError(null);

            try {
                const response =
                    await welfareClaimDisbursementService
                        .getPendingDisbursements(
                            normalizedFilters,
                        );

                if (
                    requestId !==
                    pendingRequestRef.current
                ) {
                    return false;
                }

                const result = response.data;

                setPendingDisbursements(
                    result.data,
                );

                setPendingPagination({
                    page: result.page,
                    limit: result.limit,
                    total: result.total,
                    totalPages: result.totalPages,
                    hasNext: result.hasNext,
                    hasPrevious: result.hasPrevious,
                });

                return true;
            } catch (err) {
                if (
                    requestId ===
                    pendingRequestRef.current
                ) {
                    setPendingError(
                        getApiError(err).message,
                    );

                    setPendingDisbursements([]);
                }

                return false;
            } finally {
                if (
                    requestId ===
                    pendingRequestRef.current
                ) {
                    setPendingLoading(false);
                }
            }
        },
        [],
    );

    // ==================================================
    // FETCH SUMMARY
    // ==================================================

    const fetchDisbursementSummary = useCallback(
        async (
            claimId: string,
        ): Promise<WelfareDisbursementSummary | null> => {
            selectClaim(claimId);

            const requestId =
                ++summaryRequestRef.current;

            setSummaryLoading(true);
            setSummaryError(null);

            try {
                const response =
                    await welfareClaimDisbursementService
                        .getDisbursementSummary(
                            claimId,
                        );

                if (
                    requestId !==
                        summaryRequestRef.current ||
                    activeClaimRef.current !== claimId
                ) {
                    return null;
                }

                setSummary(response.data);

                return response.data;
            } catch (err) {
                if (
                    requestId ===
                    summaryRequestRef.current
                ) {
                    setSummaryError(
                        getApiError(err).message,
                    );

                    setSummary(null);
                }

                return null;
            } finally {
                if (
                    requestId ===
                    summaryRequestRef.current
                ) {
                    setSummaryLoading(false);
                }
            }
        },
        [selectClaim],
    );

    // ==================================================
    // FETCH DISBURSEMENT HISTORY
    // ==================================================

    const fetchClaimDisbursements = useCallback(
        async (
            claimId: string,
            filters: ClaimDisbursementFilters = {},
        ): Promise<boolean> => {
            selectClaim(claimId);

            const requestId =
                ++historyRequestRef.current;

            const normalizedFilters = {
                page: 1,
                limit: 20,
                ...filters,
            };

            historyFiltersRef.current =
                normalizedFilters;

            setHistoryLoading(true);
            setHistoryError(null);

            try {
                const response =
                    await welfareClaimDisbursementService
                        .getClaimDisbursements(
                            claimId,
                            normalizedFilters,
                        );

                if (
                    requestId !==
                        historyRequestRef.current ||
                    activeClaimRef.current !== claimId
                ) {
                    return false;
                }

                const result = response.data;

                setDisbursements(result.data);

                setHistoryPagination({
                    page: result.page,
                    limit: result.limit,
                    total: result.total,
                    totalPages: result.totalPages,
                    hasNext: result.hasNext,
                    hasPrevious: result.hasPrevious,
                });

                // History includes the authoritative
                // financial summary.
                summaryRequestRef.current++;

                setSummary(result.summary);
                setSummaryError(null);
                setSummaryLoading(false);

                return true;
            } catch (err) {
                if (
                    requestId ===
                    historyRequestRef.current
                ) {
                    setHistoryError(
                        getApiError(err).message,
                    );

                    setDisbursements([]);
                }

                return false;
            } finally {
                if (
                    requestId ===
                    historyRequestRef.current
                ) {
                    setHistoryLoading(false);
                }
            }
        },
        [selectClaim],
    );

    // ==================================================
    // REFRESH AFTER MUTATION
    // ==================================================

    const refreshAfterMutation = useCallback(
        async (
            claimId: string,
            updatedSummary: WelfareDisbursementSummary,
        ) => {
            const tasks: Promise<unknown>[] = [];

            if (
                activeClaimRef.current === claimId
            ) {
                summaryRequestRef.current++;
                historyRequestRef.current++;

                setSummary(updatedSummary);
                setSummaryError(null);
                setSummaryLoading(false);

                tasks.push(
                    fetchClaimDisbursements(
                        claimId,
                        historyFiltersRef.current,
                    ),
                );
            }

            if (pendingLoadedRef.current) {
                tasks.push(
                    fetchPendingDisbursements(
                        pendingFiltersRef.current,
                    ),
                );
            }

            await Promise.all(tasks);
        },
        [
            fetchClaimDisbursements,
            fetchPendingDisbursements,
        ],
    );

    // ==================================================
    // RECORD DISBURSEMENT
    // ==================================================

    const recordDisbursement = useCallback(
        async (
            claimId: string,
            payload: RecordWelfareDisbursementDto,
        ): Promise<boolean> => {
            if (mutationRef.current) {
                return false;
            }

            mutationRef.current = true;

            setSubmitting(true);
            clearMessage();

            try {
                const response =
                    await welfareClaimDisbursementService
                        .recordDisbursement(
                            claimId,
                            payload,
                        );

                setMessage(response.message);

                await refreshAfterMutation(
                    claimId,
                    response.data.summary,
                );

                return true;
            } catch (err) {
                setError(
                    getApiError(err).message,
                );

                return false;
            } finally {
                mutationRef.current = false;
                setSubmitting(false);
            }
        },
        [
            clearMessage,
            refreshAfterMutation,
        ],
    );

    // ==================================================
    // CLOSE CLAIM
    // ==================================================

    const closeClaim = useCallback(
        async (
            claimId: string,
        ): Promise<boolean> => {
            if (mutationRef.current) {
                return false;
            }

            mutationRef.current = true;

            setSubmitting(true);
            clearMessage();

            try {
                const response =
                    await welfareClaimDisbursementService
                        .closeClaim(claimId);

                setMessage(response.message);

                await refreshAfterMutation(
                    claimId,
                    response.data.summary,
                );

                return true;
            } catch (err) {
                setError(
                    getApiError(err).message,
                );

                return false;
            } finally {
                mutationRef.current = false;
                setSubmitting(false);
            }
        },
        [
            clearMessage,
            refreshAfterMutation,
        ],
    );

    return (
        <WelfareClaimDisbursementContext.Provider
            value={{
                pendingDisbursements,
                pendingPagination,

                disbursements,
                historyPagination,

                summary,

                pendingLoading,
                historyLoading,
                summaryLoading,
                submitting,

                message,
                error,

                pendingError,
                historyError,
                summaryError,

                fetchPendingDisbursements,
                fetchDisbursementSummary,
                fetchClaimDisbursements,

                recordDisbursement,
                closeClaim,

                clearMessage,
                resetDetails,
            }}
        >
            {children}
        </WelfareClaimDisbursementContext.Provider>
    );
}