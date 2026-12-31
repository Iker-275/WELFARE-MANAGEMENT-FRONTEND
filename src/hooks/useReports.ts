import {
    useCallback,
    useEffect,
    useState,
} from "react";

import reportService, {
    getReportError,
} from "../api/ReportApi";

import type {
    ReportCatalogue,
} from "../types/ReportTypes";

export function useReports(
    enabled = true,
) {
    const [catalogue, setCatalogue] =
        useState<ReportCatalogue | null>(null);

    const [loading, setLoading] =
        useState(enabled);

    const [error, setError] =
        useState<string | null>(null);

    const [revision, setRevision] =
        useState(0);

    const reload = useCallback(() => {
        setRevision((current) => current + 1);
    }, []);

    useEffect(() => {
        if (!enabled) {
            setCatalogue(null);
            setLoading(false);
            setError(null);
            return;
        }

        const controller =
            new AbortController();

        setLoading(true);
        setError(null);
        setCatalogue(null);

        async function load() {
            try {
                const result =
                    await reportService.getDefinitions(
                        controller.signal,
                    );

                if (!controller.signal.aborted) {
                    setCatalogue(result);
                }
            } catch (error) {
                const message =
                    await getReportError(error);

                if (!controller.signal.aborted) {
                    setError(message);
                }
            } finally {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        }

        void load();

        return () => {
            controller.abort();
        };
    }, [enabled, revision]);

    return {
        catalogue,
        definitions: catalogue?.items ?? [],
        capabilities: catalogue?.capabilities,
        loading,
        error,
        reload,
    };
}