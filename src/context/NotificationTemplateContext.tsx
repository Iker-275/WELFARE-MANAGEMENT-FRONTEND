import {
    createContext,
    useCallback,
    useRef,
    useState,
    type ReactNode,
} from "react";

import notificationTemplateService from
    "../api/NotificationTemplateApi";

import { getApiError } from "../utils/apiError";

import type {
    NotificationTemplate,
    NotificationTemplateVersion,
    NotificationTemplateHistory,

    NotificationTemplateFilters,
    TemplatePagination,
    TemplatePaginationFilters,
    TemplatePaginatedData,
    TemplateResponse,

    CreateNotificationTemplateDto,
    UpdateNotificationTemplateDto,
    CreateTemplateVersionDto,
} from "../types/NotificationTemplateType";

interface ListState<T> {
    data: T[];
    pagination: TemplatePagination;
    loading: boolean;
    error: string | null;
}

function emptyList<T>(): ListState<T> {
    return {
        data: [],
        pagination: {
            page: 1,
            limit: 20,
            total: 0,
            totalPages: 0,
        },
        loading: false,
        error: null,
    };
}

function listResult<T>(
    result: TemplatePaginatedData<T>,
): ListState<T> {
    return {
        data: result.data,
        pagination: {
            page: result.page,
            limit: result.limit,
            total: result.total,
            totalPages: result.totalPages,
        },
        loading: false,
        error: null,
    };
}

interface NotificationTemplateContextValue {
    templates: ListState<NotificationTemplate>;

    selectedTemplate: NotificationTemplate | null;

    versions: NotificationTemplateVersion[];

    history: ListState<NotificationTemplateHistory>;

    detailLoading: boolean;
    versionsLoading: boolean;
    versionsError: string | null;

    submitting: boolean;

    message: string | null;
    error: string | null;

    fetchTemplates: (
        filters?: NotificationTemplateFilters,
    ) => Promise<boolean>;

    fetchTemplate: (
        templateId: string,
    ) => Promise<NotificationTemplate | null>;

    fetchVersions: (
        templateId: string,
    ) => Promise<boolean>;

    fetchHistory: (
        templateId: string,
        filters?: TemplatePaginationFilters,
    ) => Promise<boolean>;

    createTemplate: (
        payload: CreateNotificationTemplateDto,
    ) => Promise<NotificationTemplate | null>;

    updateTemplate: (
        templateId: string,
        payload: UpdateNotificationTemplateDto,
    ) => Promise<boolean>;

    activateTemplate: (
        templateId: string,
    ) => Promise<boolean>;

    deactivateTemplate: (
        templateId: string,
    ) => Promise<boolean>;

    createVersion: (
        templateId: string,
        payload: CreateTemplateVersionDto,
    ) => Promise<NotificationTemplateVersion | null>;

    clearMessage: () => void;
}

export const NotificationTemplateContext =
    createContext<NotificationTemplateContextValue | undefined>(
        undefined,
    );

export function NotificationTemplateProvider({
    children,
}: {
    children: ReactNode;
}) {
    const [templates, setTemplates] =
        useState<ListState<NotificationTemplate>>(
            emptyList,
        );

    const [selectedTemplate, setSelectedTemplate] =
        useState<NotificationTemplate | null>(null);

    const [versions, setVersions] =
        useState<NotificationTemplateVersion[]>([]);

    const [history, setHistory] =
        useState<ListState<NotificationTemplateHistory>>(
            emptyList,
        );

    const [detailLoading, setDetailLoading] =
        useState(false);

    const [versionsLoading, setVersionsLoading] =
        useState(false);

    const [versionsError, setVersionsError] =
        useState<string | null>(null);

    const [submitting, setSubmitting] =
        useState(false);

    const [message, setMessage] =
        useState<string | null>(null);

    const [error, setError] =
        useState<string | null>(null);

    const listRequest = useRef(0);
    const detailRequest = useRef(0);
    const versionRequest = useRef(0);
    const historyRequest = useRef(0);

    const mutationLock = useRef(false);

    const listLoaded = useRef(false);

    const currentFilters =
        useRef<NotificationTemplateFilters>({
            page: 1,
            limit: 20,
        });

    const activeTemplateId =
        useRef<string | null>(null);

    const clearMessage = useCallback(() => {
        setMessage(null);
        setError(null);
    }, []);

    const fetchTemplates = useCallback(async (
        filters: NotificationTemplateFilters = {},
    ): Promise<boolean> => {
        const requestId = ++listRequest.current;

        currentFilters.current = filters;
        listLoaded.current = true;

        setTemplates((previous) => ({
            ...previous,
            loading: true,
            error: null,
        }));

        try {
            const response =
                await notificationTemplateService.getTemplates(
                    filters,
                );

            if (!response.success) {
                throw new Error(response.message);
            }

            if (requestId !== listRequest.current) {
                return false;
            }

            setTemplates(listResult(response.data));

            return true;
        } catch (exception) {
            if (requestId === listRequest.current) {
                setTemplates((previous) => ({
                    ...previous,
                    loading: false,
                    error: getApiError(exception).message,
                }));
            }

            return false;
        }
    }, []);

    const fetchTemplate = useCallback(async (
        templateId: string,
    ): Promise<NotificationTemplate | null> => {
        const requestId = ++detailRequest.current;

        activeTemplateId.current = templateId;

        setDetailLoading(true);
        setError(null);

        setSelectedTemplate((previous) =>
            previous?.id === templateId
                ? previous
                : null,
        );

        try {
            const response =
                await notificationTemplateService.getTemplate(
                    templateId,
                );

            if (!response.success) {
                throw new Error(response.message);
            }

            if (requestId !== detailRequest.current) {
                return null;
            }

            setSelectedTemplate(response.data);

            return response.data;
        } catch (exception) {
            if (requestId === detailRequest.current) {
                setSelectedTemplate(null);
                setError(getApiError(exception).message);
            }

            return null;
        } finally {
            if (requestId === detailRequest.current) {
                setDetailLoading(false);
            }
        }
    }, []);

    const fetchVersions = useCallback(async (
        templateId: string,
    ): Promise<boolean> => {
        const requestId = ++versionRequest.current;

        setVersionsLoading(true);
        setVersionsError(null);

        setVersions((previous) =>
            previous.filter(
                (version) =>
                    version.templateId === templateId,
            ),
        );

        try {
            const response =
                await notificationTemplateService.getVersions(
                    templateId,
                );

            if (!response.success) {
                throw new Error(response.message);
            }

            if (requestId !== versionRequest.current) {
                return false;
            }

            setVersions(response.data);

            return true;
        } catch (exception) {
            if (requestId === versionRequest.current) {
                setVersions([]);
                setVersionsError(
                    getApiError(exception).message,
                );
            }

            return false;
        } finally {
            if (requestId === versionRequest.current) {
                setVersionsLoading(false);
            }
        }
    }, []);

    const fetchHistory = useCallback(async (
        templateId: string,
        filters: TemplatePaginationFilters = {},
    ): Promise<boolean> => {
        const requestId = ++historyRequest.current;

        setHistory({
            ...emptyList<NotificationTemplateHistory>(),
            loading: true,
        });

        try {
            const response =
                await notificationTemplateService.getTemplateHistory(
                    templateId,
                    filters,
                );

            if (!response.success) {
                throw new Error(response.message);
            }

            if (requestId !== historyRequest.current) {
                return false;
            }

            setHistory(listResult(response.data));

            return true;
        } catch (exception) {
            if (requestId === historyRequest.current) {
                setHistory({
                    ...emptyList<NotificationTemplateHistory>(),
                    error: getApiError(exception).message,
                });
            }

            return false;
        }
    }, []);

    const mutate = useCallback(async <T,>(
        operation: () => Promise<TemplateResponse<T>>,
        refresh?: (result: T) => Promise<unknown>,
    ): Promise<T | null> => {
        if (mutationLock.current) {
            return null;
        }

        mutationLock.current = true;

        setSubmitting(true);
        setMessage(null);
        setError(null);

        try {
            const response = await operation();

            if (!response.success) {
                throw new Error(response.message);
            }

            setMessage(response.message);

            if (refresh) {
                await refresh(response.data);
            }

            return response.data;
        } catch (exception) {
            setError(getApiError(exception).message);

            return null;
        } finally {
            mutationLock.current = false;
            setSubmitting(false);
        }
    }, []);

    const refreshTemplate = useCallback(async (
        templateId: string,
    ) => {
        const requests: Promise<unknown>[] = [];

        if (activeTemplateId.current === templateId) {
            requests.push(fetchTemplate(templateId));
        }

        if (listLoaded.current) {
            requests.push(
                fetchTemplates(currentFilters.current),
            );
        }

        await Promise.all(requests);
    }, [fetchTemplate, fetchTemplates]);

    const createTemplate = useCallback(async (
        payload: CreateNotificationTemplateDto,
    ) => {
        return mutate(
            () =>
                notificationTemplateService.createTemplate(
                    payload,
                ),
            async () => {
                if (listLoaded.current) {
                    await fetchTemplates({
                        ...currentFilters.current,
                        page: 1,
                    });
                }
            },
        );
    }, [mutate, fetchTemplates]);

    const updateTemplate = useCallback(async (
        templateId: string,
        payload: UpdateNotificationTemplateDto,
    ): Promise<boolean> => {
        const result = await mutate(
            () =>
                notificationTemplateService.updateTemplate(
                    templateId,
                    payload,
                ),
            () => refreshTemplate(templateId),
        );

        return result !== null;
    }, [mutate, refreshTemplate]);

    const activateTemplate = useCallback(async (
        templateId: string,
    ): Promise<boolean> => {
        const result = await mutate(
            () =>
                notificationTemplateService.activateTemplate(
                    templateId,
                ),
            () => refreshTemplate(templateId),
        );

        return result !== null;
    }, [mutate, refreshTemplate]);

    const deactivateTemplate = useCallback(async (
        templateId: string,
    ): Promise<boolean> => {
        const result = await mutate(
            () =>
                notificationTemplateService.deactivateTemplate(
                    templateId,
                ),
            () => refreshTemplate(templateId),
        );

        return result !== null;
    }, [mutate, refreshTemplate]);

    const createVersion = useCallback(async (
        templateId: string,
        payload: CreateTemplateVersionDto,
    ) => {
        return mutate(
            () =>
                notificationTemplateService.createVersion(
                    templateId,
                    payload,
                ),
            async () => {
                await Promise.all([
                    fetchVersions(templateId),
                    refreshTemplate(templateId),
                ]);
            },
        );
    }, [
        mutate,
        fetchVersions,
        refreshTemplate,
    ]);

    return (
        <NotificationTemplateContext.Provider
            value={{
                templates,
                selectedTemplate,
                versions,
                history,

                detailLoading,
                versionsLoading,
                versionsError,

                submitting,
                message,
                error,

                fetchTemplates,
                fetchTemplate,
                fetchVersions,
                fetchHistory,

                createTemplate,
                updateTemplate,
                activateTemplate,
                deactivateTemplate,
                createVersion,

                clearMessage,
            }}
        >
            {children}
        </NotificationTemplateContext.Provider>
    );
}