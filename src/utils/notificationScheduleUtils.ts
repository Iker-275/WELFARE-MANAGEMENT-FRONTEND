import type {
    NotificationSchedule,
    NotificationScheduleStatus,
    NotificationScheduleVersion,
    NotificationScheduleLifecycleAction,
} from "../types/NotificationScheduleType";

const LIFECYCLE_ACTIONS: Record<
    NotificationScheduleStatus,
    NotificationScheduleLifecycleAction[]
> = {
    DRAFT: ["activate", "cancel"],

    ACTIVE: ["pause", "cancel"],

    PAUSED: ["resume", "cancel"],

    COMPLETED: ["archive"],

    CANCELLED: ["archive"],

    FAILED: ["archive"],

    ARCHIVED: [],
};

export function getScheduleLifecycleActions(
    schedule: NotificationSchedule,
): NotificationScheduleLifecycleAction[] {
    const actions =
        LIFECYCLE_ACTIONS[schedule.status] ?? [];

    return actions.filter((action) => {
        if (action === "activate") {
            return Boolean(schedule.currentVersionId);
        }

        return true;
    });
}

export function canEditScheduleVersion(
    version: NotificationScheduleVersion,
): boolean {
    return version.status === "DRAFT";
}

export function canPublishScheduleVersion(
    version: NotificationScheduleVersion,
): boolean {
    return version.status === "DRAFT";
}

export function canActivateSchedule(
    schedule: NotificationSchedule,
): boolean {
    return (
        schedule.status === "DRAFT" &&
        Boolean(schedule.currentVersionId)
    );
}

export function canPauseSchedule(
    schedule: NotificationSchedule,
): boolean {
    return schedule.status === "ACTIVE";
}

export function canResumeSchedule(
    schedule: NotificationSchedule,
): boolean {
    return schedule.status === "PAUSED";
}

export function canCancelSchedule(
    schedule: NotificationSchedule,
): boolean {
    return [
        "DRAFT",
        "ACTIVE",
        "PAUSED",
    ].includes(schedule.status);
}

export function canArchiveSchedule(
    schedule: NotificationSchedule,
): boolean {
    return [
        "COMPLETED",
        "CANCELLED",
        "FAILED",
    ].includes(schedule.status);
}

export function formatScheduleDate(
    value?: string | null,
    timezone?: string,
): string {
    if (!value) {
        return "—";
    }

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return "—";
    }

    try {
        return new Intl.DateTimeFormat("en-KE", {
            dateStyle: "medium",
            timeStyle: "short",
            ...(timezone
                ? { timeZone: timezone }
                : {}),
        }).format(date);
    } catch {
        return date.toISOString();
    }
}

export function formatScheduleEnum(
    value?: string | null,
): string {
    if (!value) {
        return "—";
    }

    return value
        .toLowerCase()
        .split("_")
        .map(
            (word) =>
                word.charAt(0).toUpperCase() +
                word.slice(1),
        )
        .join(" ");
}