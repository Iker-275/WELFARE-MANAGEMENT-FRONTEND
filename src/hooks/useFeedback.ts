import {
    useCallback,
    useState,
} from "react";

import type {
    FeedbackType,
} from "../components/customComponents/AlertMessage";

export interface FeedbackState {
    message: string;
    type: FeedbackType;
}

export function useFeedback() {

    const [feedback, setFeedback] =
        useState<FeedbackState | null>(null);

    const clearFeedback = useCallback(() => {
        setFeedback(null);
    }, []);

    const showFeedback = useCallback(
        (
            message: string,
            type: FeedbackType,
        ) => {

            if (!message.trim()) {
                setFeedback(null);
                return;
            }

            setFeedback({
                message,
                type,
            });
        },
        [],
    );

    const showSuccess = useCallback(
        (message: string) =>
            showFeedback(message, "success"),
        [showFeedback],
    );

    const showError = useCallback(
        (message: string) =>
            showFeedback(message, "error"),
        [showFeedback],
    );

    const showWarning = useCallback(
        (message: string) =>
            showFeedback(message, "warning"),
        [showFeedback],
    );

    const showInfo = useCallback(
        (message: string) =>
            showFeedback(message, "info"),
        [showFeedback],
    );

    return {
        feedback,

        message: feedback?.message ?? "",

        messageType: feedback?.type ?? "info",

        showFeedback,
        showSuccess,
        showError,
        showWarning,
        showInfo,
        clearFeedback,
    };
}