import type {
    AdminDashboardWidget,
    DashboardDefinition,
    DashboardWidgetPayload,
    DashboardAssignmentType,
} from "../types/DashboardAdminType";
import {
    validateWidgetConfiguration,
} from "./dashboardWidgetConfigurationUtils";
export const DASHBOARD_ASSIGNMENT_TYPES:
    DashboardAssignmentType[] = [
        "USER_TYPE",
        "ROLE",
        "ORGANIZATION_POSITION",
        "USER",
        "REGION",
        "BRANCH",
        "CHAPTER",
        "COUNTY",
        "GROUP",
    ];

export const ASSIGNMENT_TARGET_FIELDS = {
    USER_TYPE: "userType",
    ROLE: "roleId",
    ORGANIZATION_POSITION: "positionId",
    USER: "userId",
    REGION: "regionId",
    BRANCH: "branchId",
    CHAPTER: "chapterId",
    COUNTY: "countyId",
    GROUP: "groupId",
} as const;

export const DASHBOARD_DATE_PRESETS = [
    "ALL_TIME",
    "TODAY",
    "THIS_WEEK",
    "THIS_MONTH",
    "THIS_QUARTER",
    "THIS_YEAR",
    "LAST_7_DAYS",
    "LAST_30_DAYS",
    "LAST_MONTH",
    "LAST_YEAR",
    "CUSTOM",
] as const;

export const DASHBOARD_FILTER_KEYS = [
    "dateFrom",
    "dateTo",
    "timezone",
    "regionId",
    "branchId",
    "chapterId",
    "countyId",
    "groupId",
    "memberId",
    "contributionPlanId",
    "contributionPeriodId",
    "paymentProviderId",
    "claimType",
    "workflowId",
    "meetingId",
    "electionId",
    "status",
    "channel",
    "gender",
    "groupBy",
    "limit",
] as const;

export const DASHBOARD_INPUT_CLASS =
    "h-11 w-full rounded-lg border border-gray-300 " +
    "bg-white px-3 text-sm text-gray-700 " +
    "outline-none focus:border-brand-500 " +
    "dark:border-gray-700 dark:bg-gray-900 " +
    "dark:text-gray-200 disabled:opacity-50";

export const DASHBOARD_BUTTON_CLASS =
    "rounded-lg border border-gray-300 px-4 py-2 " +
    "text-sm font-medium text-gray-700 " +
    "hover:bg-gray-50 dark:border-gray-700 " +
    "dark:text-gray-200 dark:hover:bg-gray-800 " +
    "disabled:opacity-50";

export const DASHBOARD_PRIMARY_CLASS =
    "rounded-lg bg-brand-500 px-4 py-2 " +
    "text-sm font-medium text-white " +
    "hover:bg-brand-600 disabled:opacity-50";

export const DASHBOARD_PANEL_CLASS =
    "rounded-2xl border border-gray-200 bg-white " +
    "p-5 dark:border-gray-800 dark:bg-white/[0.03]";

export function normalizeDashboardCode(value: string) {
    return value
        .trim()
        .toUpperCase()
        .replace(/[^A-Z0-9_]+/g, "_")
        .replace(/^_+|_+$/g, "");
}

export function createWidgetPayload(
    definition: DashboardDefinition,
    existing: DashboardWidgetPayload[],
): DashboardWidgetPayload {
    let code = definition.code;

    let suffix = 2;

    while (existing.some((widget) => widget.code === code)) {
        code = `${definition.code}_${suffix++}`;
    }

    const widgetType = definition.defaultWidgetType;

    const isStat = [
        "STAT_CARD",
        "SUMMARY_CARD",
        "PROGRESS",
    ].includes(widgetType);

    const isTable = [
        "DATA_TABLE",
        "RECENT_TABLE",
    ].includes(widgetType);

    const config: DashboardWidgetPayload["config"] = {};

    if (
        definition.supportedFilters.includes("limit") &&
        definition.defaultLimit
    ) {
        config.limit = definition.defaultLimit;
    }

    if (definition.supportedGroupings.length) {
        config.groupBy =
            definition.supportedGroupings.includes("MONTH")
                ? "MONTH"
                : definition.supportedGroupings[0];
    }

    return {
        providerCode: definition.code,
        code,
        title: definition.name,
        description: definition.description ?? null,

        widgetType,
        dataScope: definition.defaultScope,

        displayOrder: existing.length + 1,

        columnSpan: isStat ? 3 : isTable ? 12 : 6,

        rowSpan: isStat ? 1 : 2,

        config,

        filterConfig: {
            enabledFilters: [],
            defaults: {},
        },

        formatConfig: {},

        isVisible: true,
    };
}

export function toWidgetPayload(
    widget: AdminDashboardWidget,
    definitions: DashboardDefinition[],
): DashboardWidgetPayload {
    const providerCode =
        widget.providerCode ??
        widget.widgetDefinition?.code ??
        definitions.find(
            (definition) =>
                definition.id === widget.widgetDefinitionId,
        )?.code;

    if (!providerCode) {
        throw new Error(
            `Unable to resolve provider for ${widget.title}.`,
        );
    }

    return {
        providerCode,

        code: widget.code,
        title: widget.title,
        description: widget.description ?? null,

        widgetType: widget.widgetType,
        dataScope: widget.dataScope,

        displayOrder: widget.displayOrder,
        columnSpan: widget.columnSpan,
        rowSpan: widget.rowSpan,

        config: structuredClone(widget.config ?? {}),

        filterConfig: structuredClone(
            widget.filterConfig ?? {
                enabledFilters: [],
                defaults: {},
            },
        ),

        formatConfig: structuredClone(
            widget.formatConfig ?? {},
        ),

        isVisible: widget.isVisible,
    };
}

export function reorderDashboardWidgets(
    widgets: DashboardWidgetPayload[],
    index: number,
    direction: -1 | 1,
) {
    const nextIndex = index + direction;

    if (
        nextIndex < 0 ||
        nextIndex >= widgets.length
    ) {
        return widgets;
    }

    const result = [...widgets];

    [result[index], result[nextIndex]] = [
        result[nextIndex],
        result[index],
    ];

    return result.map((widget, position) => ({
        ...widget,
        displayOrder: position + 1,
    }));
}

export function validateDashboardWidgets(
    widgets: DashboardWidgetPayload[],
    definitions: DashboardDefinition[],
): string | null {
    if (widgets.length > 60) {
        return "A dashboard cannot contain more than 60 widgets.";
    }

    const codes = new Set<string>();

    for (const widget of widgets) {
        if (!widget.code.trim() || !widget.title.trim()) {
            return "Every widget requires a code and title.";
        }

        if (codes.has(widget.code)) {
            return `Duplicate widget code: ${widget.code}.`;
        }

        codes.add(widget.code);

        const definition = definitions.find(
            (item) => item.code === widget.providerCode,
        );

        if (!definition?.isExecutable) {
            return `Provider ${widget.providerCode} is unavailable.`;
        }
        const configurationError =
            validateWidgetConfiguration(
                widget,
                definition,
            );

        if (configurationError) {
            return configurationError;
        }

        if (
            !definition.supportedWidgetTypes.includes(
                widget.widgetType,
            )
        ) {
            return `Unsupported widget type for ${widget.title}.`;
        }

        if (
            !definition.supportedScopes.includes(
                widget.dataScope,
            )
        ) {
            return `Unsupported data scope for ${widget.title}.`;
        }

        if (
            widget.config.groupBy &&
            !definition.supportedGroupings.includes(
                widget.config.groupBy,
            )
        ) {
            return `Unsupported grouping for ${widget.title}.`;
        }

        if (
            widget.config.comparison &&
            !definition.supportsComparison
        ) {
            return `Comparison is unavailable for ${widget.title}.`;
        }

        if (
            !Number.isInteger(widget.columnSpan) ||
            widget.columnSpan < 1 ||
            widget.columnSpan > 12
        ) {
            return `Invalid column span for ${widget.title}.`;
        }

        if (
            !Number.isInteger(widget.rowSpan) ||
            widget.rowSpan < 1
        ) {
            return `Invalid row span for ${widget.title}.`;
        }

        if (
            widget.config.limit !== undefined &&
            (
                !Number.isInteger(widget.config.limit) ||
                widget.config.limit < 1 ||
                widget.config.limit >
                (definition.maximumLimit ?? 100)
            )
        ) {
            return `Invalid record limit for ${widget.title}.`;
        }

    }

    return null;
}