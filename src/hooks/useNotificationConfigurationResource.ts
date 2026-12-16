import {
    useCallback,
    useEffect,
    useRef,
    useState,
} from "react";

import { getApiError } from "../utils/apiError";

import type {
    NotificationResponse,
} from "../types/NotificationType";

import {
    unwrapConfiguration,
} from "../utils/notificationTriggerUtils";

export function useNotificationConfigurationResource<T>() {
    const [data, setData] =
        useState<T | null>(null);

    const [loading, setLoading] =
        useState(false);

    const [submitting, setSubmitting] =
        useState(false);

    const [message, setMessage] =
        useState<string | null>(null);

    const [error, setError] =
        useState<string | null>(null);

    const requestId = useRef(0);

    const mounted = useRef(false);

    const mutationLock = useRef(false);

    useEffect(() => {
        mounted.current = true;

        return () => {
            mounted.current = false;
            requestId.current++;
        };
    }, []);

    const load = useCallback(
        async (
            request: () => Promise<NotificationResponse<T>>,
        ): Promise<T | null> => {
            const id = ++requestId.current;

            setLoading(true);
            setError(null);

            try {
                const result =
                    unwrapConfiguration(await request());

                if (
                    mounted.current &&
                    id === requestId.current
                ) {
                    setData(result);

                    return result;
                }

                return null;
            } catch (exception) {
                if (
                    mounted.current &&
                    id === requestId.current
                ) {
                    setData(null);

                    setError(
                        getApiError(exception).message,
                    );
                }

                return null;
            } finally {
                if (
                    mounted.current &&
                    id === requestId.current
                ) {
                    setLoading(false);
                }
            }
        },
        [],
    );

    const mutate = useCallback(
        async <R,>(
            request: () => Promise<NotificationResponse<R>>,
        ): Promise<R | null> => {
            if (mutationLock.current) {
                return null;
            }

            mutationLock.current = true;

            setSubmitting(true);
            setMessage(null);
            setError(null);

            try {
                const response = await request();

                const result =
                    unwrapConfiguration(response);

                if (mounted.current) {
                    setMessage(response.message);

                    return result;
                }

                return null;
            } catch (exception) {
                if (mounted.current) {
                    setError(
                        getApiError(exception).message,
                    );
                }

                return null;
            } finally {
                mutationLock.current = false;

                if (mounted.current) {
                    setSubmitting(false);
                }
            }
        },
        [],
    );

    const clearMessage = useCallback(() => {
        setMessage(null);
        setError(null);
    }, []);

    const reset = useCallback(() => {
        requestId.current++;

        setData(null);
        setLoading(false);
        setMessage(null);
        setError(null);
    }, []);

    return {
        data,
        loading,
        submitting,
        message,
        error,

        load,
        mutate,
        clearMessage,
        reset,
    };
}