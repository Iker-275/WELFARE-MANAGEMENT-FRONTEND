import {
    useCallback,
    useState,
} from "react";

import type {
    FeedbackType,
} from "../components/customComponents/AlertMessage";

interface OperationMessage<T> {
    message: T;
    type: FeedbackType;
}

interface OperationResponse {
    success: boolean;
    message?: string | null;
}

export function useOperationMessage<
    T extends string | null
>(emptyValue: T) {

    const [state, setState] =
        useState<OperationMessage<T | string>>({
            message: emptyValue,
            type: "info",
        });

    const setMessage = useCallback(
        (
            message: T | string,
            type: FeedbackType = "info",
        ) => {
            setState({
                message,
                type: message ? type : "info",
            });
        },
        [],
    );

    const setSuccessMessage = useCallback(
        (message: string) => {
            setMessage(message, "success");
        },
        [setMessage],
    );

    const setErrorMessage = useCallback(
        (message: string) => {
            setMessage(message, "error");
        },
        [setMessage],
    );

    const setWarningMessage = useCallback(
        (message: string) => {
            setMessage(message, "warning");
        },
        [setMessage],
    );

    const setResponseMessage = useCallback(
        (
            response: OperationResponse,
            fallback = "",
        ) => {
            setMessage(
                response.message || fallback,
                response.success === true
                    ? "success"
                    : "error",
            );
        },
        [setMessage],
    );

    const clearMessage = useCallback(() => {
        setState({
            message: emptyValue,
            type: "info",
        });
    }, [emptyValue]);

    return {
        message: state.message,
        messageType: state.type,

        setMessage,
        setSuccessMessage,
        setErrorMessage,
        setWarningMessage,
        setResponseMessage,
        clearMessage,
    };
}