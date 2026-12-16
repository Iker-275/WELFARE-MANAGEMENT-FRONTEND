import type {
    NotificationPriority,
    NotificationStatus,
    NotificationPagination,
    NotificationPaginationFilters,
} from "./NotificationType";

export interface NotificationEvent {
    id: string;
    eventDefinitionId: string;
    eventCode: string;
    schemaVersion: number;

    status: string;
    priority: NotificationPriority;

    sourceEntityType: string | null;
    sourceEntityId: string | null;

    correlationId: string | null;
    causationId: string | null;

    actorId: string | null;
    scheduleExecutionId: string | null;

    attemptCount: number;
    maxAttempts: number;

    nextAttemptAt: string | null;
    lastAttemptAt: string | null;

    occurredAt: string;
    processingStartedAt: string | null;
    processedAt: string | null;
    failedAt: string | null;
    cancelledAt: string | null;

    failureCode: string | null;

    createdAt: string;
    updatedAt: string;

    _count: {
        executions: number;
    };
}

export interface NotificationEventFilters
    extends NotificationPaginationFilters {
    status?: string;
    eventCode?: string;
    eventDefinitionId?: string;
    sourceEntityType?: string;
    sourceEntityId?: string;
    occurredFrom?: string;
    occurredTo?: string;
}

export interface NotificationEventList {
    events: NotificationEvent[];
    pagination: NotificationPagination;
}

export interface NotificationExecutionTriggerVersion {
    id: string;
    triggerId: string;
    versionNumber: number;
    templateId: string;
    status: string;
}

export interface NotificationExecutionResult {
    id: string;
    status: NotificationStatus;
}

export interface NotificationTriggerExecution {
    id: string;
    eventId: string;
    triggerVersionId: string;
    templateVersionId: string | null;

    status: string;
    priority: NotificationPriority;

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

    createdAt: string;
    updatedAt: string;

    triggerVersion: NotificationExecutionTriggerVersion;

    notification: NotificationExecutionResult | null;
}

export interface NotificationExecutionFilters
    extends NotificationPaginationFilters {
    status?: string;
    triggerVersionId?: string;
    eventId?: string;
    conditionMatched?: boolean;
}

export interface NotificationExecutionList {
    executions: NotificationTriggerExecution[];
    pagination: NotificationPagination;
}

export interface NotificationMonitoringMetadata {
    eventStatuses: string[];
    executionStatuses: string[];
}

export type NotificationExecutionScope =
    | {
        type: "EVENT";
        id: string;
    }
    | {
        type: "TRIGGER";
        id: string;
    };