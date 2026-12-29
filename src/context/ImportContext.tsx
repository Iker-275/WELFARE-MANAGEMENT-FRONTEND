import {
    createContext,
    type ReactNode,
    useCallback,
    useState,
} from "react";

import importService from "../api/ImportApi";

import type {
    ImportDetails,
    ImportJob,
    ImportPreview,
    ImportPreviewPayload,
    ImportRowError,
} from "../types/ImportTypes";

import type {
    FeedbackType,
} from "../components/customComponents/AlertMessage";

import { useOperationMessage } from "../hooks/useOperationMessage";

import {
    resolveImportFeedbackType,
} from "../config/importFeedbackPolicy";

import { getApiError } from "../utils/apiError";

interface ImportContextType {

    imports: ImportJob[];

    selectedImport: ImportDetails | null;

    preview: ImportPreview | null;

    errors: ImportRowError[];

    loading: boolean;

    message: string;

    messageType: FeedbackType;

    previewImport: (
        payload: ImportPreviewPayload,
    ) => Promise<boolean>;

    executeImport: (
        importId: string,
    ) => Promise<boolean>;

    fetchImports: () => Promise<boolean>;

    fetchImport: (
        importId: string,
    ) => Promise<ImportDetails | null>;

    fetchImportErrors: (
        importId: string,
    ) => Promise<boolean>;

    clearPreview: () => void;

    clearMessage: () => void;

    setMessage: (
        message: string,
        type?: FeedbackType,
    ) => void;
}

export const ImportContext =
    createContext<ImportContextType | undefined>(
        undefined,
    );

interface ImportProviderProps {
    children: ReactNode;
}

export const ImportProvider = ({
    children,
}: ImportProviderProps) => {

    const [imports, setImports] =
        useState<ImportJob[]>([]);

    const [selectedImport, setSelectedImport] =
        useState<ImportDetails | null>(null);

    const [preview, setPreview] =
        useState<ImportPreview | null>(null);

    const [errors, setErrors] =
        useState<ImportRowError[]>([]);

    const [loading, setLoading] =
        useState(false);

    const {
        message,
        messageType,
        setMessage,
        clearMessage,
    } = useOperationMessage("");

    // ==================================================
    // PREVIEW IMPORT
    // ==================================================

    const previewImport = useCallback(
        async (
            payload: ImportPreviewPayload,
        ): Promise<boolean> => {

            setLoading(true);

            clearMessage();

            setErrors([]);
            setPreview(null);
            setSelectedImport(null);

            try {

                const response =
                    await importService.preview(payload);

                if (!response.success) {

                    setMessage(
                        response.message ||
                        "Import preview failed.",
                        "error",
                    );

                    return false;
                }

                const {
                    preview: importPreview,
                    importJob,
                } = response.data;

                const summary =
                    importPreview.summary;

                setPreview(importPreview);

                setSelectedImport({
                    ...importJob,
                    rows: importPreview.rows,
                });

                const feedbackType =
                    resolveImportFeedbackType({
                        success: true,
                        phase: "preview",
                        failedCount: summary.invalidRows,
                        successfulCount: summary.validRows,
                        warningCount: summary.ready ? 0 : 1,
                    });

                const previewMessage =
                    summary.ready
                        ? `Import preview ready. ${summary.validRows} valid records.`
                        : `Import preview requires review. ${summary.validRows} valid records and ${summary.invalidRows} invalid records.`;

                setMessage(
                    previewMessage,
                    feedbackType,
                );

                return true;

            } catch (error) {

                setMessage(
                    getApiError(error).message,
                    "error",
                );

                return false;

            } finally {

                setLoading(false);
            }
        },
        [clearMessage, setMessage],
    );

    // ==================================================
    // EXECUTE IMPORT
    // ==================================================

    const executeImport = useCallback(
        async (
            importId: string,
        ): Promise<boolean> => {

            setLoading(true);
            clearMessage();

            try {

                const response =
                    await importService.execute(importId);

                if (!response.success) {

                    setMessage(
                        response.message ||
                        "Import execution failed.",
                        "error",
                    );

                    return false;
                }

                const job = response.data;

                // Refresh the selected job without
                // discarding its existing row details.

                setSelectedImport((current) => {

                    if (!current || current.id !== job.id) {
                        return current;
                    }

                    return {
                        ...current,
                        ...job,
                    };
                });

                setImports((current) =>
                    current.map((item) =>
                        item.id === job.id
                            ? job
                            : item,
                    ),
                );

                // A failed job is not a successful import,
                // even when the HTTP request succeeds.

                if (job.status === "FAILED") {

                    setMessage(
                        job.errorMessage ||
                        `Import failed. ${job.successfulRows} records imported and ${job.failedRows} records failed.`,
                        "error",
                    );

                    return false;
                }

                // An accepted or processing job is
                // not yet a completed import.

                if (job.status !== "COMPLETED") {

                    setMessage(
                        response.message ||
                        "Import accepted. Processing is not yet complete.",
                        "info",
                    );

                    return true;
                }

                const feedbackType =
                    resolveImportFeedbackType({
                        success: true,
                        phase: "execution",
                        successfulCount: job.successfulRows,
                        failedCount: job.failedRows,
                    });

                setMessage(
                    `Import completed. ${job.successfulRows} records imported successfully and ${job.failedRows} records failed.`,
                    feedbackType,
                );

                return feedbackType !== "error";

            } catch (error) {

                setMessage(
                    getApiError(error).message,
                    "error",
                );

                return false;

            } finally {

                setLoading(false);
            }
        },
        [clearMessage, setMessage],
    );

    // ==================================================
    // FETCH IMPORTS
    // ==================================================

    const fetchImports = useCallback(
        async (): Promise<boolean> => {

            setLoading(true);

            try {

                const response =
                    await importService.getAll();

                if (!response.success) {

                    setMessage(
                        response.message ||
                        "Failed to retrieve imports.",
                        "error",
                    );

                    return false;
                }

                setImports(response.data);

                return true;

            } catch (error) {

                setMessage(
                    getApiError(error).message,
                    "error",
                );

                return false;

            } finally {

                setLoading(false);
            }
        },
        [setMessage],
    );

    // ==================================================
    // FETCH SINGLE IMPORT
    // ==================================================

    const fetchImport = useCallback(
        async (
            importId: string,
        ): Promise<ImportDetails | null> => {

            setLoading(true);
            setSelectedImport(null);

            try {

                const response =
                    await importService.getById(importId);

                if (!response.success) {

                    setMessage(
                        response.message ||
                        "Failed to retrieve import.",
                        "error",
                    );

                    return null;
                }

                setSelectedImport(response.data);

                return response.data;

            } catch (error) {

                setMessage(
                    getApiError(error).message,
                    "error",
                );

                return null;

            } finally {

                setLoading(false);
            }
        },
        [setMessage],
    );

    // ==================================================
    // FETCH IMPORT ERRORS
    // ==================================================

    const fetchImportErrors = useCallback(
        async (
            importId: string,
        ): Promise<boolean> => {

            setLoading(true);
            setErrors([]);

            try {

                const response =
                    await importService.getErrors(importId);

                if (!response.success) {

                    setMessage(
                        response.message ||
                        "Failed to retrieve import errors.",
                        "error",
                    );

                    return false;
                }

                setErrors(response.data);

                return true;

            } catch (error) {

                setMessage(
                    getApiError(error).message,
                    "error",
                );

                return false;

            } finally {

                setLoading(false);
            }
        },
        [setMessage],
    );

    // ==================================================
    // CLEAR PREVIEW
    // ==================================================

    const clearPreview = useCallback(() => {

        setPreview(null);
        setSelectedImport(null);
        setErrors([]);

        clearMessage();

    }, [clearMessage]);

    return (
        <ImportContext.Provider
            value={{
                imports,

                selectedImport,

                preview,

                errors,

                loading,

                message,
                messageType,

                previewImport,
                executeImport,

                fetchImports,
                fetchImport,
                fetchImportErrors,

                clearPreview,
                clearMessage,
                setMessage,
            }}
        >
            {children}
        </ImportContext.Provider>
    );
};

export default ImportProvider;