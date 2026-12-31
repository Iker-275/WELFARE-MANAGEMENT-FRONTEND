import OrganizationUnitDropdown
    from "../customDropdowns/OrganizationUnitDropdown";

import ReportMemberLookup
    from "./ReportMemberLookup";

import ReportEntityDropdown
    from "./ReportEntityDropdown";

import type {
    OrganizationUnitType,
} from "../../types/OrganizationUnitType";

import type {
    ReportDefinition,
    ReportFilters,
} from "../../types/ReportTypes";

import {
    getReportFilterLabel,
    humanizeReportValue,
} from "../../utils/reportUtils";

import {
    reportStyles as styles,
} from "./reportStyles";

// ======================================================
// ORGANIZATION FILTER TYPES
// ======================================================

const ORGANIZATION_TYPES:
    Record<string, OrganizationUnitType> = {
        regionId: "REGION",

        branchId: "BRANCH",

        chapterId: "CHAPTER",

        countyId: "COUNTY",

        groupId: "GROUP",
    };

// ======================================================
// SUPPORTED ENTITY FILTERS
// ======================================================

const ENTITY_FILTER_LABELS:
    Record<string, string> = {
        planId: "Contribution Plan",

        periodId: "Contribution Period",

        providerId: "Payment Provider",

        penaltyRuleId: "Penalty Rule",
    };

// ======================================================
// FILTER ORDER
// ======================================================

const FILTER_ORDER = [
    "dateFrom",

    "dateTo",

    "status",

    "method",

    "type",

    "source",

    "claimType",

    "planId",

    "periodId",

    "providerId",

    "penaltyRuleId",

    "regionId",

    "branchId",

    "chapterId",

    "countyId",

    "groupId",

    "memberId",

    "search",
];

// ======================================================
// PROPS
// ======================================================

interface Props {
    definition: ReportDefinition;

    filters: ReportFilters;

    onChange: (filters: ReportFilters) => void;

    onGenerate: () => void;

    disabled?: boolean;

    canGenerate?: boolean;
}

// ======================================================
// REPORT FILTER FORM
// ======================================================

export default function ReportFilterForm({
    definition,

    filters,

    onChange,

    onGenerate,

    disabled = false,

    canGenerate = false,
}: Props) {
    // ==================================================
    // UPDATE FILTER
    // ==================================================

    function update(
        key: string,

        value: string,
    ) {
        const next = {
            ...filters,

            [key]: value,
        };

        if (key === "planId") {
            delete next.periodId;
        }

        if (key === "regionId") {
            delete next.branchId;

            delete next.chapterId;

            delete next.groupId;

            delete next.countyId;

            delete next.memberId;
        }

        if (key === "branchId") {
            delete next.chapterId;

            delete next.groupId;

            delete next.memberId;
        }

        if (key === "chapterId") {
            delete next.groupId;

            delete next.memberId;
        }

        if (
            key === "countyId" ||
            key === "groupId"
        ) {
            delete next.memberId;
        }

        if (!value) {
            delete next[key];
        }

        onChange(next);
    }

    // ==================================================
    // ORDER AVAILABLE FILTERS
    // ==================================================

    const orderedKeys = [
        ...FILTER_ORDER.filter((key) =>
            Object.prototype.hasOwnProperty.call(
                definition.filters,

                key,
            ),
        ),

        ...Object.keys(definition.filters)
            .filter((key) =>
                !FILTER_ORDER.includes(key),
            ),
    ];

    // ==================================================
    // RENDER
    // ==================================================

    return (
        <form
            className={styles.panel}

            onSubmit={(event) => {
                event.preventDefault();

                if (
                    disabled ||
                    !canGenerate
                ) {
                    return;
                }

                onGenerate();
            }}
        >
            <div className="mb-5">
                <h2 className="
                    text-lg font-semibold
                    text-gray-800 dark:text-white
                ">
                    Report filters
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                    Leave filters empty to include all
                    authorized matching records.
                </p>

                {definition.dateField && (
                    <p className="mt-2 text-xs text-gray-500">
                        Date basis: {
                            humanizeReportValue(
                                definition.dateField,
                            )
                        }
                    </p>
                )}

                {!canGenerate && (
                    <p className="
                        mt-3 rounded-lg
                        border border-gray-200
                        bg-gray-50 p-3
                        text-sm text-gray-600
                        dark:border-gray-700
                        dark:bg-gray-800
                        dark:text-gray-300
                    ">
                        You have access to this report
                        workspace, but you do not have
                        permission to generate reports.
                    </p>
                )}
            </div>

            <div className="
                grid grid-cols-1 gap-4
                sm:grid-cols-2 xl:grid-cols-3
            ">
                {orderedKeys.map((key) => {
                    const config =
                        definition.filters[key];

                    const label =
                        ENTITY_FILTER_LABELS[key] ??
                        getReportFilterLabel(key);

                    const value =
                        filters[key] ?? "";

                    const organizationType =
                        ORGANIZATION_TYPES[key];

                    // ==============================
                    // ORGANIZATION DROPDOWNS
                    // ==============================

                    if (organizationType) {
                        return (
                            <OrganizationUnitDropdown
                                key={key}

                                type={organizationType}

                                label={label}

                                value={value}

                                onChange={(next) =>
                                    update(key, next)
                                }

                                activeOnly={false}

                                disabled={disabled}

                                filters={{
                                    regionId:
                                        key !== "regionId"
                                            ? filters.regionId
                                            : undefined,

                                    branchId:
                                        key === "chapterId" ||
                                        key === "groupId"
                                            ? filters.branchId
                                            : undefined,

                                    chapterId:
                                        key === "groupId"
                                            ? filters.chapterId
                                            : undefined,
                                }}
                            />
                        );
                    }

                    // ==============================
                    // MEMBER LOOKUP
                    // ==============================

                    if (key === "memberId") {
                        return (
                            <ReportMemberLookup
                                key={key}

                                value={value}

                                filters={filters}

                                disabled={disabled}

                                onChange={(next) =>
                                    update(key, next)
                                }
                            />
                        );
                    }

                    // ==============================
                    // REPORT ENTITY DROPDOWNS
                    // ==============================

                    if (
                        config.type === "UUID" &&
                        Object.prototype.hasOwnProperty.call(
                            ENTITY_FILTER_LABELS,

                            key,
                        )
                    ) {
                        return (
                            <ReportEntityDropdown
                                key={`${definition.code}-${key}`}

                                code={definition.code}

                                field={key}

                                label={label}

                                value={value}

                                planId={
                                    key === "periodId"
                                        ? filters.planId
                                        : undefined
                                }

                                disabled={disabled}

                                onChange={(next) =>
                                    update(key, next)
                                }
                            />
                        );
                    }

                    // Never render raw UUID inputs.

                    if (config.type === "UUID") {
                        return null;
                    }

                    // ==============================
                    // STANDARD FILTERS
                    // ==============================

                    return (
                        <div key={key}>
                            <label
                                htmlFor={`report-${key}`}

                                className={styles.label}
                            >
                                {label}
                            </label>

                            {config.type === "ENUM" ? (
                                <select
                                    id={`report-${key}`}

                                    className={styles.input}

                                    value={value}

                                    disabled={disabled}

                                    onChange={(event) =>
                                        update(
                                            key,

                                            event.target.value,
                                        )
                                    }
                                >
                                    <option value="">
                                        All {label.toLowerCase()}
                                    </option>

                                    {(config.values ?? [])
                                        .map((option) => (
                                            <option
                                                key={option}

                                                value={option}
                                            >
                                                {humanizeReportValue(
                                                    option,
                                                )}
                                            </option>
                                        ))}
                                </select>
                            ) : (
                                <input
                                    id={`report-${key}`}

                                    className={styles.input}

                                    type={
                                        config.type === "DATE"
                                            ? "date"
                                            : "text"
                                    }

                                    value={value}

                                    disabled={disabled}

                                    maxLength={
                                        config.type === "TEXT"
                                            ? 150
                                            : undefined
                                    }

                                    onChange={(event) =>
                                        update(
                                            key,

                                            event.target.value,
                                        )
                                    }
                                />
                            )}
                        </div>
                    );
                })}
            </div>

            {/* =====================================
                FORM ACTIONS
            ===================================== */}

            <div className="
                mt-6 flex flex-wrap
                justify-end gap-3
            ">
                <button
                    type="button"

                    disabled={disabled}

                    className={styles.secondaryButton}

                    onClick={() => onChange({})}
                >
                    Clear filters
                </button>

                <button
                    type="submit"

                    disabled={
                        disabled ||
                        !canGenerate
                    }

                    className={styles.primaryButton}
                >
                    {disabled
                        ? "Generating..."
                        : "Generate report"}
                </button>
            </div>
        </form>
    );
}