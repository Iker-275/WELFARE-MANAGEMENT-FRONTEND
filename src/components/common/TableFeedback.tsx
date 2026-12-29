import AlertMessage from "../customComponents/AlertMessage";

import type {
    FeedbackType,
} from "../customComponents/AlertMessage";

interface TableFeedbackProps {
    message?: string | null;
    messageType?: FeedbackType;
    error?: string | null;
    onDismiss?: () => void;
    className?: string;
}

export default function TableFeedback({
    message,
    messageType = "info",
    error,
    onDismiss,
    className = "",
}: TableFeedbackProps) {

    if (error?.trim()) {
        return (
            <AlertMessage
                message={error}
                type="error"
                onDismiss={onDismiss}
                className={className}
            />
        );
    }

    if (!message?.trim()) {
        return null;
    }

    return (
        <AlertMessage
            message={message}
            type={messageType}
            onDismiss={onDismiss}
            className={className}
        />
    );
}