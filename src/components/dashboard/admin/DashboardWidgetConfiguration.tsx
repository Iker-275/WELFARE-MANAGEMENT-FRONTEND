import type {
    DashboardDefinition,
    DashboardWidgetPayload,
} from "../../../types/DashboardAdminType";

import type {
    DashboardFilterKey,
} from "../../../types/DashboardRuntimeType";

import {
    DASHBOARD_INPUT_CLASS as inputClass,
} from "../../../utils/dashboardAdminUtils";

import {
    humanizeDashboardText,
} from "../../../utils/dashboardRuntimeUtils";

import DashboardWidgetFilterTargetSelect
    from "./DashboardWidgetFilterTargetSelect";

// ======================================================
// COMPONENT PROPS
// ======================================================

interface Props {
    widget: DashboardWidgetPayload;

    definition: DashboardDefinition;

    onChange: (
        patch: Partial<DashboardWidgetPayload>,
    ) => void;

    disabled?: boolean;
}

// ======================================================
// CONFIGURATION TYPES
// ======================================================

type FilterConfig =
    NonNullable<
        DashboardWidgetPayload["filterConfig"]
    >;

type FilterDefaults =
    NonNullable<
        FilterConfig["defaults"]
    >;

type FormatConfig =
    NonNullable<
        DashboardWidgetPayload["formatConfig"]
    >;

type FormatType =
    NonNullable<
        FormatConfig["type"]
    >;

// ======================================================
// SUPPORTED DISPLAY FORMATS
// ======================================================

const FORMAT_TYPES: FormatType[] = [
    "NUMBER",
    "CURRENCY",
    "PERCENTAGE",
    "DURATION",
    "TEXT",
    "DATE",
    "DATETIME",
];

// ======================================================
// SEARCHABLE PROVIDER FILTERS
// ======================================================

const SEARCHABLE_WIDGET_FILTERS =
    new Set<DashboardFilterKey>([
        "regionId",
        "branchId",
        "chapterId",
        "countyId",
        "groupId",
        "memberId",
        "contributionPlanId",
        "contributionPeriodId",
        "paymentProviderId",
        "workflowId",
        "meetingId",
        "electionId",
        "claimType",
        "status",
        "channel",
        "gender",
    ]);

// ======================================================
// FILTERS MANAGED BY THE WIDGET BUILDER
// ======================================================

// These values are already configured through widget.config.
// Do not expose duplicate configuration controls.

const CONFIG_FILTERS =
    new Set<DashboardFilterKey>([
        "groupBy",
        "limit",
    ]);

// ======================================================
// NUMERIC DISPLAY FORMATS
// ======================================================

const NUMERIC_FORMAT_TYPES =
    new Set<FormatType>([
        "NUMBER",
        "CURRENCY",
        "PERCENTAGE",
    ]);

// ======================================================
// DEFAULT DISPLAY FORMAT
// ======================================================

function defaultFormat(
    resultType: string,
): FormatType {
    switch (resultType) {
        case "MONEY":
            return "CURRENCY";

        case "PERCENTAGE":
            return "PERCENTAGE";

        case "DURATION":
            return "DURATION";

        case "NUMBER":
            return "NUMBER";

        default:
            return "TEXT";
    }
}

// ======================================================
// COMPONENT
// ======================================================

export default function DashboardWidgetConfiguration({
    widget,
    definition,
    onChange,
    disabled = false,
}: Props) {

    // ==================================================
    // CURRENT FILTER CONFIGURATION
    // ==================================================

    const filterConfig: FilterConfig =
        widget.filterConfig ?? {
            enabledFilters: [],
            defaults: {},
        };

    const enabledFilters =
        filterConfig.enabledFilters ?? [];

    const defaults: FilterDefaults =
        filterConfig.defaults ?? {};

    // ==================================================
    // CURRENT DISPLAY CONFIGURATION
    // ==================================================

    const format =
        widget.formatConfig ?? {};

    const formatType =
        format.type ??
        defaultFormat(
            definition.resultType,
        );

    const isNumericFormat =
        NUMERIC_FORMAT_TYPES.has(
            formatType,
        );

    // ==================================================
    // PROVIDER-SUPPORTED FILTERS
    // ==================================================

    const supportedFilters =
        definition.supportedFilters.filter(
            (key) =>
                !CONFIG_FILTERS.has(key),
        );

    const hasFilterConfiguration =
        enabledFilters.length > 0 ||
        Object.keys(defaults).length > 0;

    const hasFormatConfiguration =
        Object.keys(format).length > 0;

    // ==================================================
    // UPDATE FILTER CONFIGURATION
    // ==================================================

    function updateFilters(
        next: FilterConfig,
    ) {
        if (disabled) {
            return;
        }

        onChange({
            filterConfig: next,
        });
    }

    // ==================================================
    // ENABLE OR DISABLE FILTER
    // ==================================================

    function toggleFilter(
        key: DashboardFilterKey,
        enabled: boolean,
    ) {
        if (disabled) {
            return;
        }

        if (
            !supportedFilters.includes(key)
        ) {
            return;
        }

        const nextDefaults: FilterDefaults = {
            ...defaults,
        };

        const nextEnabled =
            new Set<DashboardFilterKey>(
                enabledFilters,
            );

        if (enabled) {
            nextEnabled.add(key);

        } else {
            nextEnabled.delete(key);

            delete nextDefaults[key];
        }

        updateFilters({
            ...filterConfig,

            enabledFilters: [
                ...nextEnabled,
            ],

            defaults:
                nextDefaults,
        });
    }

    // ==================================================
    // UPDATE FILTER DEFAULT
    // ==================================================

    function updateDefault(
        key: DashboardFilterKey,

        value:
            | string
            | undefined,
    ) {
        if (disabled) {
            return;
        }

        if (
            !supportedFilters.includes(key) ||
            !enabledFilters.includes(key)
        ) {
            return;
        }

        const nextDefaults: FilterDefaults = {
            ...defaults,
        };

        const normalizedValue =
            value?.trim();

        if (
            normalizedValue === undefined ||
            normalizedValue === ""
        ) {
            delete nextDefaults[key];

        } else {
            nextDefaults[key] =
                normalizedValue;
        }

        updateFilters({
            ...filterConfig,

            defaults:
                nextDefaults,
        });
    }

    // ==================================================
    // CLEAR FILTER CONFIGURATION
    // ==================================================

    function clearFilterDefaults() {
        if (
            disabled ||
            !hasFilterConfiguration
        ) {
            return;
        }

        updateFilters({
            ...filterConfig,

            enabledFilters: [],

            defaults: {},
        });
    }

    // ==================================================
    // UPDATE DISPLAY FORMATTING
    // ==================================================

    function updateFormat(
        patch: Partial<FormatConfig>,
    ) {
        if (disabled) {
            return;
        }

        onChange({
            formatConfig: {
                ...format,
                ...patch,
            },
        });
    }

    // ==================================================
    // CHANGE DISPLAY FORMAT TYPE
    // ==================================================

    function changeFormatType(
        type: FormatType,
    ) {
        if (disabled) {
            return;
        }

        if (!FORMAT_TYPES.includes(type)) {
            return;
        }

        const next: FormatConfig = {
            type,
        };

        // Preserve numeric formatting only for
        // compatible display format types.

        if (
            NUMERIC_FORMAT_TYPES.has(type)
        ) {
            next.decimalPlaces =
                format.decimalPlaces ?? 2;

            next.compact =
                format.compact ?? false;
        }

        // Currency applies only to currency formatting.

        if (type === "CURRENCY") {
            next.currency =
                format.currency ?? "KES";
        }

        onChange({
            formatConfig: next,
        });
    }

    // ==================================================
    // RESTORE AUTOMATIC FORMATTING
    // ==================================================

    function restoreAutomaticFormatting() {
        if (
            disabled ||
            !hasFormatConfiguration
        ) {
            return;
        }

        onChange({
            formatConfig: {},
        });
    }

    // ==================================================
    // RENDER FILTER DEFAULT INPUT
    // ==================================================

    function renderDefaultInput(
        key: DashboardFilterKey,
    ) {
        const rawValue =
            defaults[key];

        const value =
            rawValue === undefined ||
            rawValue === null

                ? ""

                : String(rawValue);

        // ==============================================
        // SEARCHABLE BUSINESS AND ENUM OPTIONS
        // ==============================================

        if (
            SEARCHABLE_WIDGET_FILTERS.has(key)
        ) {
            return (
                <DashboardWidgetFilterTargetSelect
                    providerCode={
                        definition.code
                    }

                    dataScope={
                        widget.dataScope
                    }

                    filter={key}

                    value={
                        value || undefined
                    }

                    disabled={disabled}

                    onChange={(nextValue) =>
                        updateDefault(
                            key,
                            nextValue,
                        )
                    }
                />
            );
        }

        // ==============================================
        // DATE FILTERS
        // ==============================================

        if (
            key === "dateFrom" ||
            key === "dateTo"
        ) {
            const minimum =
                key === "dateTo" &&
                typeof defaults.dateFrom === "string"

                    ? defaults.dateFrom

                    : undefined;

            const maximum =
                key === "dateFrom" &&
                typeof defaults.dateTo === "string"

                    ? defaults.dateTo

                    : undefined;

            return (
                <input
                    type="date"

                    className={inputClass}

                    value={value}

                    min={minimum}

                    max={maximum}

                    disabled={disabled}

                    aria-label={
                        humanizeDashboardText(key)
                    }

                    onChange={(event) =>
                        updateDefault(
                            key,
                            event.target.value,
                        )
                    }
                />
            );
        }

        // ==============================================
        // TIMEZONE FILTER
        // ==============================================

        if (key === "timezone") {
            return (
                <div className="space-y-1">
                    <input
                        type="text"

                        className={inputClass}

                        value={value}

                        disabled={disabled}

                        maxLength={100}

                        placeholder="Africa/Nairobi"

                        aria-label="Timezone"

                        onChange={(event) =>
                            updateDefault(
                                key,
                                event.target.value,
                            )
                        }
                    />

                    <p className="
                        text-xs text-gray-500
                        dark:text-gray-400
                    ">
                        Use a valid IANA timezone,
                        for example Africa/Nairobi
                        or UTC.
                    </p>
                </div>
            );
        }

        // ==============================================
        // GENERIC FILTER FALLBACK
        // ==============================================

        return (
            <input
                type="text"

                className={inputClass}

                value={value}

                disabled={disabled}

                placeholder="Optional default value"

                aria-label={
                    humanizeDashboardText(key)
                }

                onChange={(event) =>
                    updateDefault(
                        key,
                        event.target.value,
                    )
                }
            />
        );
    }

    // ==================================================
    // RENDER COMPONENT
    // ==================================================

    return (
        <div className="space-y-5">

            {/* ==========================================
                WIDGET FILTER DEFAULTS
            =========================================== */}

            <section className="
                space-y-4 rounded-xl border
                border-gray-200 p-4
                dark:border-gray-700
            ">

                {/* FILTER HEADER */}

                <div className="
                    flex flex-wrap items-start
                    justify-between gap-3
                ">
                    <div>
                        <h4 className="
                            text-sm font-semibold
                            text-gray-800
                            dark:text-white
                        ">
                            Widget filters
                        </h4>

                        <p className="
                            mt-1 text-xs
                            text-gray-500
                            dark:text-gray-400
                        ">
                            Configure optional defaults
                            supported by this data provider.
                            Dashboard-level filters may
                            override these defaults.
                        </p>
                    </div>

                    {disabled && (
                        <span className="
                            rounded-full bg-gray-100
                            px-3 py-1 text-xs
                            font-medium text-gray-600
                            dark:bg-gray-800
                            dark:text-gray-300
                        ">
                            Read only
                        </span>
                    )}
                </div>

                {/* PROVIDER AND SCOPE INFORMATION */}

                <div className="
                    rounded-lg bg-gray-50 p-3
                    dark:bg-white/[0.03]
                ">
                    <div className="
                        grid grid-cols-1 gap-3
                        sm:grid-cols-2
                    ">
                        <div>
                            <p className="
                                text-xs text-gray-500
                                dark:text-gray-400
                            ">
                                Data provider
                            </p>

                            <p className="
                                mt-1 break-words
                                text-sm font-medium
                                text-gray-700
                                dark:text-gray-300
                            ">
                                {definition.name}
                            </p>
                        </div>

                        <div>
                            <p className="
                                text-xs text-gray-500
                                dark:text-gray-400
                            ">
                                Data scope
                            </p>

                            <p className="
                                mt-1 text-sm font-medium
                                text-gray-700
                                dark:text-gray-300
                            ">
                                {humanizeDashboardText(
                                    widget.dataScope,
                                )}
                            </p>
                        </div>
                    </div>

                    <p className="
                        mt-3 text-xs text-gray-500
                        dark:text-gray-400
                    ">
                        Available filter options are
                        restricted by your permissions
                        and the selected data scope.
                    </p>
                </div>

                {/* NO SUPPORTED FILTERS */}

                {!supportedFilters.length && (
                    <p className="
                        rounded-lg bg-gray-50 p-3
                        text-sm text-gray-500
                        dark:bg-white/[0.03]
                        dark:text-gray-400
                    ">
                        This provider has no configurable
                        widget filters.
                    </p>
                )}

                {/* FILTER CONFIGURATION LIST */}

                {supportedFilters.map((key) => {
                    const enabled =
                        enabledFilters.includes(key);

                    const hasDefault =
                        defaults[key] !== undefined &&
                        defaults[key] !== null &&
                        defaults[key] !== "";

                    return (
                        <div
                            key={key}

                            className="
                                space-y-3 rounded-lg
                                border border-gray-200
                                p-3 dark:border-gray-700
                            "
                        >
                            {/* FILTER ENABLE CONTROL */}

                            <div className="
                                flex flex-wrap
                                items-center
                                justify-between gap-2
                            ">
                                <label className="
                                    flex items-center gap-2
                                    text-sm font-medium
                                    text-gray-700
                                    dark:text-gray-300
                                ">
                                    <input
                                        type="checkbox"

                                        checked={enabled}

                                        disabled={disabled}

                                        onChange={(event) =>
                                            toggleFilter(
                                                key,
                                                event.target.checked,
                                            )
                                        }
                                    />

                                    {humanizeDashboardText(
                                        key,
                                    )}
                                </label>

                                {enabled && hasDefault && (
                                    <span className="
                                        rounded-full
                                        bg-brand-50
                                        px-2 py-1 text-xs
                                        text-brand-600
                                        dark:bg-brand-500/10
                                        dark:text-brand-400
                                    ">
                                        Default configured
                                    </span>
                                )}
                            </div>

                            {/* FILTER DEFAULT CONTROL */}

                            {enabled && (
                                <div className="space-y-2">
                                    <p className="
                                        text-xs text-gray-500
                                        dark:text-gray-400
                                    ">
                                        Default value
                                        (optional)
                                    </p>

                                    {renderDefaultInput(
                                        key,
                                    )}
                                </div>
                            )}
                        </div>
                    );
                })}

                {/* CLEAR FILTER CONFIGURATION */}

                {!disabled &&
                    hasFilterConfiguration && (
                        <button
                            type="button"

                            className="
                                text-sm font-medium
                                text-brand-500
                                hover:text-brand-600
                            "

                            onClick={
                                clearFilterDefaults
                            }
                        >
                            Clear widget filter defaults
                        </button>
                    )}
            </section>

            {/* ==========================================
                DISPLAY FORMATTING
            =========================================== */}

            <section className="
                space-y-4 rounded-xl border
                border-gray-200 p-4
                dark:border-gray-700
            ">

                {/* FORMATTING HEADER */}

                <div>
                    <h4 className="
                        text-sm font-semibold
                        text-gray-800
                        dark:text-white
                    ">
                        Display formatting
                    </h4>

                    <p className="
                        mt-1 text-xs text-gray-500
                        dark:text-gray-400
                    ">
                        Controls presentation only.
                        Underlying data remains unchanged.
                    </p>
                </div>

                {/* FORMAT TYPE */}

                <label className="block space-y-1">
                    <span className="
                        text-sm text-gray-700
                        dark:text-gray-300
                    ">
                        Format type
                    </span>

                    <select
                        className={inputClass}

                        value={formatType}

                        disabled={disabled}

                        onChange={(event) =>
                            changeFormatType(
                                event.target.value,
                            )
                        }
                    >
                        {FORMAT_TYPES.map((type) => (
                            <option
                                key={type}
                                value={type}
                            >
                                {humanizeDashboardText(
                                    type,
                                )}
                            </option>
                        ))}
                    </select>
                </label>

                {/* CURRENCY CONFIGURATION */}

                {formatType === "CURRENCY" && (
                    <label className="block space-y-1">
                        <span className="
                            text-sm text-gray-700
                            dark:text-gray-300
                        ">
                            Currency code
                        </span>

                        <input
                            type="text"

                            className={inputClass}

                            value={
                                format.currency ?? "KES"
                            }

                            maxLength={3}

                            disabled={disabled}

                            placeholder="KES"

                            onChange={(event) =>
                                updateFormat({
                                    currency:
                                        event.target.value
                                            .toUpperCase(),
                                })
                            }
                        />

                        <span className="
                            block text-xs
                            text-gray-500
                            dark:text-gray-400
                        ">
                            Formatting does not perform
                            currency conversion.
                        </span>
                    </label>
                )}

                {/* NUMERIC FORMATTING */}

                {isNumericFormat && (
                    <>
                        {/* DECIMAL PLACES */}

                        <label className="
                            block space-y-1
                        ">
                            <span className="
                                text-sm text-gray-700
                                dark:text-gray-300
                            ">
                                Decimal places
                            </span>

                            <select
                                className={inputClass}

                                value={
                                    format.decimalPlaces ?? 2
                                }

                                disabled={disabled}

                                onChange={(event) =>
                                    updateFormat({
                                        decimalPlaces:
                                            Number(
                                                event.target.value,
                                            ),
                                    })
                                }
                            >
                                {[0, 1, 2, 3, 4].map(
                                    (value) => (
                                        <option
                                            key={value}
                                            value={value}
                                        >
                                            {value}
                                        </option>
                                    ),
                                )}
                            </select>
                        </label>

                        {/* COMPACT NUMBER FORMATTING */}

                        <label className="
                            flex items-center gap-2
                            text-sm text-gray-700
                            dark:text-gray-300
                        ">
                            <input
                                type="checkbox"

                                checked={
                                    format.compact ?? false
                                }

                                disabled={disabled}

                                onChange={(event) =>
                                    updateFormat({
                                        compact:
                                            event.target.checked,
                                    })
                                }
                            />

                            Compact numbers
                            (1K, 1M, 1B)
                        </label>
                    </>
                )}

                {/* RESTORE AUTOMATIC FORMATTING */}

                {!disabled &&
                    hasFormatConfiguration && (
                        <button
                            type="button"

                            className="
                                text-sm font-medium
                                text-brand-500
                                hover:text-brand-600
                            "

                            onClick={
                                restoreAutomaticFormatting
                            }
                        >
                            Restore automatic formatting
                        </button>
                    )}
            </section>
        </div>
    );
}