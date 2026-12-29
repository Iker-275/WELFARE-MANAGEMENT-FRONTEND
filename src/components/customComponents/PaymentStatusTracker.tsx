import {
    useEffect,
    useRef,
    useState,
} from "react";

import type {
    PaymentStatus,
} from "../../types/PaymentType";

import {
    usePayments,
} from "../../hooks/usePayments";

import {
    useOperationMessage,
} from "../../hooks/useOperationMessage";

import {
    resolvePaymentFeedbackType,
} from "../../config/paymentFeedbackPolicy";

import AlertMessage from "./AlertMessage";

// ======================================================
// PROPS
// ======================================================

interface PaymentStatusTrackerProps {
    paymentId: string;

    initialStatus: PaymentStatus;

    onStatusChange?: (
        status: PaymentStatus,
    ) => void;
}

// ======================================================
// CONFIGURATION
// ======================================================

const POLLING_INTERVAL = 5000;

const MAX_POLLING_ATTEMPTS = 20;

// ======================================================
// STATUS HELPERS
// ======================================================

const isPendingStatus = (
    status: PaymentStatus,
): boolean => {

    return (
        status === "INITIATED" ||
        status === "PENDING"
    );
};

const formatStatus = (
    status: PaymentStatus,
): string => {

    return status
        .replace(/_/g, " ")
        .toLowerCase()
        .replace(
            /\b\w/g,
            (character) =>
                character.toUpperCase(),
        );
};

const getStatusClasses = (
    status: PaymentStatus,
): string => {

    const classes: Record<string, string> = {

        INITIATED:
            "bg-blue-50 text-blue-700 dark:bg-blue-500/15 dark:text-blue-400",

        PENDING:
            "bg-blue-50 text-blue-700 dark:bg-blue-500/15 dark:text-blue-400",

        COMPLETED:
            "bg-green-50 text-green-700 dark:bg-green-500/15 dark:text-green-400",

        FAILED:
            "bg-red-50 text-red-700 dark:bg-red-500/15 dark:text-red-400",

        CANCELLED:
            "bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-400",
    };

    return (
        classes[status] ??
        "bg-gray-100 text-gray-700 dark:bg-gray-500/15 dark:text-gray-400"
    );
};

const getProgressWidth = (
    status: PaymentStatus,
): string => {

    switch (status) {

        case "INITIATED":
            return "30%";

        case "PENDING":
            return "65%";

        case "COMPLETED":
        case "FAILED":
        case "CANCELLED":
            return "100%";

        default:
            return "65%";
    }
};

const getProgressClasses = (
    status: PaymentStatus,
): string => {

    const classes: Record<string, string> = {

        INITIATED: "bg-blue-500",

        PENDING: "bg-blue-500",

        COMPLETED: "bg-green-500",

        FAILED: "bg-red-500",

        CANCELLED: "bg-amber-500",
    };

    return classes[status] ?? "bg-gray-500";
};

const getStatusMessage = (
    status: PaymentStatus,
): string => {

    switch (status) {

        case "INITIATED":
            return "Payment request initiated.";

        case "PENDING":
            return "Waiting for payment confirmation.";

        case "COMPLETED":
            return "Payment completed successfully.";

        case "FAILED":
            return "Payment failed.";

        case "CANCELLED":
            return "Payment was cancelled.";

        default:
            return "Payment status updated.";
    }
};

// ======================================================
// COMPONENT
// ======================================================

const PaymentStatusTracker = ({
    paymentId,
    initialStatus,
    onStatusChange,
}: PaymentStatusTrackerProps) => {

    const {
        checkMpesaPaymentStatus,
    } = usePayments();

    const [status, setStatus] =
        useState<PaymentStatus>(
            initialStatus,
        );

    const [isPolling, setIsPolling] =
        useState(false);

    const [attempts, setAttempts] =
        useState(0);

    const [pollingRevision, setPollingRevision] =
        useState(0);

    const {
        message,
        messageType,
        setMessage,
        clearMessage,
    } = useOperationMessage("");

    // ==================================================
    // STABLE REFERENCES
    // ==================================================

    const initialStatusRef =
        useRef(initialStatus);

    const onStatusChangeRef =
        useRef(onStatusChange);

    const checkStatusRef =
        useRef(checkMpesaPaymentStatus);

    initialStatusRef.current =
        initialStatus;

    onStatusChangeRef.current =
        onStatusChange;

    checkStatusRef.current =
        checkMpesaPaymentStatus;

    // ==================================================
    // POLLING
    // ==================================================

    useEffect(() => {

        let active = true;

        let timeout:
            ReturnType<typeof setTimeout> |
            undefined;

        let attemptsMade = 0;

        const stopPolling = () => {

            if (!active) {
                return;
            }

            setIsPolling(false);

            if (timeout) {

                clearTimeout(timeout);

                timeout = undefined;
            }
        };

        const stopAtLimit = () => {

            stopPolling();

            setMessage(
                "Automatic status checks have stopped. " +
                "The payment outcome has not been confirmed. " +
                "Check the status again before initiating another payment.",
                "warning",
            );
        };

        const updateStatus = (
            newStatus: PaymentStatus,
        ) => {

            if (!active) {
                return;
            }

            setStatus(newStatus);

            onStatusChangeRef.current?.(
                newStatus,
            );
        };

        const scheduleNextCheck = () => {

            if (!active) {
                return;
            }

            if (
                attemptsMade >=
                MAX_POLLING_ATTEMPTS
            ) {

                stopAtLimit();

                return;
            }

            timeout = setTimeout(
                poll,
                POLLING_INTERVAL,
            );
        };

        async function poll() {

            if (!active) {
                return;
            }

            if (
                attemptsMade >=
                MAX_POLLING_ATTEMPTS
            ) {

                stopAtLimit();

                return;
            }

            attemptsMade += 1;

            setAttempts(attemptsMade);

            let result: Awaited<
                ReturnType<
                    typeof checkMpesaPaymentStatus
                >
            >;

            try {

                result =
                    await checkStatusRef.current(
                        paymentId,
                    );

            } catch {

                if (!active) {
                    return;
                }

                setMessage(
                    "Unable to retrieve payment status. Retrying...",
                    "warning",
                );

                scheduleNextCheck();

                return;
            }

            if (!active) {
                return;
            }

            if (!result) {

                setMessage(
                    "Unable to retrieve payment status. Retrying...",
                    "warning",
                );

                scheduleNextCheck();

                return;
            }

            updateStatus(result.status);

            if (
                isPendingStatus(result.status)
            ) {

                clearMessage();

                scheduleNextCheck();

                return;
            }

            // Terminal status: stop automatic checks.

            stopPolling();

            setMessage(
                getStatusMessage(result.status),

                resolvePaymentFeedbackType(
                    true,
                    result.status,
                ),
            );
        }

        // ==============================================
        // INITIALIZATION
        // ==============================================

        const startingStatus =
            initialStatusRef.current;

        setStatus(startingStatus);

        setAttempts(0);

        clearMessage();

        if (
            isPendingStatus(startingStatus)
        ) {

            setIsPolling(true);

            timeout = setTimeout(
                poll,
                POLLING_INTERVAL,
            );

        } else {

            setIsPolling(false);
        }

        return () => {

            active = false;

            if (timeout) {

                clearTimeout(timeout);
            }
        };

    }, [
        paymentId,
        pollingRevision,
        setMessage,
        clearMessage,
    ]);

    // ==================================================
    // MANUAL RETRY
    // ==================================================

    const handleRetry = () => {

        if (
            isPolling ||
            !isPendingStatus(status)
        ) {
            return;
        }

        clearMessage();

        setPollingRevision(
            (current) => current + 1,
        );
    };

    // ==================================================
    // RENDER
    // ==================================================

    return (

        <div className="
            rounded-xl border
            border-gray-200 bg-white p-5
            dark:border-gray-800
            dark:bg-white/[0.03]
        ">

            {/* HEADER */}

            <div className="
                flex flex-col gap-4
                sm:flex-row sm:items-center
                sm:justify-between
            ">

                <div>

                    <h3 className="
                        text-base font-semibold
                        text-gray-800
                        dark:text-white
                    ">
                        Payment Status
                    </h3>

                    <p className="
                        mt-1 text-sm
                        text-gray-500
                        dark:text-gray-400
                    ">

                        {isPolling
                            ? "Checking payment status automatically..."
                            : "Latest payment status"}

                    </p>

                </div>

                <span
                    className={`
                        inline-flex w-fit
                        rounded-full px-3 py-1.5
                        text-sm font-medium
                        ${getStatusClasses(status)}
                    `}
                >

                    {formatStatus(status)}

                </span>

            </div>

            {/* PROGRESS */}

            <div className="mt-5">

                <div className="
                    mb-2 flex items-center
                    justify-between text-sm
                ">

                    <span className="
                        text-gray-600
                        dark:text-gray-400
                    ">

                        {getStatusMessage(status)}

                    </span>

                    {isPolling && (

                        <span className="
                            text-gray-500
                            dark:text-gray-400
                        ">

                            {attempts}/
                            {MAX_POLLING_ATTEMPTS}

                        </span>

                    )}

                </div>

                <div className="
                    h-2 overflow-hidden
                    rounded-full bg-gray-100
                    dark:bg-gray-800
                ">

                    <div
                        className={`
                            h-full rounded-full
                            transition-all duration-700
                            ease-in-out
                            ${getProgressClasses(status)}
                            ${isPolling ? "animate-pulse" : ""}
                        `}

                        style={{
                            width:
                                getProgressWidth(status),
                        }}
                    />

                </div>

            </div>

            {/* OPERATION FEEDBACK */}

            <AlertMessage
                message={message}
                type={messageType}
                onDismiss={clearMessage}
                className="mt-4"
            />

            {/* POLLING INFORMATION */}

            {isPolling && (

                <p className="
                    mt-3 text-xs
                    text-gray-500
                    dark:text-gray-400
                ">

                    Please wait while we confirm your
                    payment. Avoid initiating another
                    payment for the same transaction.

                </p>

            )}

            {/* MANUAL STATUS RETRY */}

            {!isPolling &&
                isPendingStatus(status) && (

                    <div className="mt-4">

                        <button
                            type="button"

                            onClick={handleRetry}

                            className="
                                inline-flex items-center
                                justify-center gap-2
                                rounded-lg border
                                border-gray-300
                                px-4 py-2
                                text-sm font-medium
                                text-gray-700
                                transition-colors
                                hover:bg-gray-50
                                dark:border-gray-700
                                dark:text-gray-300
                                dark:hover:bg-gray-800
                            "
                        >

                            <svg
                                className="h-4 w-4"

                                viewBox="0 0 24 24"

                                fill="none"

                                stroke="currentColor"

                                strokeWidth="2"

                                strokeLinecap="round"

                                strokeLinejoin="round"

                                aria-hidden="true"
                            >

                                <path d="M20 11a8 8 0 1 0-2.3 5.7L21 13" />

                                <path d="M21 20v-7h-7" />

                            </svg>

                            Check Payment Status

                        </button>

                    </div>

                )}

        </div>

    );
};

export default PaymentStatusTracker;