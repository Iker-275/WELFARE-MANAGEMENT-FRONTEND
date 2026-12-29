import { useEffect } from "react";

export type FeedbackType =
    | "success"
    | "error"
    | "warning"
    | "info";

interface Props {
    message?: string | null;
    error?: string | null;
    type?: FeedbackType;
    onDismiss?: () => void;
    autoDismissMs?: number;
    className?: string;
}

const variants = {
    success: {
        title: "Success",
        container:
            "border-green-200 bg-green-50 text-green-800 dark:border-green-800 dark:bg-green-950/30 dark:text-green-300",
        icon: "M5 12l4 4L19 6",
    },

    error: {
        title: "Error",
        container:
            "border-red-200 bg-red-50 text-red-800 dark:border-red-800 dark:bg-red-950/30 dark:text-red-300",
        icon: "M12 8v4m0 4h.01",
    },

    warning: {
        title: "Warning",
        container:
            "border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-800 dark:bg-amber-950/30 dark:text-amber-300",
        icon: "M12 8v4m0 4h.01",
    },

    info: {
        title: "Information",
        container:
            "border-blue-200 bg-blue-50 text-blue-800 dark:border-blue-800 dark:bg-blue-950/30 dark:text-blue-300",
        icon: "M12 11v5m0-8h.01",
    },
};

export default function AlertMessage({
    message,
    error,
    type = "info",
    onDismiss,
    autoDismissMs = 5000,
    className = "",
}: Props) {

    const feedbackType = error
        ? "error"
        : type;

    const feedbackMessage =
        error || message;

    const variant =
        variants[feedbackType];

    useEffect(() => {

        if (
            !feedbackMessage ||
            feedbackType !== "success" ||
            !onDismiss ||
            autoDismissMs <= 0
        ) {
            return;
        }

        const timeout = window.setTimeout(
            onDismiss,
            autoDismissMs,
        );

        return () => {
            window.clearTimeout(timeout);
        };

    }, [
        feedbackMessage,
        feedbackType,
        onDismiss,
        autoDismissMs,
    ]);

    if (!feedbackMessage) {
        return null;
    }

    return (
        <div
            role={
                feedbackType === "error"
                    ? "alert"
                    : "status"
            }
            aria-live={
                feedbackType === "error"
                    ? "assertive"
                    : "polite"
            }
            className={`
                flex items-start gap-3
                rounded-lg border px-4 py-3
                text-sm
                ${variant.container}
                ${className}
            `}
        >
            <svg
                className="mt-0.5 h-5 w-5 shrink-0"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
            >
                <circle cx="12" cy="12" r="10" />

                <path d={variant.icon} />
            </svg>

            <div className="min-w-0 flex-1">
                <p className="font-semibold">
                    {variant.title}
                </p>

                <p className="mt-1 break-words">
                    {feedbackMessage}
                </p>
            </div>

            {onDismiss && (
                <button
                    type="button"
                    onClick={onDismiss}
                    aria-label="Dismiss message"
                    className="shrink-0 rounded p-1 opacity-70 hover:opacity-100"
                >
                    <svg
                        className="h-4 w-4"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        aria-hidden="true"
                    >
                        <path d="M6 6l12 12M18 6L6 18" />
                    </svg>
                </button>
            )}
        </div>
    );
}