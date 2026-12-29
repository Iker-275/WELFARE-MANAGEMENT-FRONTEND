import type {
    FeedbackType,
} from "../components/customComponents/AlertMessage";

export function resolvePaymentFeedbackType(
    success: boolean,
    status?: string | null,
): FeedbackType {
    if (!success) {
        return "error";
    }

    switch (status?.trim().toUpperCase()) {
        case "COMPLETED":
        case "SUCCESS":
        case "SUCCESSFUL":
            return "success";

        case "FAILED":
        case "REJECTED":
        case "EXPIRED":
            return "error";

        case "CANCELLED":
        case "REVERSED":
        case "REFUNDED":
            return "warning";

        default:
            return "info";
    }
}