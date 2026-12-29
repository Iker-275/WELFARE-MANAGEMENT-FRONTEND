import type {
    FeedbackType,
} from "../components/customComponents/AlertMessage";

export interface ImportFeedbackOutcome {
    success: boolean;
    phase: "preview" | "execution";
    failedCount?: number;
    successfulCount?: number;
    warningCount?: number;
}

export function resolveImportFeedbackType(
    outcome: ImportFeedbackOutcome,
): FeedbackType {

    if (!outcome.success) {
        return "error";
    }

    const failedCount =
        outcome.failedCount ?? 0;

    const successfulCount =
        outcome.successfulCount ?? 0;

    const warningCount =
        outcome.warningCount ?? 0;

    if (outcome.phase === "preview") {

        if (
            failedCount > 0 ||
            warningCount > 0
        ) {
            return "warning";
        }

        return "info";
    }

    if (failedCount > 0) {

        if (successfulCount === 0) {
            return "error";
        }

        return "warning";
    }

    if (warningCount > 0) {
        return "warning";
    }

    if (successfulCount > 0) {
        return "success";
    }

    return "info";
}