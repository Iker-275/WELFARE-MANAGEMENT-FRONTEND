import type {
    NotificationTemplateSelection,
} from "./NotificationTemplateSelectionType";

import type {
    TemplateScalar,
} from "./NotificationTemplateType";

export type NotificationChannel =
    | "SYSTEM"
    | "EMAIL"
    | "SMS";

export type NotificationType =
    | "SYSTEM"
    | "ANNOUNCEMENT"
    | "OTP"
    | "SECURITY_ALERT"
    | "PAYMENT"
    | "CONTRIBUTION"
    | "CLAIM"
    | "MEETING"
    | "ELECTION"
    | "REMINDER";

export type NotificationPriority =
    | "LOW"
    | "NORMAL"
    | "HIGH"
    | "URGENT";

export type NotificationStatus =
    | "DRAFT"
    | "SCHEDULED"
    | "QUEUED"
    | "PROCESSING"
    | "COMPLETED"
    | "PARTIALLY_COMPLETED"
    | "FAILED"
    | "CANCELLED";

export type NotificationContentMode =
    | "CUSTOM"
    | "TEMPLATE";

export interface NotificationResponse<T> {
    success: boolean;
    message: string;
    data: T;
}

export interface NotificationPagination {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrevious: boolean;
}

export interface NotificationPaginationFilters {
    page?: number;
    limit?: number;
}

// ======================================================
// PERSONAL INBOX
// ======================================================

export interface InboxNotification {
    id: string;
    recipientId: string;

    title: string;
    message: string;

    type: NotificationType;
    priority: NotificationPriority;

    sourceEntityType: string | null;
    sourceEntityId: string | null;

    isRead: boolean;
    readAt: string | null;
    deliveredAt: string | null;
    createdAt: string;
}

export interface InboxNotificationFilters
    extends NotificationPaginationFilters {
    isRead?: boolean;
    type?: NotificationType;
}

export interface InboxNotificationList {
    notifications: InboxNotification[];
    pagination: NotificationPagination;
}

export interface NotificationUnreadCount {
    unreadCount: number;
}

export interface MarkAllNotificationsReadResult {
    updatedCount: number;
}

// ======================================================
// ADMINISTRATIVE NOTIFICATIONS
// ======================================================

export interface Notification {
    id: string;

    title: string | null;
    message: string | null;

    type: NotificationType;
    source: string;
    priority: NotificationPriority;
    status: NotificationStatus;

    scheduledAt: string | null;
    queuedAt: string | null;
    completedAt: string | null;
    failedAt: string | null;
    cancelledAt: string | null;

    createdById: string | null;

    createdAt: string;
    updatedAt: string;

    channels: {
        channel: NotificationChannel;
    }[];

    _count: {
        recipients: number;
    };
}

export interface NotificationFilters
    extends NotificationPaginationFilters {
    status?: NotificationStatus;
    type?: NotificationType;
    priority?: NotificationPriority;
    search?: string;
}

export interface NotificationList {
    notifications: Notification[];
    pagination: NotificationPagination;
}

// ======================================================
// RECIPIENTS
// ======================================================

export interface NotificationUser {
    id: string;
    firstName: string | null;
    lastName: string | null;
    email: string | null;
    phoneNumber: string | null;
}

export interface NotificationRecipient {
    id: string;
    notificationId: string;
    userId: string;

    isRead: boolean;
    readAt: string | null;
    deliveredAt: string | null;
    archivedAt: string | null;
    createdAt: string;

    user: NotificationUser;
}

export interface NotificationRecipientFilters
    extends NotificationPaginationFilters {
    isRead?: boolean;
}

export interface NotificationRecipientList {
    recipients: NotificationRecipient[];
    pagination: NotificationPagination;
}

// ======================================================
// DELIVERIES
// ======================================================

export interface NotificationDelivery {
    id: string;
    recipientId: string;

    channel: NotificationChannel;
    status: string;
    priority: NotificationPriority;

    attemptCount: number;
    maxAttempts: number;

    nextAttemptAt: string | null;
    lastAttemptAt: string | null;

    acceptedAt: string | null;
    deliveredAt: string | null;
    failedAt: string | null;
    skippedAt: string | null;
    cancelledAt: string | null;

    failureCode: string | null;

    createdAt: string;
    updatedAt: string;
}

export interface NotificationDeliveryFilters
    extends NotificationPaginationFilters {
    channel?: NotificationChannel;
}

export interface NotificationDeliveryList {
    deliveries: NotificationDelivery[];
    pagination: NotificationPagination;
}

// ======================================================
// AUDIENCE TARGETING
// ======================================================

export type NotificationAudienceOperator = "AND" | "OR";

export type NotificationAudienceCriterionType =
    | "USER_IDS"
    | "MEMBER_IDS"
    | "ROLE_IDS"
    | "USER_TYPES"
    | "ACCOUNT_STATUSES"
    | "MEMBERSHIP_STATUSES"
    | "REGION_IDS"
    | "BRANCH_IDS"
    | "CHAPTER_IDS"
    | "COUNTY_IDS"
    | "GROUP_IDS"
    | "ORGANIZATION_POSITIONS";

export type NotificationAudienceScopeType =
    | "GLOBAL"
    | "REGION"
    | "BRANCH"
    | "CHAPTER"
    | "GROUP";

export interface NotificationPositionTarget {
    positionId: string;
    scopeType: NotificationAudienceScopeType;
    scopeId: string | null;
}

export type NotificationAudienceCriterion =
    | {
          type: Exclude<
              NotificationAudienceCriterionType,
              "ORGANIZATION_POSITIONS"
          >;
          values: string[];
      }
    | {
          type: "ORGANIZATION_POSITIONS";
          values: NotificationPositionTarget[];
      };

export interface NotificationAudienceGroup {
    name?: string | null;
    operator: NotificationAudienceOperator;
    criteria: NotificationAudienceCriterion[];
}

export type NotificationAudience =
    | {
          mode: "ALL";
          groupOperator?: NotificationAudienceOperator;
          groups?: [];
      }
    | {
          mode: "FILTERED";
          groupOperator: NotificationAudienceOperator;
          groups: NotificationAudienceGroup[];
      };

export interface NotificationAudiencePreviewDto
    extends NotificationPaginationFilters {
    audience: NotificationAudience;
}

export interface NotificationAudienceRecipient
    extends NotificationUser {
    accountStatus: string;
    userType: string;
    member: Record<string, unknown> | null;
}

export interface NotificationAudiencePreview {
    recipients: NotificationAudienceRecipient[];
    evaluatedAt: string;
    pagination: NotificationPagination;
}

// ======================================================
// SHARED NOTIFICATION CREATION FIELDS
// ======================================================

export interface CreateNotificationBaseDto {
    channels: NotificationChannel[];
    audience: NotificationAudience;

    scheduledAt?: string | null;
    idempotencyKey?: string | null;
}

// ======================================================
// CREATE CUSTOM NOTIFICATION
// ======================================================

export interface CreateCustomNotificationDto
    extends CreateNotificationBaseDto {
    contentMode: "CUSTOM";

    title: string;
    message: string;

    type: Exclude<NotificationType, "OTP">;
    priority: NotificationPriority;

    template?: never;
    templateVariables?: never;
}

// ======================================================
// CREATE TEMPLATE NOTIFICATION
// ======================================================

export interface CreateTemplateNotificationDto
    extends CreateNotificationBaseDto {
    contentMode: "TEMPLATE";

    template: NotificationTemplateSelection;

    templateVariables?: Record<string, TemplateScalar>;

    priority?: NotificationPriority;

    title?: never;
    message?: never;
    type?: never;
    channelConfigurations?: never;
}

// ======================================================
// NOTIFICATION CREATION DTO
// ======================================================

export type CreateNotificationDto =
    | CreateCustomNotificationDto
    | CreateTemplateNotificationDto;

// ======================================================
// NOTIFICATION LIFECYCLE
// ======================================================

export interface CancelNotificationDto {
    reason: string;
}

// ======================================================
// STATISTICS
// ======================================================

export interface NotificationStatistics {
    notifications: {
        total: number;
        byStatus: Partial<Record<NotificationStatus, number>>;
    };

    recipients: {
        total: number;
    };

    deliveries: {
        total: number;

        breakdown: {
            channel: NotificationChannel;
            status: string;
            count: number;
        }[];
    };
}