import {
    createContext,
    useCallback,
    useRef,
    useState,
} from "react";

import type { ReactNode } from "react";

import welfareWorkflowService from "../api/WelfareWorkflowApi";
import welfareWorkflowVersionService from "../api/WelfareWorkflowVersionApi";

import { getApiError } from "../utils/apiError";

import type { Pagination } from "../types/SharedTypes";

import type {
    WelfareWorkflow,
    WelfareWorkflowVersion,
    WelfareWorkflowFilters,
    WelfareWorkflowVersionFilters,
    WelfarePaginatedData,
    WelfareResponse,
    CreateWelfareWorkflowDto,
    UpdateWelfareWorkflowDto,
    CreateWelfareWorkflowVersionDto,
} from "../types/WelfareWorkflowType";

interface WelfareWorkflowContextType {
    workflows: WelfareWorkflow[];
    selectedWorkflow: WelfareWorkflow | null;

    versions: WelfareWorkflowVersion[];

    pagination: Pagination;
    versionPagination: Pagination;

    loading: boolean;
    detailLoading: boolean;
    versionsLoading: boolean;
    submitting: boolean;

    message: string;
    error: string;

    fetchWorkflows: (
        filters?: WelfareWorkflowFilters,
    ) => Promise<boolean>;

    fetchWorkflow: (
        id: string,
    ) => Promise<WelfareWorkflow | null>;

    fetchWorkflowByCode: (
        code: string,
    ) => Promise<WelfareWorkflow | null>;

    fetchVersions: (
        workflowId: string,
        filters?: WelfareWorkflowVersionFilters,
    ) => Promise<boolean>;

    createWorkflow: (
        payload: CreateWelfareWorkflowDto,
    ) => Promise<WelfareWorkflow | null>;

    updateWorkflow: (
        id: string,
        payload: UpdateWelfareWorkflowDto,
    ) => Promise<boolean>;

    activateWorkflow: (id: string) => Promise<boolean>;

    deactivateWorkflow: (id: string) => Promise<boolean>;

    createVersion: (
        workflowId: string,
        payload: CreateWelfareWorkflowVersionDto,
    ) => Promise<WelfareWorkflowVersion | null>;

    clearMessage: () => void;
    clearSelectedWorkflow: () => void;
}

export const WelfareWorkflowContext =
    createContext<WelfareWorkflowContextType | undefined>(
        undefined,
    );

const INITIAL_PAGINATION: Pagination = {
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 0,
    hasNextPage: false,
    hasPreviousPage: false,
};

function toPagination<T>(
    result: WelfarePaginatedData<T>,
): Pagination {
    return {
        page: result.page,
        limit: result.limit,
        total: result.total,
        totalPages: result.totalPages,
        hasNextPage: result.page < result.totalPages,
        hasPreviousPage: result.page > 1,
    };
}

export function WelfareWorkflowProvider({
    children,
}: {
    children: ReactNode;
}) {
    const [workflows, setWorkflows] = useState<
        WelfareWorkflow[]
    >([]);

    const [selectedWorkflow, setSelectedWorkflow] =
        useState<WelfareWorkflow | null>(null);

    const [versions, setVersions] = useState<
        WelfareWorkflowVersion[]
    >([]);

    const [pagination, setPagination] =
        useState<Pagination>(INITIAL_PAGINATION);

    const [versionPagination, setVersionPagination] =
        useState<Pagination>(INITIAL_PAGINATION);

    const [loading, setLoading] = useState(false);
    const [detailLoading, setDetailLoading] =
        useState(false);

    const [versionsLoading, setVersionsLoading] =
        useState(false);

    const [submitting, setSubmitting] = useState(false);

    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    const listRequest = useRef(0);
    const detailRequest = useRef(0);
    const versionRequest = useRef(0);

    const mutationLock = useRef(false);

    const currentFilters =
        useRef<WelfareWorkflowFilters>({
            page: 1,
            limit: 20,
        });

    const currentVersionFilters =
        useRef<WelfareWorkflowVersionFilters>({
            page: 1,
            limit: 20,
        });

    const currentWorkflowId = useRef<string | null>(
        null,
    );

    const clearMessage = useCallback(() => {
        setMessage("");
        setError("");
    }, []);

    const clearSelectedWorkflow = useCallback(() => {
        detailRequest.current++;
        versionRequest.current++;

        currentWorkflowId.current = null;

        setSelectedWorkflow(null);
        setVersions([]);
        setVersionPagination(INITIAL_PAGINATION);

        setDetailLoading(false);
        setVersionsLoading(false);
    }, []);

    const fetchWorkflows = useCallback(
        async (
            filters: WelfareWorkflowFilters = {},
        ): Promise<boolean> => {
            const requestId = ++listRequest.current;

            currentFilters.current = {
                page: 1,
                limit: 20,
                ...filters,
            };

            setLoading(true);
            setError("");

            try {
                const response =
                    await welfareWorkflowService.getAll(
                        currentFilters.current,
                    );

                if (requestId !== listRequest.current) {
                    return false;
                }

                if (!response.success) {
                    throw new Error(response.message);
                }

                setWorkflows(response.data.data);
                setPagination(
                    toPagination(response.data),
                );

                return true;
            } catch (err) {
                if (requestId === listRequest.current) {
                    setError(getApiError(err).message);
                }

                return false;
            } finally {
                if (requestId === listRequest.current) {
                    setLoading(false);
                }
            }
        },
        [],
    );

    const loadWorkflow = useCallback(
        async (
            request: () => Promise<
                WelfareResponse<WelfareWorkflow>
            >,
        ): Promise<WelfareWorkflow | null> => {
            const requestId = ++detailRequest.current;

            setDetailLoading(true);
            setError("");

            try {
                const response = await request();

                if (
                    requestId !== detailRequest.current
                ) {
                    return null;
                }

                if (!response.success) {
                    throw new Error(response.message);
                }

                currentWorkflowId.current =
                    response.data.id;

                setSelectedWorkflow(response.data);

                return response.data;
            } catch (err) {
                if (
                    requestId === detailRequest.current
                ) {
                    setSelectedWorkflow(null);
                    setError(getApiError(err).message);
                }

                return null;
            } finally {
                if (
                    requestId === detailRequest.current
                ) {
                    setDetailLoading(false);
                }
            }
        },
        [],
    );

    const fetchWorkflow = useCallback(
        (id: string) =>
            loadWorkflow(() =>
                welfareWorkflowService.getById(id),
            ),
        [loadWorkflow],
    );

    const fetchWorkflowByCode = useCallback(
        (code: string) =>
            loadWorkflow(() =>
                welfareWorkflowService.getByCode(code),
            ),
        [loadWorkflow],
    );

    const fetchVersions = useCallback(
        async (
            workflowId: string,
            filters: WelfareWorkflowVersionFilters = {},
        ): Promise<boolean> => {
            const requestId = ++versionRequest.current;

            currentVersionFilters.current = {
                page: 1,
                limit: 20,
                ...filters,
            };

            setVersionsLoading(true);
            setError("");

            try {
                const response =
                    await welfareWorkflowVersionService.getAll(
                        workflowId,
                        currentVersionFilters.current,
                    );

                if (
                    requestId !== versionRequest.current
                ) {
                    return false;
                }

                if (!response.success) {
                    throw new Error(response.message);
                }

                setVersions(response.data.data);

                setVersionPagination(
                    toPagination(response.data),
                );

                return true;
            } catch (err) {
                if (
                    requestId === versionRequest.current
                ) {
                    setError(getApiError(err).message);
                }

                return false;
            } finally {
                if (
                    requestId === versionRequest.current
                ) {
                    setVersionsLoading(false);
                }
            }
        },
        [],
    );

    const executeMutation = useCallback(
        async <T,>(
            request: () => Promise<WelfareResponse<T>>,
            refresh?: () => Promise<unknown>,
        ): Promise<T | null> => {
            if (mutationLock.current) {
                return null;
            }

            mutationLock.current = true;

            setSubmitting(true);
            setError("");
            setMessage("");

            try {
                const response = await request();

                if (!response.success) {
                    throw new Error(response.message);
                }

                if (refresh) {
                    await refresh();
                }

                setMessage(response.message);

                return response.data;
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

    const refreshWorkflow = useCallback(
        async (id: string) => {
            await fetchWorkflows(currentFilters.current);

            if (currentWorkflowId.current === id) {
                await fetchWorkflow(id);
            }
        },
        [fetchWorkflows, fetchWorkflow],
    );

    const createWorkflow = useCallback(
        (payload: CreateWelfareWorkflowDto) =>
            executeMutation(
                () =>
                    welfareWorkflowService.create(
                        payload,
                    ),
                () =>
                    fetchWorkflows({
                        ...currentFilters.current,
                        page: 1,
                    }),
            ),
        [executeMutation, fetchWorkflows],
    );

    const updateWorkflow = useCallback(
        async (
            id: string,
            payload: UpdateWelfareWorkflowDto,
        ) => {
            const result = await executeMutation(
                () =>
                    welfareWorkflowService.update(
                        id,
                        payload,
                    ),
                () => refreshWorkflow(id),
            );

            return result !== null;
        },
        [executeMutation, refreshWorkflow],
    );

    const activateWorkflow = useCallback(
        async (id: string) => {
            const result = await executeMutation(
                () =>
                    welfareWorkflowService.activate(id),
                () => refreshWorkflow(id),
            );

            return result !== null;
        },
        [executeMutation, refreshWorkflow],
    );

    const deactivateWorkflow = useCallback(
        async (id: string) => {
            const result = await executeMutation(
                () =>
                    welfareWorkflowService.deactivate(
                        id,
                    ),
                () => refreshWorkflow(id),
            );

            return result !== null;
        },
        [executeMutation, refreshWorkflow],
    );

    const createVersion = useCallback(
        (
            workflowId: string,
            payload: CreateWelfareWorkflowVersionDto,
        ) =>
            executeMutation(
                () =>
                    welfareWorkflowVersionService.createDraft(
                        workflowId,
                        payload,
                    ),
                async () => {
                    await fetchVersions(workflowId, {
                        ...currentVersionFilters.current,
                        page: 1,
                    });

                    await refreshWorkflow(workflowId);
                },
            ),
        [
            executeMutation,
            fetchVersions,
            refreshWorkflow,
        ],
    );

    return (
        <WelfareWorkflowContext.Provider
            value={{
                workflows,
                selectedWorkflow,
                versions,

                pagination,
                versionPagination,

                loading,
                detailLoading,
                versionsLoading,
                submitting,

                message,
                error,

                fetchWorkflows,
                fetchWorkflow,
                fetchWorkflowByCode,
                fetchVersions,

                createWorkflow,
                updateWorkflow,
                activateWorkflow,
                deactivateWorkflow,
                createVersion,

                clearMessage,
                clearSelectedWorkflow,
            }}
        >
            {children}
        </WelfareWorkflowContext.Provider>
    );
}