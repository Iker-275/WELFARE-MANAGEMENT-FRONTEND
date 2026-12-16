import type {
    NotificationChannel,
    NotificationPriority,
} from "./NotificationType";

// ======================================================
// SHARED CONFIGURATION TYPES
// ======================================================

export type ConfigurationScalar =
    | string
    | number
    | boolean
    | null;

export type ConfigurationJson =
    | ConfigurationScalar
    | ConfigurationJson[]
    | ConfigurationObject;

export interface ConfigurationObject {
    [key: string]: ConfigurationJson;
}

export interface ConfigurationPagination {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
}

export interface ConfigurationList<T> {
    items: T[];
    pagination: ConfigurationPagination;
}

export interface ConfigurationFilters {
    page?: number;
    limit?: number;
    search?: string;
    isActive?: boolean;
    isSystem?: boolean;
}

// ======================================================
// EVENT DEFINITIONS
// ======================================================

export interface NotificationEventDefinition {
    id: string;
    code: string;
    name: string;
    module: string;
    description: string | null;

    schemaVersion: number;
    payloadSchema: ConfigurationObject;

    isActive: boolean;
    isSystem: boolean;

    metadata: ConfigurationObject | null;

    createdAt: string;
    updatedAt: string;
}

export interface EventDefinitionFilters
    extends ConfigurationFilters {
    module?: string;
}

export interface CreateEventDefinitionDto {
    code: string;
    name: string;
    module: string;
    description?: string | null;
    schemaVersion?: 1;
    payloadSchema: ConfigurationObject;
    metadata?: ConfigurationObject | null;
    isActive?: boolean;
}

export interface UpdateEventDefinitionDto {
    name?: string;
    description?: string | null;
    metadata?: ConfigurationObject | null;
}

// ======================================================
// TRIGGER MANAGEMENT
// ======================================================

export interface NotificationTrigger {
    id: string;
    eventDefinitionId: string;

    code: string;
    name: string;
    description: string | null;

    isActive: boolean;
    isSystem: boolean;

    metadata: ConfigurationObject | null;

    createdById: string | null;
    updatedById: string | null;

    activatedAt: string | null;
    deactivatedAt: string | null;

    createdAt: string;
    updatedAt: string;

    eventDefinition?: NotificationEventDefinition;

    versions?: NotificationTriggerVersion[];
}

export interface NotificationTriggerFilters
    extends ConfigurationFilters {
    eventDefinitionId?: string;
    eventCode?: string;
}

interface CreateTriggerBase {
    code: string;
    name: string;
    description?: string | null;
    metadata?: ConfigurationObject | null;
}

export type CreateNotificationTriggerDto =
    CreateTriggerBase &
        (
            | {
                  eventDefinitionId: string;
                  eventCode?: never;
              }
            | {
                  eventCode: string;
                  eventDefinitionId?: never;
              }
        );

export interface UpdateNotificationTriggerDto {
    name?: string;
    description?: string | null;
    metadata?: ConfigurationObject | null;
}

// ======================================================
// TRIGGER VERSION ENUMS
// ======================================================

export type TriggerVersionStatus =
    | "DRAFT"
    | "PUBLISHED"
    | "RETIRED";

export type TriggerTemplateSelection =
    | "LATEST_PUBLISHED"
    | "FIXED_VERSION";

export type TriggerRecipientStrategy =
    | "AUDIENCE"
    | "EVENT_USERS"
    | "EVENT_MEMBERS"
    | "EVENT_ACTOR"
    | "EVENT_ENTITY_OWNER"
    | "CUSTOM_RESOLVER";

export type TriggerConditionOperator =
    | "EQ"
    | "NE"
    | "GT"
    | "GTE"
    | "LT"
    | "LTE"
    | "IN"
    | "NOT_IN"
    | "EXISTS"
    | "NOT_EXISTS";

export type TriggerComparisonType =
    | "STRING"
    | "NUMBER"
    | "DECIMAL"
    | "BOOLEAN"
    | "DATETIME";

export type TriggerConditionGroupOperator =
    | "AND"
    | "OR";

// ======================================================
// CONDITIONS
// ======================================================

export interface TriggerConditionLeaf {
    operator: TriggerConditionOperator;
    path: string;
    comparisonType?: TriggerComparisonType;
    value?: ConfigurationScalar | ConfigurationScalar[];
}

export interface TriggerConditionGroup {
    operator: TriggerConditionGroupOperator;
    conditions: TriggerCondition[];
}

export type TriggerCondition =
    | TriggerConditionLeaf
    | TriggerConditionGroup;

// ======================================================
// VARIABLE MAPPINGS
// ======================================================

export type TriggerVariableMapping =
    | {
          source: "EVENT";
          path: string;
          defaultValue?: ConfigurationScalar;
      }
    | {
          source: "STATIC";
          value: ConfigurationScalar;
          defaultValue?: ConfigurationScalar;
      };

export type TriggerVariableMappings =
    Record<string, TriggerVariableMapping>;

// ======================================================
// RECIPIENT CONFIGURATION
// ======================================================

export interface TriggerAudienceEventMapping {
    groupIndex: number;
    criteriaIndex: number;
    path: string;
}

// ======================================================
// TRIGGER VERSION CONFIGURATION
// ======================================================

export interface CreateTriggerVersionDto {
    templateId: string;
    templateVersionId?: string | null;

    templateSelection: TriggerTemplateSelection;

    channels: NotificationChannel[];

    recipientStrategy: TriggerRecipientStrategy;
    recipientConfig: ConfigurationObject;

    conditions?: TriggerCondition | null;

    variableMappings?: TriggerVariableMappings | null;

    priority?: NotificationPriority | null;

    executionOrder?: number;
    delaySeconds?: number;

    changeNotes?: string | null;
    metadata?: ConfigurationObject | null;
}

export type UpdateTriggerVersionDto =
    Partial<CreateTriggerVersionDto>;

export interface NotificationTriggerVersion
    extends CreateTriggerVersionDto {
    id: string;
    triggerId: string;

    versionNumber: number;
    status: TriggerVersionStatus;

    templateVersionId: string | null;

    conditions: TriggerCondition | null;
    variableMappings: TriggerVariableMappings | null;

    priority: NotificationPriority | null;

    executionOrder: number;
    delaySeconds: number;

    changeNotes: string | null;
    metadata: ConfigurationObject | null;

    createdAt: string;
    updatedAt: string;

    publishedAt: string | null;
    retiredAt: string | null;
}

export interface TriggerVersionFilters {
    page?: number;
    limit?: number;
    status?: TriggerVersionStatus;
}

// ======================================================
// TRIGGER HISTORY
// ======================================================

export interface NotificationTriggerHistory {
    id: string;
    triggerId: string;

    action: string;
    actorId: string | null;
    description: string | null;

    createdAt: string;
}

// ======================================================
// CONFIGURATION METADATA
// ======================================================

export interface TriggerConditionMetadata {
    operators: TriggerConditionOperator[];
    groups: TriggerConditionGroupOperator[];
    comparisonTypes: TriggerComparisonType[];
}

export interface NotificationConfigurationMetadata {
    channels: NotificationChannel[];
    priorities: NotificationPriority[];

    eventModules: string[];
    eventStatuses: string[];
    executionStatuses: string[];

    templateVariableTypes: string[];
    templateVariableSources: string[];

    templateSelections: TriggerTemplateSelection[];

    recipientStrategies: TriggerRecipientStrategy[];

    conditions: TriggerConditionMetadata;

    variableMappingSources: ("EVENT" | "STATIC")[];
}