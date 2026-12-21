export type DashboardDataScope =
    | "SELF"
    | "ASSIGNED"
    | "REGION"
    | "BRANCH"
    | "CHAPTER"
    | "COUNTY"
    | "GROUP"
    | "GLOBAL";

export type DashboardWidgetType =
    | "STAT_CARD"
    | "SUMMARY_CARD"
    | "PROGRESS"
    | "LINE_CHART"
    | "AREA_CHART"
    | "BAR_CHART"
    | "STACKED_BAR_CHART"
    | "PIE_CHART"
    | "DONUT_CHART"
    | "RECENT_TABLE"
    | "DATA_TABLE"
    | "UPCOMING_LIST"
    | "ACTION_LIST"
    | "ACTIVITY_FEED"
    | "QUICK_ACTIONS";

export type DashboardResultType =
    | "NUMBER"
    | "MONEY"
    | "PERCENTAGE"
    | "SUMMARY"
    | "TIME_SERIES"
    | "BREAKDOWN"
    | "RECORDS"
    | "ACTIONS"
    | "DURATION";

export type DashboardFilterKey =
    | "dateFrom"
    | "dateTo"
    | "timezone"
    | "regionId"
    | "branchId"
    | "chapterId"
    | "countyId"
    | "groupId"
    | "memberId"
    | "contributionPlanId"
    | "contributionPeriodId"
    | "paymentProviderId"
    | "claimType"
    | "workflowId"
    | "meetingId"
    | "electionId"
    | "status"
    | "channel"
    | "gender"
    | "groupBy"
    | "limit";

export type DashboardDatePreset =
    | "ALL_TIME"
    | "TODAY"
    | "THIS_WEEK"
    | "THIS_MONTH"
    | "THIS_QUARTER"
    | "THIS_YEAR"
    | "LAST_7_DAYS"
    | "LAST_30_DAYS"
    | "LAST_MONTH"
    | "LAST_YEAR"
    | "CUSTOM";

export type DashboardFilters = Partial<
    Record<DashboardFilterKey, string | number>
>;

export interface DashboardApiResponse<T> {
    success: boolean;
    message?: string;
    data: T;
}

export interface DashboardListItem {
    id: string;
    code: string;
    name: string;
    description?: string | null;
    version: number;
    priority: number;
    isAssignedDefault: boolean;
    isPreferred: boolean;
}

export interface DashboardListResponse {
    items: DashboardListItem[];
    count: number;
    defaultDashboardId: string | null;
}

export interface DashboardFilterConfig {
    enabledFilters: DashboardFilterKey[];
    defaults: DashboardFilters;
    datePreset?: DashboardDatePreset | null;
}

export interface DashboardWidgetLayout {
    columnSpan: number;
    rowSpan: number;
    displayOrder: number;
}

export interface DashboardWidgetConfig {
    limit?: number;
    groupBy?: string;
    comparison?: boolean;
    [key: string]: unknown;
}



export interface DashboardWidget {
    id: string;
    code: string;
    title: string;
    description?: string | null;
    providerCode: string;
    category: string;
    resultType: DashboardResultType;
    type: DashboardWidgetType;
    dataScope: DashboardDataScope;
    layout: DashboardWidgetLayout;
    config: DashboardWidgetConfig;
    filterConfig: Record<string, unknown>;
    format: DashboardWidgetFormat;
    supportsComparison: boolean;
    isAvailable: boolean;
}

export interface DashboardPreferences {
    isDefault: boolean;
    filters: DashboardFilters;
    preferences: Record<string, unknown>;
}

export interface DashboardConfiguration {
    id: string;
    code: string;
    name: string;
    description?: string | null;
    version: number;
    layout: Record<string, unknown>;
    filterConfig: DashboardFilterConfig;
    preferences: DashboardPreferences | null;
    widgets: DashboardWidget[];
}

export type DashboardFilterInputType =
    | "SELECT"
    | "DATE"
    | "TIMEZONE"
    | "NUMBER"
    | "UNAVAILABLE";

export interface DashboardFilterOption {
    value: string;
    label: string;
}

export interface DashboardFilterDefinition {
    key: DashboardFilterKey;
    label: string;
    type: DashboardFilterInputType;
    options: DashboardFilterOption[];
    hasMore: boolean;
}

export interface DashboardFilterOptionsResponse {
    dashboardId: string;
    version: number;
    datePreset?: DashboardDatePreset | null;
    filters: DashboardFilterDefinition[];
}

export interface DashboardDataRequest {
    version: number;
    filters: DashboardFilters;
    widgetIds?: string[];
}

export interface DashboardWidgetDataRequest {
    version: number;
    filters: DashboardFilters;
}

export type DashboardWidgetStatus =
    | "SUCCESS"
    | "FORBIDDEN"
    | "UNAVAILABLE"
    | "ERROR";

export interface DashboardWidgetError {
    code: string;
    message: string;
}

export interface DashboardComparison {
    available?: boolean;
    status?: string;
    reason?: string;
    difference?: number | string;
    percentageChange?: number | null;
    percentagePointDifference?: number | null;
    direction?: string;
    previousValue?: number | string;
    [key: string]: unknown;
}

export interface DashboardChartPoint {
    key?: string;
    label?: string;
    value: number | string;
    currency?: string;
    [key: string]: unknown;
}

export interface DashboardProviderData {
    value?: number | string;
    unit?: string;
    currency?: string;
    numerator?: number;
    denominator?: number;
    items?: Record<string, unknown>[];
    points?: DashboardChartPoint[];
    count?: number;
    limit?: number;
    hasMore?: boolean;
    groupBy?: string;
    comparison?: DashboardComparison;
    [key: string]: unknown;
}

export interface DashboardWidgetResult {
    widgetId?: string;
    status: DashboardWidgetStatus;
    data?: DashboardProviderData;
    error?: DashboardWidgetError;
}

export interface DashboardDataResponse {
    dashboardId: string;
    version: number;
    generatedAt: string;
    filters: DashboardFilters;

    widgets:
        | Record<string, DashboardWidgetResult>
        | DashboardWidgetResult[];
}

export interface DashboardSingleWidgetResponse
    extends DashboardWidgetResult {
    dashboardId: string;
    version: number;
    generatedAt: string;
    widgetId: string;
}

export interface SaveDashboardPreferencesDto {
    isDefault?: boolean;
    filterConfig?: DashboardFilters;
    preferences?: Record<string, unknown>;
}

export interface DashboardWidgetFormat {
    type?:
        | "NUMBER"
        | "CURRENCY"
        | "PERCENTAGE"
        | "DURATION"
        | "TEXT"
        | "DATE"
        | "DATETIME";

    currency?: string;

    decimalPlaces?: number;

    compact?: boolean;

    // Backward compatibility with older configurations.
    decimals?: number;
    prefix?: string;
    suffix?: string;

    [key: string]: unknown;
}