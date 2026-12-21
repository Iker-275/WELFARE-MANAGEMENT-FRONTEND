import type {
    DashboardDataScope,
    DashboardWidgetType,
    DashboardResultType,
    DashboardFilterConfig,
    DashboardFilterKey,
} from "./DashboardRuntimeType";

export type DashboardStatus =
    | "ACTIVE"
    | "INACTIVE"
    | "ARCHIVED";

export type DashboardVersionStatus =
    | "DRAFT"
    | "PUBLISHED"
    | "RETIRED";

export type DashboardAssignmentType =
    | "USER_TYPE"
    | "ROLE"
    | "ORGANIZATION_POSITION"
    | "USER"
    | "REGION"
    | "BRANCH"
    | "CHAPTER"
    | "COUNTY"
    | "GROUP";

export interface DashboardPage<T> {
    items: T[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
    hasNext: boolean;
    hasPrevious: boolean;
}

export interface DashboardDefinition {
    id: string;
    code: string;
    name: string;
    description?: string | null;
    category: string;
    resultType: DashboardResultType;

    supportedWidgetTypes: DashboardWidgetType[];
    supportedScopes: DashboardDataScope[];
    supportedFilters: DashboardFilterKey[];
    supportedGroupings: string[];

    defaultWidgetType: DashboardWidgetType;
    defaultScope: DashboardDataScope;

    supportsComparison: boolean;
    defaultLimit?: number | null;
    maximumLimit?: number | null;

    isActive: boolean;
    isRegistered: boolean;
    isImplemented: boolean;
    isExecutable: boolean;
    isSystem: boolean;
}

export interface AdminDashboard {
    id: string;
    code: string;
    name: string;
    description?: string | null;
    status: DashboardStatus;
    isSystem: boolean;
    createdAt: string;
    updatedAt: string;
    archivedAt?: string | null;
}

export interface AdminDashboardVersion {
    id: string;
    dashboardId: string;
    versionNumber: number;
    status: DashboardVersionStatus;

    name?: string | null;
    description?: string | null;
    changeNotes?: string | null;

    layoutConfig: {
        columns?: number;
        gap?: number;
    };

    filterConfig: DashboardFilterConfig;

    publishedAt?: string | null;
    retiredAt?: string | null;
    createdAt: string;
    updatedAt: string;
}

export interface DashboardWidgetPayload {
    providerCode: string;
    code: string;
    title: string;
    description?: string | null;

    widgetType: DashboardWidgetType;
    dataScope: DashboardDataScope;

    displayOrder: number;
    columnSpan: number;
    rowSpan: number;

    config: {
        limit?: number;
        groupBy?: string;
        comparison?: boolean;
    };

    filterConfig: DashboardFilterConfig;

    formatConfig: {
        type?: string;
        currency?: string;
        decimalPlaces?: number;
        compact?: boolean;
    };

    isVisible: boolean;
}

export interface AdminDashboardWidget
    extends Omit<DashboardWidgetPayload, "providerCode"> {

    id: string;
    dashboardVersionId: string;
    widgetDefinitionId: string;

    widgetDefinition?: DashboardDefinition;

    providerCode?: string;

    createdAt: string;
    updatedAt: string;
}

export interface DashboardVersionPayload {
    name?: string;
    description?: string;
    changeNotes?: string;

    layoutConfig?: {
        columns?: number;
        gap?: number;
    };

    filterConfig?: DashboardFilterConfig;
}

export interface CreateDashboardPayload {
    code: string;
    name: string;
    description?: string;
    version?: DashboardVersionPayload;
}

export interface CreateDashboardDraftPayload
    extends DashboardVersionPayload {

    sourceVersionId?: string;
    copyWidgets?: boolean;
}

export interface DashboardAssignmentPayload {
    assignmentType: DashboardAssignmentType;

    userType?: string;
    roleId?: string;
    positionId?: string;
    userId?: string;
    regionId?: string;
    branchId?: string;
    chapterId?: string;
    countyId?: string;
    groupId?: string;

    priority: number;
    isDefault: boolean;
    isActive: boolean;

    startsAt?: string | null;
    endsAt?: string | null;
}

export interface AdminDashboardAssignment
    extends DashboardAssignmentPayload {

    id: string;
    dashboardId: string;
    assignmentKey: string;
    createdAt: string;
    updatedAt: string;
}

export interface DashboardListQuery {
    page?: number;
    limit?: number;
    search?: string;
    status?: DashboardStatus;
}

export interface DashboardDefinitionQuery {
    page?: number;
    limit?: number;
    search?: string;
    category?: string;
    dataScope?: DashboardDataScope;
    widgetType?: DashboardWidgetType;
    isActive?: boolean;
    executableOnly?: boolean;
}