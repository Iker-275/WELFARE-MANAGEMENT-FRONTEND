import {
    useCallback,
    useEffect,
    useRef,
    useState,
} from "react";

import {
    getApiError,
} from "../utils/apiError";

interface ResourceResponse<T> {
    success: boolean;
    message?: string;
    data: T;
}

export function useMeetingResource<T>(
    loader: () => Promise<ResourceResponse<T>>,
    enabled = true,
) {
    const [data, setData] =
        useState<T | null>(null);

    const [loading, setLoading] =
        useState(enabled);

    const [submitting, setSubmitting] =
        useState(false);

    const [error, setError] =
        useState("");

    const [message, setMessage] =
        useState("");

    const requestId = useRef(0);
    const mutationLock = useRef(false);
    const mounted = useRef(false);

    useEffect(() => {
        mounted.current = true;

        return () => {
            mounted.current = false;
            requestId.current++;
        };
    }, []);

    const refresh = useCallback(
        async (): Promise<boolean> => {
            if (!enabled) {
                return false;
            }

            const current =
                ++requestId.current;

            setLoading(true);
            setError("");

            try {
                const response =
                    await loader();

                if (
                    !mounted.current ||
                    current !== requestId.current
                ) {
                    return false;
                }

                if (!response.success) {
                    throw new Error(
                        response.message ||
                        "Unable to load information.",
                    );
                }

                setData(response.data);

                return true;
            } catch (error) {
                if (
                    mounted.current &&
                    current === requestId.current
                ) {
                    setError(
                        getApiError(error).message,
                    );
                }

                return false;
            } finally {
                if (
                    mounted.current &&
                    current === requestId.current
                ) {
                    setLoading(false);
                }
            }
        },
        [loader, enabled],
    );

    useEffect(() => {
        setData(null);
        setMessage("");
        setError("");

        if (enabled) {
            void refresh();
        } else {
            setLoading(false);
        }

        return () => {
            requestId.current++;
        };
    }, [refresh, enabled]);

    const mutate = useCallback(
        async (
            operation: () => Promise<{
                success: boolean;
                message?: string;
            }>,
        ): Promise<boolean> => {
            if (
                !enabled ||
                mutationLock.current
            ) {
                return false;
            }

            mutationLock.current = true;

            setSubmitting(true);
            setError("");
            setMessage("");

            try {
                const response =
                    await operation();

                if (!response.success) {
                    throw new Error(
                        response.message ||
                        "Operation failed.",
                    );
                }

                if (mounted.current) {
                    await refresh();

                    setMessage(
                        response.message ||
                        "Changes saved successfully.",
                    );
                }

                return true;
            } catch (error) {
                if (mounted.current) {
                    setError(
                        getApiError(error).message,
                    );
                }

                return false;
            } finally {
                mutationLock.current = false;

                if (mounted.current) {
                    setSubmitting(false);
                }
            }
        },
        [refresh, enabled],
    );

    return {
        data,
        loading,
        submitting,
        error,
        message,
        refresh,
        mutate,
        setError,
        setMessage,
    };
}