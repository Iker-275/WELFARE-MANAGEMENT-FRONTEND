import type {
    NotificationScheduleFrequency,
    NotificationScheduleExecutionMode,
    NotificationScheduleExecutionStatus,
    NotificationScheduleWeekday,
    NotificationScheduleMisfirePolicy,
    NotificationScheduleOverlapPolicy,
    NotificationScheduleRecipientStrategy,
} from "../types/NotificationScheduleType";

export const NOTIFICATION_SCHEDULE_PERMISSIONS = {
    CREATE: "notification.schedule.create",

    READ: "notification.schedule.read",

    UPDATE: "notification.schedule.update",

    PUBLISH: "notification.schedule.publish",

    ACTIVATE: "notification.schedule.activate",

    PAUSE: "notification.schedule.pause",

    RESUME: "notification.schedule.resume",

    CANCEL: "notification.schedule.cancel",

    ARCHIVE: "notification.schedule.archive",

    READ_EXECUTIONS:
        "notification.schedule.execution.read",

    READ_HISTORY:
        "notification.schedule.history.read",
} as const;

export const NOTIFICATION_SCHEDULE_PAGE_SIZE = 20;

export const NOTIFICATION_SCHEDULE_PAGE_SIZES = [
    10,
    20,
    50,
    100,
];

export const NOTIFICATION_SCHEDULE_STATUS_LABELS = {
    DRAFT: "Draft",
    ACTIVE: "Active",
    PAUSED: "Paused",
    COMPLETED: "Completed",
    CANCELLED: "Cancelled",
    FAILED: "Failed",
    ARCHIVED: "Archived",
} as const;

export const NOTIFICATION_SCHEDULE_VERSION_STATUSES = [
    "DRAFT",
    "PUBLISHED",
    "RETIRED",
] as const;

export const SCHEDULE_FREQUENCIES:
    NotificationScheduleFrequency[] = [
        "ONCE",
        "MINUTELY",
        "HOURLY",
        "DAILY",
        "WEEKLY",
        "MONTHLY",
        "YEARLY",
        "CUSTOM",
    ];

export const SCHEDULE_EXECUTION_MODES: {
    value: NotificationScheduleExecutionMode;
    label: string;
    description: string;
}[] = [
    {
        value: "CUSTOM_NOTIFICATION",

        label: "Custom notification",

        description:
            "Send configured notification content directly.",
    },
    {
        value: "TEMPLATE_NOTIFICATION",

        label: "Template notification",

        description:
            "Send a notification using a published template.",
    },
    {
        value: "PUBLISH_EVENT",

        label: "Publish business event",

        description:
            "Publish an event for processing by notification triggers.",
    },
];

export const SCHEDULE_EXECUTION_STATUSES:
    NotificationScheduleExecutionStatus[] = [
        "PENDING",
        "PROCESSING",
        "RETRY_SCHEDULED",
        "COMPLETED",
        "SKIPPED",
        "FAILED",
        "CANCELLED",
    ];

export const SCHEDULE_WEEKDAYS:
    NotificationScheduleWeekday[] = [
        "MONDAY",
        "TUESDAY",
        "WEDNESDAY",
        "THURSDAY",
        "FRIDAY",
        "SATURDAY",
        "SUNDAY",
    ];

export const SCHEDULE_MISFIRE_POLICIES: {
    value: NotificationScheduleMisfirePolicy;
    label: string;
    description: string;
}[] = [
    {
        value: "SKIP",

        label: "Skip missed occurrences",

        description:
            "Do not catch up missed scheduled occurrences.",
    },
    {
        value: "CATCH_UP_ONCE",

        label: "Catch up once",

        description:
            "Process one representative missed occurrence.",
    },
    {
        value: "CATCH_UP_ALL",

        label: "Catch up all",

        description:
            "Process eligible missed occurrences subject to configured limits.",
    },
];

export const SCHEDULE_OVERLAP_POLICIES: {
    value: NotificationScheduleOverlapPolicy;
    label: string;
}[] = [
    {
        value: "ALLOW",
        label: "Allow overlap",
    },
    {
        value: "SKIP",
        label: "Skip overlapping execution",
    },
    {
        value: "WAIT",
        label: "Wait for previous execution",
    },
];

export const SCHEDULE_RECIPIENT_STRATEGIES: {
    value: NotificationScheduleRecipientStrategy;
    label: string;
}[] = [
    {
        value: "AUDIENCE",
        label: "Configured audience",
    },
    {
        value: "CUSTOM_RESOLVER",
        label: "Registered custom resolver",
    },
];

export const SCHEDULE_MONTHS = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
];

export const SCHEDULE_LIMITS = {
    MAX_INTERVAL: 1000,

    MAX_OCCURRENCES: 2147483647,

    MAX_MISFIRE_GRACE_SECONDS: 604800,

    MAX_CATCH_UP_OCCURRENCES: 1000,

    MAX_EXECUTION_ATTEMPTS: 20,

    MIN_EXECUTION_TIMEOUT_SECONDS: 1,

    MAX_EXECUTION_TIMEOUT_SECONDS: 3600,
} as const;

export const SCHEDULE_DEFAULTS = {
    INTERVAL: 1,

    TIMEZONE: "Africa/Nairobi",

    MISFIRE_POLICY: "CATCH_UP_ONCE",

    MISFIRE_GRACE_SECONDS: 300,

    MAX_CATCH_UP_OCCURRENCES: 10,

    OVERLAP_POLICY: "WAIT",

    PRIORITY: "NORMAL",

    MAX_EXECUTION_ATTEMPTS: 5,

    EXECUTION_TIMEOUT_SECONDS: 300,
} as const;