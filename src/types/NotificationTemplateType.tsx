import type {
    NotificationType,
    NotificationPriority,
} from "./NotificationType";

export const TEMPLATE_VERSION_STATUSES = [
    "DRAFT",
    "PUBLISHED",
    "RETIRED",
] as const;

export type TemplateVersionStatus =
    typeof TEMPLATE_VERSION_STATUSES[number];

export const TEMPLATE_CHANNELS = [
    "SYSTEM",
    "EMAIL",
    "SMS",
] as const;

export type TemplateChannel =
    typeof TEMPLATE_CHANNELS[number];

export const TEMPLATE_VARIABLE_TYPES = [
    "STRING",
    "INTEGER",
    "DECIMAL",
    "BOOLEAN",
    "DATE",
    "DATETIME",
    "CURRENCY",
    "URL",
] as const;

export type TemplateVariableType =
    typeof TEMPLATE_VARIABLE_TYPES[number];

export const TEMPLATE_VARIABLE_SOURCES = [
    "EVENT",
    "RECIPIENT",
    "SYSTEM",
    "MANUAL",
] as const;

export type TemplateVariableSource =
    typeof TEMPLATE_VARIABLE_SOURCES[number];

export type TemplateScalar =
    string | number | boolean;

export type TemplateNotificationType =
    Exclude<NotificationType, "OTP">;

export const TEMPLATE_RECIPIENT_PATHS = [
    "id",
    "firstName",
    "lastName",
    "member.id",
    "member.membershipNumber",
    "member.status",
    "member.profile.firstName",
    "member.profile.lastName",
    "member.profile.otherNames",
] as const;

export const TEMPLATE_SYSTEM_PATHS = [
    "applicationName",
    "currentDate",
    "currentDateTime",
    "currency",
    "supportEmail",
    "supportPhone",
] as const;

// ======================================================
// RESPONSE CONTRACTS
// ======================================================

export interface TemplateResponse<T> {
    success: boolean;
    message: string;
    data: T;
}

export interface TemplatePagination {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
}

export interface TemplatePaginatedData<T>
    extends TemplatePagination {
    data: T[];
}

export interface TemplatePaginationFilters {
    page?: number;
    limit?: number;
}

// ======================================================
// TEMPLATE
// ======================================================

export interface NotificationTemplate {
    id: string;
    name: string;
    code: string;
    description: string | null;

    type: TemplateNotificationType;
    defaultPriority: NotificationPriority;

    isActive: boolean;
    isSystem: boolean;

    metadata: unknown;

    activatedAt: string | null;
    deactivatedAt: string | null;

    createdById: string | null;
    updatedById: string | null;

    createdAt: string;
    updatedAt: string;

    versions?: TemplateVersionReference[];

    _count?: {
        versions: number;
    };
}

export interface TemplateVersionReference {
    id: string;
    versionNumber: number;
    status: TemplateVersionStatus;
    publishedAt: string | null;
}

export interface NotificationTemplateFilters
    extends TemplatePaginationFilters {
    search?: string;
    type?: TemplateNotificationType;
    isActive?: boolean;
}

export interface CreateNotificationTemplateDto {
    name: string;
    code: string;
    description?: string | null;
    type: TemplateNotificationType;
    defaultPriority?: NotificationPriority;
}

export interface UpdateNotificationTemplateDto {
    name?: string;
    description?: string | null;
    defaultPriority?: NotificationPriority;
}

// ======================================================
// TEMPLATE VERSION
// ======================================================

export interface NotificationTemplateVersion {
    id: string;
    templateId: string;
    versionNumber: number;

    status: TemplateVersionStatus;

    title: string;
    message: string;
    changeNotes: string | null;

    metadata: unknown;

    publishedAt: string | null;
    publishedById: string | null;

    retiredAt: string | null;
    retiredById: string | null;

    createdById: string | null;
    updatedById: string | null;

    createdAt: string;
    updatedAt: string;

    channels: NotificationTemplateChannel[];
    variables: NotificationTemplateVariable[];

    template?: NotificationTemplate;
}

export interface CreateTemplateVersionDto {
    title: string;
    message: string;
    changeNotes?: string | null;
}

export type UpdateTemplateVersionDto =
    Partial<CreateTemplateVersionDto>;

export interface CloneTemplateVersionDto {
    changeNotes?: string | null;
}

// ======================================================
// CHANNEL CONFIGURATION
// ======================================================

export interface NotificationTemplateChannel {
    id: string;
    templateVersionId: string;

    channel: TemplateChannel;

    title: string | null;
    subject: string | null;
    message: string;
    htmlContent: string | null;

    isActive: boolean;

    metadata: unknown;

    createdAt: string;
    updatedAt: string;
}

export interface ConfigureTemplateChannelDto {
    title?: string | null;
    subject?: string | null;
    message: string;
    htmlContent?: string | null;
    isActive?: boolean;
}

// ======================================================
// VARIABLE CONFIGURATION
// ======================================================

export interface TemplateVariableValidationRules {
    minLength?: number;
    maxLength?: number;
    min?: number;
    max?: number;
    allowedValues?: TemplateScalar[];
}

export interface TemplateVariableFormatOptions {
    locale?: "en-KE" | "en-GB" | "en-US";
    timezone?: "Africa/Nairobi" | "UTC";
    currency?: string;

    minimumFractionDigits?: number;
    maximumFractionDigits?: number;

    dateStyle?: "short" | "medium" | "long" | "full";
    timeStyle?: "short" | "medium" | "long" | "full";
}

export interface NotificationTemplateVariable {
    id: string;
    templateVersionId: string;

    key: string;
    label: string | null;
    description: string | null;

    dataType: TemplateVariableType;
    source: TemplateVariableSource;
    sourcePath: string | null;

    isRequired: boolean;
    isSensitive: boolean;

    defaultValue: TemplateScalar | null;
    exampleValue: TemplateScalar | null;

    validationRules: TemplateVariableValidationRules | null;
    formatOptions: TemplateVariableFormatOptions | null;

    createdAt: string;
    updatedAt: string;
}

export interface ConfigureTemplateVariableDto {
    label?: string | null;
    description?: string | null;

    dataType?: TemplateVariableType;
    source: TemplateVariableSource;
    sourcePath?: string | null;

    isRequired?: boolean;
    isSensitive?: boolean;

    defaultValue?: TemplateScalar;
    exampleValue?: TemplateScalar;

    validationRules?: TemplateVariableValidationRules;
    formatOptions?: TemplateVariableFormatOptions;
}

// ======================================================
// TEMPLATE HISTORY
// ======================================================

export type TemplateHistoryAction =
    | "CREATED"
    | "UPDATED"
    | "ACTIVATED"
    | "DEACTIVATED"
    | "VERSION_CREATED"
    | "VERSION_UPDATED"
    | "VERSION_PUBLISHED"
    | "VERSION_RETIRED"
    | "CHANNEL_ADDED"
    | "CHANNEL_UPDATED"
    | "CHANNEL_REMOVED"
    | "VARIABLE_ADDED"
    | "VARIABLE_UPDATED"
    | "VARIABLE_REMOVED";

export interface NotificationTemplateHistory {
    id: string;
    templateId: string;
    templateVersionId: string | null;

    action: TemplateHistoryAction;

    oldValues: unknown;
    newValues: unknown;

    description: string | null;
    metadata: unknown;

    actorId: string | null;
    createdAt: string;
}

// ======================================================
// TEMPLATE PREVIEW
// ======================================================

export interface TemplatePreviewContext {
    manual?: Record<string, unknown>;
    event?: Record<string, unknown>;
    recipient?: Record<string, unknown>;
    system?: Record<string, unknown>;
}

export interface PreviewTemplateDto {
    channels?: TemplateChannel[];
    context?: TemplatePreviewContext;
}

export interface RenderedTemplateChannel {
    channel: TemplateChannel;

    title: string | null;
    subject: string | null;
    message: string;
    htmlContent: string | null;
}

export interface NotificationTemplatePreview {
    templateId: string;
    templateVersionId: string;
    versionNumber: number;

    status: TemplateVersionStatus;
    preview: true;

    title: string;
    message: string;

    channels: RenderedTemplateChannel[];
}