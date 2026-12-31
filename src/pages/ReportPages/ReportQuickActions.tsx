import {
    Link,
} from "react-router-dom";

import {
    useAuthorization,
} from "../../hooks/useAuthorization";

import {
    useReports,
} from "../../hooks/useReports";

import ReportExportButton from "../../components/reports/ReportExportButton";

import {
    normalizeReportFilters,
    REPORT_ACCESS_PERMISSIONS,
} from "../../utils/reportUtils";

import type {
    ReportFilters,
} from "../../types/ReportTypes";

import { reportStyles as styles, } from "../../components/reports/reportStyles"; 

interface Props {
    code: string;
    filters?: ReportFilters;
    disabled?: boolean;
}

export default function ReportQuickActions({
    code,
    filters = {},
    disabled = false,
}: Props) {
    const {
        ready,
        hasAllPermissions,
    } = useAuthorization();

    const canAccess =
        ready &&
        hasAllPermissions(
            REPORT_ACCESS_PERMISSIONS,
        );

    const {
        definitions,
        capabilities,
        loading,
    } = useReports(canAccess);

    const definition =
        definitions.find(
            (report) => report.code === code,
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

    const query =
        new URLSearchParams(
            normalized,
        ).toString();

    const path =
        `/reports/${code}${query ? `?${query}` : ""}`;

    return (
        <div className="
            flex flex-wrap items-center gap-2
        ">
            {!disabled && (
                <Link
                    to={path}
                    className={styles.secondaryButton}
                >
                    View report
                </Link>
            )}

            <ReportExportButton
                code={code}
                filters={normalized}
                formats={definition.formats}
                authorized={
                    capabilities?.canExport === true
                }
                disabled={disabled}
            />
        </div>
    );
}