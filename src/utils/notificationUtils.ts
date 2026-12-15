
import type {
    NotificationPagination,
    NotificationStatus,
    NotificationResponse,
    NotificationUser,
} from "../types/NotificationType";

export function createNotificationPagination(
    limit = 20,
): NotificationPagination {
    return {
        page: 1,
        limit,
        total: 0,
        totalPages: 0,
        hasNext: false,
        hasPrevious: false,
    };
}

export function unwrapNotificationResponse<T>(
    response: NotificationResponse<T>,
): T {
    if (!response.success) {
        throw new Error(
            response.message || "Notification request failed.",
        );
    }

    return response.data;
}

export function formatNotificationEnum(
    value?: string | null,
): string {
    if (!value) return "—";

    return value
        .toLowerCase()
        .split("_")
        .map(
            (word) =>
                word.charAt(0).toUpperCase() + word.slice(1),
        )
        .join(" ");
}

export function formatNotificationDate(
    value?: string | null,
): string {
    if (!value) return "—";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return "—";
    }

    return new Intl.DateTimeFormat("en-KE", {
        dateStyle: "medium",
        timeStyle: "short",
    }).format(date);
}

export function formatNotificationRelativeTime(
    value: string,
): string {
    const timestamp = new Date(value).getTime();

    if (!Number.isFinite(timestamp)) {
        return "—";
    }

    const seconds = Math.round(
        (timestamp - Date.now()) / 1000,
    );

    if (Math.abs(seconds) < 60) {
        return "Just now";
    }

    const formatter = new Intl.RelativeTimeFormat("en", {
        numeric: "auto",
    });

    if (Math.abs(seconds) < 3600) {
        return formatter.format(
            Math.round(seconds / 60),
            "minute",
        );
    }

    if (Math.abs(seconds) < 86400) {
        return formatter.format(
            Math.round(seconds / 3600),
            "hour",
        );
    }

    if (Math.abs(seconds) < 604800) {
        return formatter.format(
            Math.round(seconds / 86400),
            "day",
        );
    }

    return formatNotificationDate(value);
}

export function getNotificationUserName(
    user?: NotificationUser | null,
): string {
    if (!user) return "Unknown user";

    const name = [
        user.firstName,
        user.lastName,
    ]
        .filter(Boolean)
        .join(" ");

    return (
        name ||
        user.email ||
        user.phoneNumber ||
        user.id
    );
}

export function canQueueNotification(
    status: NotificationStatus,
): boolean {
    return status === "DRAFT";
}
