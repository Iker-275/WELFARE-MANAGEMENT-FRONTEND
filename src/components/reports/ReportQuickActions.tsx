import { Link } from "react-router-dom";

import {
    useAuthorization,
} from "../../hooks/useAuthorization";

import {
    useReports,
} from "../../hooks/useReports";

import {
    ModuleIcon,
} from "../../icons/ModuleIcons";

import ReportExportButton
    from "./ReportExportButton";

import {
    normalizeReportFilters,
} from "../../utils/reportUtils";

import {
    REPORT_PERMISSIONS,
} from "../../config/reportPermissions";

import type {
    ReportFilters,
} from "../../types/ReportTypes";

import {
    reportStyles as styles,
} from "./reportStyles";

interface Props {
    code: string;

    filters?: ReportFilters;

    disabled?: boolean;

    disabledReason?: string;
}

export default function ReportQuickActions({
    code,

    filters = {},

    disabled = false,

    disabledReason,
}: Props) {
    const {
        ready,
        hasPermission,
    } = useAuthorization();

    const canAccess =
        ready &&
        hasPermission(
            REPORT_PERMISSIONS.ACCESS,
        );

    const {
        definitions,
        loading,
    } = useReports(canAccess);

    const definition =
        definitions.find(
            (report) =>
                report.code === code,
        );

    if (
        !canAccess ||
        loading ||
        !definition
    ) {
        return null;
    }

    const normalized =
        normalizeReportFilters(
            filters,
            definition,
        );

    const unsupportedFilters =
        Object.entries(filters).some(
            ([key, value]) =>
                Boolean(value?.trim()) &&
                !Object.prototype.hasOwnProperty.call(
                    definition.filters,
                    key,
                ),
        );

    const actionsDisabled =
        disabled ||
        unsupportedFilters;

    const reason =
        disabledReason ||
        "Quick reporting is unavailable with the current filters. Clear unsupported filters or use the Report Centre.";

    const query =
        new URLSearchParams(
            normalized,
        ).toString();

    const path =
        `/reports/${encodeURIComponent(code)}${
            query ? `?${query}` : ""
        }`;

    return (
        <div className="flex flex-col gap-1">
            <div className="flex flex-wrap items-center gap-2">
                {actionsDisabled ? (
                    <button
                        type="button"
                        disabled
                        title={reason}
                        className={styles.secondaryButton}
                    >
                        <ModuleIcon
                            name="reportDetails"
                            size={18}
                        />

                        View report
                    </button>
                ) : (
                    <Link
                        to={path}
                        className={styles.secondaryButton}
                    >
                        <ModuleIcon
                            name="reportDetails"
                            size={18}
                        />

                        View report
                    </Link>
                )}

                <ReportExportButton
                    code={code}

                    filters={normalized}

                    formats={definition.formats}

                    authorized={
                        definition.capabilities.canExport
                    }

                    disabled={actionsDisabled}
                />
            </div>

            {actionsDisabled && (
                <p className="max-w-xs text-xs text-gray-500 dark:text-gray-400">
                    {reason}
                </p>
            )}
        </div>
    );
}