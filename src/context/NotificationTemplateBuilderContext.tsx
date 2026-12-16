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
    NotificationTemplateVersion,
    NotificationTemplatePreview,
    TemplateResponse,
    TemplateChannel,
    UpdateTemplateVersionDto,
    CloneTemplateVersionDto,
    ConfigureTemplateChannelDto,
    ConfigureTemplateVariableDto,
    PreviewTemplateDto,
} from "../types/NotificationTemplateType";

interface TemplateBuilderContextValue {
    version: NotificationTemplateVersion | null;
    preview: NotificationTemplatePreview | null;

    loading: boolean;
    submitting: boolean;
    previewLoading: boolean;

    canEdit: boolean;

    message: string | null;
    error: string | null;
    previewError: string | null;

    fetchVersion: (
        templateId: string,
        versionId: string,
    ) => Promise<NotificationTemplateVersion | null>;

    updateVersion: (
        payload: UpdateTemplateVersionDto,
    ) => Promise<boolean>;

    cloneVersion: (
        payload?: CloneTemplateVersionDto,
    ) => Promise<NotificationTemplateVersion | null>;

    publishVersion: () => Promise<boolean>;

    retireVersion: () => Promise<boolean>;

    configureChannel: (
        channel: TemplateChannel,
        payload: ConfigureTemplateChannelDto,
    ) => Promise<boolean>;

    removeChannel: (
        channel: TemplateChannel,
    ) => Promise<boolean>;

    configureVariable: (
        key: string,
        payload: ConfigureTemplateVariableDto,
    ) => Promise<boolean>;

    removeVariable: (
        key: string,
    ) => Promise<boolean>;

    previewTemplate: (
        payload: PreviewTemplateDto,
    ) => Promise<boolean>;

    clearPreview: () => void;
    clearMessage: () => void;
    resetBuilder: () => void;
}

export const NotificationTemplateBuilderContext =
    createContext<TemplateBuilderContextValue | undefined>(
        undefined,
    );

interface VersionIdentity {
    templateId: string;
    versionId: string;
}

export function NotificationTemplateBuilderProvider({
    children,
}: {
    children: ReactNode;
}) {
    const [version, setVersion] =
        useState<NotificationTemplateVersion | null>(null);

    const [preview, setPreview] =
        useState<NotificationTemplatePreview | null>(null);

    const [loading, setLoading] =
        useState(false);

    const [submitting, setSubmitting] =
        useState(false);

    const [previewLoading, setPreviewLoading] =
        useState(false);

    const [message, setMessage] =
        useState<string | null>(null);

    const [error, setError] =
        useState<string | null>(null);

    const [previewError, setPreviewError] =
        useState<string | null>(null);

    const activeVersion =
        useRef<VersionIdentity | null>(null);

    const currentVersion =
        useRef<NotificationTemplateVersion | null>(null);

    const detailRequest = useRef(0);
    const previewRequest = useRef(0);

    const mutationLock = useRef(false);

    const isCurrentVersion = useCallback((
        identity: VersionIdentity,
    ) => {
        return (
            activeVersion.current?.templateId ===
                identity.templateId &&
            activeVersion.current?.versionId ===
                identity.versionId
        );
    }, []);

    const clearMessage = useCallback(() => {
        setMessage(null);
        setError(null);
    }, []);

    const clearPreview = useCallback(() => {
        previewRequest.current++;

        setPreview(null);
        setPreviewError(null);
        setPreviewLoading(false);
    }, []);

    const resetBuilder = useCallback(() => {
        detailRequest.current++;

        activeVersion.current = null;
        currentVersion.current = null;

        setVersion(null);
        setLoading(false);

        clearPreview();
        clearMessage();
    }, [clearPreview, clearMessage]);

    const fetchVersion = useCallback(async (
        templateId: string,
        versionId: string,
    ): Promise<NotificationTemplateVersion | null> => {
        const requestId = ++detailRequest.current;

        const identity = {
            templateId,
            versionId,
        };

        const changed = !isCurrentVersion(identity);

        activeVersion.current = identity;

        if (changed) {
            currentVersion.current = null;
            setVersion(null);
        }

        clearPreview();

        setLoading(true);
        setError(null);

        try {
            const response =
                await notificationTemplateService.getVersion(
                    templateId,
                    versionId,
                );

            if (!response.success) {
                throw new Error(response.message);
            }

            if (
                requestId !== detailRequest.current ||
                !isCurrentVersion(identity)
            ) {
                return null;
            }

            currentVersion.current = response.data;

            setVersion(response.data);

            return response.data;
        } catch (exception) {
            if (requestId === detailRequest.current) {
                currentVersion.current = null;

                setVersion(null);
                setError(getApiError(exception).message);
            }

            return null;
        } finally {
            if (requestId === detailRequest.current) {
                setLoading(false);
            }
        }
    }, [clearPreview, isCurrentVersion]);

    const mutate = useCallback(async <T,>(
        operation: (
            identity: VersionIdentity,
        ) => Promise<TemplateResponse<T>>,

        allowedStatuses?: string[],

        refresh = true,
    ): Promise<{ data: T } | null> => {
        const identity = activeVersion.current;

        const selected = currentVersion.current;

        if (
            !identity ||
            !selected ||
            mutationLock.current
        ) {
            return null;
        }

        if (
            allowedStatuses &&
            !allowedStatuses.includes(selected.status)
        ) {
            setError(
                "This operation is not allowed for the current version status.",
            );

            return null;
        }

        mutationLock.current = true;

        setSubmitting(true);
        setMessage(null);
        setError(null);

        clearPreview();

        try {
            const response = await operation(identity);

            if (!response.success) {
                throw new Error(response.message);
            }

            if (isCurrentVersion(identity)) {
                setMessage(response.message);

                if (refresh) {
                    await fetchVersion(
                        identity.templateId,
                        identity.versionId,
                    );
                }
            }

            return {
                data: response.data,
            };
        } catch (exception) {
            if (isCurrentVersion(identity)) {
                setError(getApiError(exception).message);
            }

            return null;
        } finally {
            mutationLock.current = false;
            setSubmitting(false);
        }
    }, [
        clearPreview,
        fetchVersion,
        isCurrentVersion,
    ]);

    const updateVersion = useCallback(async (
        payload: UpdateTemplateVersionDto,
    ): Promise<boolean> => {
        const result = await mutate(
            ({ templateId, versionId }) =>
                notificationTemplateService.updateVersion(
                    templateId,
                    versionId,
                    payload,
                ),
            ["DRAFT"],
        );

        return result !== null;
    }, [mutate]);

    const cloneVersion = useCallback(async (
        payload: CloneTemplateVersionDto = {},
    ): Promise<NotificationTemplateVersion | null> => {
        const result = await mutate(
            ({ templateId, versionId }) =>
                notificationTemplateService.cloneVersion(
                    templateId,
                    versionId,
                    payload,
                ),
            undefined,
            false,
        );

        return result?.data ?? null;
    }, [mutate]);

    const publishVersion = useCallback(async (
    ): Promise<boolean> => {
        const result = await mutate(
            ({ templateId, versionId }) =>
                notificationTemplateService.publishVersion(
                    templateId,
                    versionId,
                ),
            ["DRAFT"],
        );

        return result !== null;
    }, [mutate]);

    const retireVersion = useCallback(async (
    ): Promise<boolean> => {
        const result = await mutate(
            ({ templateId, versionId }) =>
                notificationTemplateService.retireVersion(
                    templateId,
                    versionId,
                ),
            ["PUBLISHED"],
        );

        return result !== null;
    }, [mutate]);

    const configureChannel = useCallback(async (
        channel: TemplateChannel,
        payload: ConfigureTemplateChannelDto,
    ): Promise<boolean> => {
        const result = await mutate(
            ({ templateId, versionId }) =>
                notificationTemplateService.configureChannel(
                    templateId,
                    versionId,
                    channel,
                    payload,
                ),
            ["DRAFT"],
        );

        return result !== null;
    }, [mutate]);

    const removeChannel = useCallback(async (
        channel: TemplateChannel,
    ): Promise<boolean> => {
        const result = await mutate(
            ({ templateId, versionId }) =>
                notificationTemplateService.removeChannel(
                    templateId,
                    versionId,
                    channel,
                ),
            ["DRAFT"],
        );

        return result !== null;
    }, [mutate]);

    const configureVariable = useCallback(async (
        key: string,
        payload: ConfigureTemplateVariableDto,
    ): Promise<boolean> => {
        const result = await mutate(
            ({ templateId, versionId }) =>
                notificationTemplateService.configureVariable(
                    templateId,
                    versionId,
                    key,
                    payload,
                ),
            ["DRAFT"],
        );

        return result !== null;
    }, [mutate]);

    const removeVariable = useCallback(async (
        key: string,
    ): Promise<boolean> => {
        const result = await mutate(
            ({ templateId, versionId }) =>
                notificationTemplateService.removeVariable(
                    templateId,
                    versionId,
                    key,
                ),
            ["DRAFT"],
        );

        return result !== null;
    }, [mutate]);

    const previewTemplate = useCallback(async (
        payload: PreviewTemplateDto,
    ): Promise<boolean> => {
        const identity = activeVersion.current;

        if (
            !identity ||
            !currentVersion.current ||
            mutationLock.current
        ) {
            return false;
        }

        const requestId = ++previewRequest.current;

        setPreview(null);
        setPreviewError(null);
        setPreviewLoading(true);

        try {
            const response =
                await notificationTemplateService.previewTemplate(
                    identity.templateId,
                    identity.versionId,
                    payload,
                );

            if (!response.success) {
                throw new Error(response.message);
            }

            if (
                requestId !== previewRequest.current ||
                !isCurrentVersion(identity)
            ) {
                return false;
            }

            setPreview(response.data);

            return true;
        } catch (exception) {
            if (
                requestId === previewRequest.current &&
                isCurrentVersion(identity)
            ) {
                setPreviewError(
                    getApiError(exception).message,
                );
            }

            return false;
        } finally {
            if (requestId === previewRequest.current) {
                setPreviewLoading(false);
            }
        }
    }, [isCurrentVersion]);

    return (
        <NotificationTemplateBuilderContext.Provider
            value={{
                version,
                preview,

                loading,
                submitting,
                previewLoading,

                canEdit: version?.status === "DRAFT",

                message,
                error,
                previewError,

                fetchVersion,
                updateVersion,
                cloneVersion,
                publishVersion,
                retireVersion,

                configureChannel,
                removeChannel,

                configureVariable,
                removeVariable,

                previewTemplate,

                clearPreview,
                clearMessage,
                resetBuilder,
            }}
        >
            {children}
        </NotificationTemplateBuilderContext.Provider>
    );
}