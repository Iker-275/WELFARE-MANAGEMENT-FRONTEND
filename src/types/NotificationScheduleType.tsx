import type {
    NotificationResponse,
    NotificationPagination,
    NotificationPaginationFilters,
    NotificationChannel,
    NotificationPriority,
    NotificationType,
    NotificationAudience,
} from "./NotificationType";

export type { NotificationResponse };

export type ScheduleJsonObject = Record<string, unknown>;

export const NOTIFICATION_SCHEDULE_STATUSES = [
    "DRAFT",
    "ACTIVE",
    "PAUSED",
    "COMPLETED",
    "CANCELLED",
    "FAILED",
    "ARCHIVED",
] as const;

export type NotificationScheduleStatus =
    typeof NOTIFICATION_SCHEDULE_STATUSES[number];

export type NotificationScheduleVersionStatus =
    | "DRAFT"
    | "PUBLISHED"
    | "RETIRED";

export type NotificationScheduleFrequency =
    | "ONCE"
    | "MINUTELY"
    | "HOURLY"
    | "DAILY"
    | "WEEKLY"
    | "MONTHLY"
    | "YEARLY"
    | "CUSTOM";

export type NotificationScheduleExecutionMode =
    | "CUSTOM_NOTIFICATION"
    | "TEMPLATE_NOTIFICATION"
    | "PUBLISH_EVENT";

export type NotificationScheduleExecutionStatus =
    | "PENDING"
    | "PROCESSING"
    | "RETRY_SCHEDULED"
    | "COMPLETED"
    | "SKIPPED"
    | "FAILED"
    | "CANCELLED";

export type NotificationScheduleMisfirePolicy =
    | "SKIP"
    | "CATCH_UP_ONCE"
    | "CATCH_UP_ALL";

export type NotificationScheduleOverlapPolicy =
    | "ALLOW"
    | "SKIP"
    | "WAIT";

export type NotificationScheduleRecipientStrategy =
    | "AUDIENCE"
    | "CUSTOM_RESOLVER";

export type NotificationScheduleTemplateSelection =
    | "LATEST_PUBLISHED"
    | "FIXED_VERSION";

export type NotificationScheduleWeekday =
    | "MONDAY"
    | "TUESDAY"
    | "WEDNESDAY"
    | "THURSDAY"
    | "FRIDAY"
    | "SATURDAY"
    | "SUNDAY";

export type NotificationScheduleHistoryAction =
    | "CREATED"
    | "UPDATED"
    | "ACTIVATED"
    | "PAUSED"
    | "RESUMED"
    | "COMPLETED"
    | "CANCELLED"
    | "FAILED"
    | "ARCHIVED"
    | "VERSION_CREATED"
    | "VERSION_UPDATED"
    | "VERSION_PUBLISHED"
    | "VERSION_RETIRED"
    | "EXECUTION_CANCELLED"
    | "EXECUTION_REQUEUED";

export interface NotificationScheduleRecurrenceConfig {
    weekdays?: NotificationScheduleWeekday[];

    monthDay?: number;

    month?: number;

    monthDayPolicy?: "SKIP" | "LAST_DAY";

    dstGapPolicy?: "SKIP" | "SHIFT_FORWARD";

    dstOverlapPolicy?: "EARLIER" | "LATER";
}

export interface NotificationScheduleChannelConfig {
    channel: NotificationChannel;

    subject?: string | null;

    message?: string | null;

    htmlContent?: string | null;
}

export interface NotificationScheduleAudienceConfig {
    audience: NotificationAudience;
}

export interface NotificationScheduleResolverConfig {
    resolverKey: string;

    config?: ScheduleJsonObject;
}

export type NotificationScheduleRecipientConfig =
    | NotificationScheduleAudienceConfig
    | NotificationScheduleResolverConfig;

export type NotificationScheduleTemplateVariables =
    Record<string, string | number | boolean>;

export interface NotificationScheduleVersionConfiguration {
    executionMode: NotificationScheduleExecutionMode;

    frequency: NotificationScheduleFrequency;

    interval?: number;

    timezone?: string;

    startsAt: string;

    endsAt?: string | null;

    maxOccurrences?: number | null;

    recurrenceRule?: string | null;

    recurrenceConfig?:
        | NotificationScheduleRecurrenceConfig
        | null;

    misfirePolicy?: NotificationScheduleMisfirePolicy;

    misfireGraceSeconds?: number;

    maxCatchUpOccurrences?: number;

    overlapPolicy?: NotificationScheduleOverlapPolicy;

    priority?: NotificationPriority;

    notificationType?: Exclude<
        NotificationType,
        "OTP"
    > | null;

    title?: string | null;

    message?: string | null;

    channels?: NotificationChannel[];

    channelConfig?:
        | NotificationScheduleChannelConfig[]
        | null;

    recipientStrategy?:
        | NotificationScheduleRecipientStrategy
        | null;

    recipientConfig?:
        | NotificationScheduleRecipientConfig
        | null;

    templateId?: string | null;

    templateVersionId?: string | null;

    templateSelection?:
        | NotificationScheduleTemplateSelection
        | null;

    templateVariables?:
        | NotificationScheduleTemplateVariables
        | null;

    eventDefinitionId?: string | null;

    eventPayload?: ScheduleJsonObject | null;

    eventPayloadResolverKey?: string | null;

    conditions?: ScheduleJsonObject | null;

    conditionResolverKey?: string | null;

    maxExecutionAttempts?: number;

    executionTimeoutSeconds?: number;

    changeNotes?: string | null;

    metadata?: ScheduleJsonObject | null;
}

export interface NotificationScheduleVersion
    extends Required<NotificationScheduleVersionConfiguration> {
    id: string;

    scheduleId: string;

    versionNumber: number;

    status: NotificationScheduleVersionStatus;

    publishedAt: string | null;

    publishedById: string | null;

    retiredAt: string | null;

    retiredById: string | null;

    createdById: string | null;

    updatedById: string | null;

    createdAt: string;

    updatedAt: string;
}

export interface NotificationSchedule {
    id: string;

    name: string;

    code: string;

    description: string | null;

    status: NotificationScheduleStatus;

    isSystem: boolean;

    currentVersionId: string | null;

    nextExecutionAt: string | null;

    lastScheduledAt: string | null;

    lastExecutionAt: string | null;

    lastSuccessfulExecutionAt: string | null;

    occurrenceCount: number;

    successfulExecutionCount: number;

    failedExecutionCount: number;

    skippedExecutionCount: number;

    activatedAt: string | null;

    pausedAt: string | null;

    resumedAt: string | null;

    completedAt: string | null;

    cancelledAt: string | null;

    failedAt: string | null;

    archivedAt: string | null;

    failureReason: string | null;

    cancellationReason: string | null;

    metadata: ScheduleJsonObject | null;

    createdById: string | null;

    updatedById: string | null;

    createdAt: string;

    updatedAt: string;

    currentVersion?: NotificationScheduleVersion | null;

    versions?: NotificationScheduleVersion[];
}

export interface NotificationScheduleExecution {
    id: string;

    scheduleId: string;

    scheduleVersionId: string;

    templateVersionId: string | null;

    occurrenceNumber: number;

    status: NotificationScheduleExecutionStatus;

    priority: NotificationPriority;

    scheduledFor: string;

    isCatchUp: boolean;

    conditionMatched: boolean | null;

    resolvedRecipientCount: number | null;

    attemptCount: number;

    maxAttempts: number;

    nextAttemptAt: string | null;

    lastAttemptAt: string | null;

    startedAt: string | null;

    completedAt: string | null;

    skippedAt: string | null;

    failedAt: string | null;

    cancelledAt: string | null;

    failureCode: string | null;

    skipReason: string | null;

    createdAt: string;

    updatedAt: string;
}

export interface NotificationScheduleHistory {
    id: string;

    scheduleId: string;

    action: NotificationScheduleHistoryAction;

    createdAt: string;

    [key: string]: unknown;
}

// ======================================================
// REQUEST DTOs
// ======================================================

export interface CreateNotificationScheduleDto {
    schedule: {
        name: string;

        code: string;

        description?: string | null;

        metadata?: ScheduleJsonObject | null;
    };

    version: NotificationScheduleVersionConfiguration;
}

export interface UpdateNotificationScheduleDto {
    name?: string;

    description?: string | null;

    metadata?: ScheduleJsonObject | null;
}

export type UpdateNotificationScheduleVersionDto =
    Partial<NotificationScheduleVersionConfiguration>;

export interface CancelNotificationScheduleDto {
    reason: string;
}

// ======================================================
// FILTERS
// ======================================================

export interface NotificationScheduleFilters
    extends NotificationPaginationFilters {
    status?: NotificationScheduleStatus;

    search?: string;

    isSystem?: boolean;

    sortBy?:
        | "createdAt"
        | "updatedAt"
        | "name"
        | "code";

    sortOrder?: "asc" | "desc";
}

export interface NotificationScheduleVersionFilters
    extends NotificationPaginationFilters {
    status?: NotificationScheduleVersionStatus;
}

export interface NotificationScheduleExecutionFilters
    extends NotificationPaginationFilters {
    status?: NotificationScheduleExecutionStatus;

    scheduleVersionId?: string;

    isCatchUp?: boolean;
}

export interface NotificationScheduleHistoryFilters
    extends NotificationPaginationFilters {
    action?: NotificationScheduleHistoryAction;

    actorId?: string;

    createdFrom?: string;

    createdTo?: string;

    direction?: "asc" | "desc";
}

export interface NotificationSchedulePreviewFilters {
    versionId?: string;

    from?: string;

    limit?: number;

    inclusive?: boolean;
}

export type NotificationScheduleLifecycleAction =
    | "activate"
    | "pause"
    | "resume"
    | "cancel"
    | "archive";

// ======================================================
// RESPONSE CONTRACTS
// ======================================================

export interface NotificationScheduleList {
    schedules: NotificationSchedule[];

    pagination: NotificationPagination;
}

export interface NotificationScheduleVersionList {
    versions: NotificationScheduleVersion[];

    pagination: NotificationPagination;
}

export interface NotificationScheduleExecutionList {
    executions: NotificationScheduleExecution[];

    pagination: NotificationPagination;
}

export interface NotificationScheduleHistoryList {
    history: NotificationScheduleHistory[];

    pagination: NotificationPagination;
}

export interface NotificationSchedulePreview {
    scheduleId: string;

    versionId: string;

    versionStatus: NotificationScheduleVersionStatus;

    timezone: string;

    referenceTime: string;

    generatedAt: string;

    previewType: "RECURRENCE_CONFIGURATION";

    isSimulation: true;

    occurrences: unknown[];
}

export interface NotificationScheduleStatistics {
    scheduleId: string;

    scheduleStatus: NotificationScheduleStatus;

    currentVersionId: string | null;

    occurrenceCount: number;

    nextExecutionAt: string | null;

    lastScheduledAt: string | null;

    executions: {
        total: number;

        unresolved: number;

        terminal: number;

        byStatus: Record<
            NotificationScheduleExecutionStatus,
            number
        >;

        successRate: number | null;
    };

    generatedAt: string;
}