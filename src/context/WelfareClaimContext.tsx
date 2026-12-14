import {
    createContext,
    useCallback,
    useContext,
    useRef,
    useState,
    type ReactNode,
} from "react";

import welfareClaimService from "../api/WelfareClaimApi";

import { getApiError } from "../utils/apiError";

import type {
    ClaimDetails,
    ClaimAttachment,
    ClaimPagination,
    ClaimResponse,
    ClaimAttachmentFilters,
    CreateWelfareClaimDto,
    UpdateWelfareClaimDto,
    WelfareClaimFilters,
    AddClaimAttachmentDto,
} from "../types/WelfareClaimApiType";

import type {
    WelfareClaim,
} from "../types/WelfareClaimType";

type ClaimMode = "member" | "admin";

const initialPagination: ClaimPagination = {
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 0,
};

interface ClaimListState {
    data: ClaimDetails[];
    pagination: ClaimPagination;
    loading: boolean;
    error: string | null;
}

const initialList: ClaimListState = {
    data: [],
    pagination: initialPagination,
    loading: false,
    error: null,
};

interface WelfareClaimContextType {
    myClaims: ClaimListState;
    adminClaims: ClaimListState;

    selectedClaim: ClaimDetails | null;

    attachments: ClaimAttachment[];
    attachmentPagination: ClaimPagination;

    loading: boolean;
    attachmentsLoading: boolean;
    submitting: boolean;

    message: string | null;
    error: string | null;
    attachmentError: string | null;

    fetchMyClaims: (
        filters?: WelfareClaimFilters,
    ) => Promise<void>;

    fetchClaims: (
        filters?: WelfareClaimFilters,
    ) => Promise<void>;

    fetchClaim: (
        claimId: string,
        mode?: ClaimMode,
    ) => Promise<ClaimDetails | null>;

    fetchAttachments: (
        claimId: string,
        filters?: ClaimAttachmentFilters,
    ) => Promise<void>;

    createClaim: (
        payload: CreateWelfareClaimDto,
    ) => Promise<WelfareClaim | null>;

    updateClaim: (
        claimId: string,
        payload: UpdateWelfareClaimDto,
    ) => Promise<boolean>;

    submitClaim: (
        claimId: string,
    ) => Promise<boolean>;

    withdrawClaim: (
        claimId: string,
        reason?: string,
    ) => Promise<boolean>;

    addAttachment: (
        claimId: string,
        payload: AddClaimAttachmentDto,
    ) => Promise<boolean>;

    removeAttachment: (
        claimId: string,
        attachmentId: string,
    ) => Promise<boolean>;

    clearMessage: () => void;
}

export const WelfareClaimContext =
    createContext<WelfareClaimContextType | undefined>(
        undefined,
    );

export function WelfareClaimProvider({
    children,
}: {
    children: ReactNode;
}) {
    const [myClaims, setMyClaims] =
        useState<ClaimListState>(initialList);

    const [adminClaims, setAdminClaims] =
        useState<ClaimListState>(initialList);

    const [selectedClaim, setSelectedClaim] =
        useState<ClaimDetails | null>(null);

    const [attachments, setAttachments] =
        useState<ClaimAttachment[]>([]);

    const [
        attachmentPagination,
        setAttachmentPagination,
    ] = useState(initialPagination);

    const [loading, setLoading] = useState(false);

    const [
        attachmentsLoading,
        setAttachmentsLoading,
    ] = useState(false);

    const [submitting, setSubmitting] =
        useState(false);

    const [message, setMessage] =
        useState<string | null>(null);

    const [error, setError] =
        useState<string | null>(null);

    const [attachmentError, setAttachmentError] =
        useState<string | null>(null);

    const mutationLock = useRef(false);

    const memberRequest = useRef(0);
    const adminRequest = useRef(0);
    const detailRequest = useRef(0);
    const attachmentRequest = useRef(0);

    const memberFilters =
        useRef<WelfareClaimFilters>({});

    const memberListLoaded = useRef(false);

    // ==================================================
    // FETCH CLAIM LIST
    // ==================================================

    const fetchList = useCallback(
        async (
            mode: ClaimMode,
            filters: WelfareClaimFilters = {},
        ) => {
            const isMember = mode === "member";

            const requestRef = isMember
                ? memberRequest
                : adminRequest;

            const setList = isMember
                ? setMyClaims
                : setAdminClaims;

            const requestId = ++requestRef.current;

            if (isMember) {
                memberFilters.current = filters;
                memberListLoaded.current = true;
            }

            setList((previous) => ({
                ...previous,
                loading: true,
                error: null,
            }));

            try {
                const response = isMember
                    ? await welfareClaimService.getMyClaims(
                          filters,
                      )
                    : await welfareClaimService.getClaims(
                          filters,
                      );

                if (
                    requestId !== requestRef.current
                ) {
                    return;
                }

                const {
                    data,
                    total,
                    page,
                    limit,
                    totalPages,
                } = response.data;

                setList({
                    data,
                    pagination: {
                        total,
                        page,
                        limit,
                        totalPages,
                    },
                    loading: false,
                    error: null,
                });
            } catch (err) {
                if (
                    requestId !== requestRef.current
                ) {
                    return;
                }

                setList((previous) => ({
                    ...previous,
                    loading: false,
                    error: getApiError(err).message,
                }));
            }
        },
        [],
    );

    const fetchMyClaims = useCallback(
        (filters: WelfareClaimFilters = {}) =>
            fetchList("member", filters),
        [fetchList],
    );

    const fetchClaims = useCallback(
        (filters: WelfareClaimFilters = {}) =>
            fetchList("admin", filters),
        [fetchList],
    );

    // ==================================================
    // FETCH CLAIM DETAILS
    // ==================================================

    const fetchClaim = useCallback(
        async (
            claimId: string,
            mode: ClaimMode = "member",
        ) => {
            const requestId = ++detailRequest.current;

            setLoading(true);
            setError(null);
            setSelectedClaim(null);

            try {
                const response =
                    mode === "member"
                        ? await welfareClaimService.getMyClaim(
                              claimId,
                          )
                        : await welfareClaimService.getClaimById(
                              claimId,
                          );

                if (
                    requestId !== detailRequest.current
                ) {
                    return null;
                }

                setSelectedClaim(response.data);

                return response.data;
            } catch (err) {
                if (
                    requestId === detailRequest.current
                ) {
                    setError(getApiError(err).message);
                }

                return null;
            } finally {
                if (
                    requestId === detailRequest.current
                ) {
                    setLoading(false);
                }
            }
        },
        [],
    );

    // ==================================================
    // FETCH ATTACHMENTS
    // ==================================================

    const fetchAttachments = useCallback(
        async (
            claimId: string,
            filters: ClaimAttachmentFilters = {},
        ) => {
            const requestId =
                ++attachmentRequest.current;

            setAttachmentsLoading(true);
            setAttachmentError(null);
            setAttachments([]);

            try {
                const response =
                    await welfareClaimService.getMyAttachments(
                        claimId,
                        filters,
                    );

                if (
                    requestId !==
                    attachmentRequest.current
                ) {
                    return;
                }

                const {
                    data,
                    total,
                    page,
                    limit,
                    totalPages,
                } = response.data;

                setAttachments(data);

                setAttachmentPagination({
                    total,
                    page,
                    limit,
                    totalPages,
                });
            } catch (err) {
                if (
                    requestId ===
                    attachmentRequest.current
                ) {
                    setAttachmentError(
                        getApiError(err).message,
                    );
                }
            } finally {
                if (
                    requestId ===
                    attachmentRequest.current
                ) {
                    setAttachmentsLoading(false);
                }
            }
        },
        [],
    );

    // ==================================================
    // MUTATION HANDLER
    // ==================================================

    const mutate = useCallback(
        async <T,>(
            operation: () => Promise<ClaimResponse<T>>,
            fallbackMessage: string,
        ): Promise<ClaimResponse<T> | null> => {
            if (mutationLock.current) {
                return null;
            }

            mutationLock.current = true;

            setSubmitting(true);
            setError(null);
            setMessage(null);

            try {
                const response = await operation();

                if (!response.success) {
                    throw new Error(
                        response.message ||
                            "Claim operation failed.",
                    );
                }

                setMessage(
                    response.message || fallbackMessage,
                );

                return response;
            } catch (err) {
                setError(getApiError(err).message);

                return null;
            } finally {
                mutationLock.current = false;
                setSubmitting(false);
            }
        },
        [],
    );

    const refreshMemberClaims = useCallback(
        async () => {
            if (memberListLoaded.current) {
                await fetchMyClaims(
                    memberFilters.current,
                );
            }
        },
        [fetchMyClaims],
    );

    // ==================================================
    // CREATE CLAIM
    // ==================================================

    const createClaim = useCallback(
        async (payload: CreateWelfareClaimDto) => {
            const response = await mutate(
                () => welfareClaimService.create(payload),
                "Claim created successfully.",
            );

            if (!response) {
                return null;
            }

            await refreshMemberClaims();

            return response.data;
        },
        [mutate, refreshMemberClaims],
    );

    // ==================================================
    // UPDATE CLAIM
    // ==================================================

    const updateClaim = useCallback(
        async (
            claimId: string,
            payload: UpdateWelfareClaimDto,
        ) => {
            const response = await mutate(
                () =>
                    welfareClaimService.update(
                        claimId,
                        payload,
                    ),
                "Claim updated successfully.",
            );

            if (!response) {
                return false;
            }

            await Promise.all([
                fetchClaim(claimId),
                refreshMemberClaims(),
            ]);

            return true;
        },
        [
            mutate,
            fetchClaim,
            refreshMemberClaims,
        ],
    );

    // ==================================================
    // SUBMIT CLAIM
    // ==================================================

    const submitClaim = useCallback(
        async (claimId: string) => {
            const response = await mutate(
                () => welfareClaimService.submit(claimId),
                "Claim submitted successfully.",
            );

            if (!response) {
                return false;
            }

            await Promise.all([
                fetchClaim(claimId),
                refreshMemberClaims(),
            ]);

            return true;
        },
        [
            mutate,
            fetchClaim,
            refreshMemberClaims,
        ],
    );

    // ==================================================
    // WITHDRAW CLAIM
    // ==================================================

    const withdrawClaim = useCallback(
        async (
            claimId: string,
            reason?: string,
        ) => {
            const response = await mutate(
                () =>
                    welfareClaimService.withdraw(
                        claimId,
                        {
                            reason:
                                reason?.trim() || null,
                        },
                    ),
                "Claim withdrawn successfully.",
            );

            if (!response) {
                return false;
            }

            await Promise.all([
                fetchClaim(claimId),
                refreshMemberClaims(),
            ]);

            return true;
        },
        [
            mutate,
            fetchClaim,
            refreshMemberClaims,
        ],
    );

    // ==================================================
    // ADD ATTACHMENT
    // ==================================================

    const addAttachment = useCallback(
        async (
            claimId: string,
            payload: AddClaimAttachmentDto,
        ) => {
            const response = await mutate(
                () =>
                    welfareClaimService.addAttachment(
                        claimId,
                        payload,
                    ),
                "Supporting document uploaded.",
            );

            if (!response) {
                return false;
            }

            await Promise.all([
                fetchAttachments(claimId),
                fetchClaim(claimId),
            ]);

            return true;
        },
        [
            mutate,
            fetchAttachments,
            fetchClaim,
        ],
    );

    // ==================================================
    // REMOVE ATTACHMENT
    // ==================================================

    const removeAttachment = useCallback(
        async (
            claimId: string,
            attachmentId: string,
        ) => {
            const response = await mutate(
                () =>
                    welfareClaimService.removeAttachment(
                        claimId,
                        attachmentId,
                    ),
                "Supporting document removed.",
            );

            if (!response) {
                return false;
            }

            await Promise.all([
                fetchAttachments(claimId),
                fetchClaim(claimId),
            ]);

            return true;
        },
        [
            mutate,
            fetchAttachments,
            fetchClaim,
        ],
    );

    const clearMessage = useCallback(() => {
        setMessage(null);
        setError(null);
    }, []);

    return (
        <WelfareClaimContext.Provider
            value={{
                myClaims,
                adminClaims,
                selectedClaim,
                attachments,
                attachmentPagination,
                loading,
                attachmentsLoading,
                submitting,
                message,
                error,
                attachmentError,
                fetchMyClaims,
                fetchClaims,
                fetchClaim,
                fetchAttachments,
                createClaim,
                updateClaim,
                submitClaim,
                withdrawClaim,
                addAttachment,
                removeAttachment,
                clearMessage,
            }}
        >
            {children}
        </WelfareClaimContext.Provider>
    );
}

export function useWelfareClaim() {
    const context = useContext(WelfareClaimContext);

    if (!context) {
        throw new Error(
            "useWelfareClaim must be used within WelfareClaimProvider.",
        );
    }

    return context;
}