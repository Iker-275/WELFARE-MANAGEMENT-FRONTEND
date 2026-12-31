import type {
    ReportCell,
    ReportColumn,
    ReportDefinition,
    ReportFilters,
    ReportCategory,
} from "../types/ReportTypes";

export const REPORT_ACCESS_PERMISSIONS = [
    "module.reports.access",
    "report.read",
] as const;

export const REPORT_EXPORT_PERMISSIONS = [
    ...REPORT_ACCESS_PERMISSIONS,
    "report.generate",
    "report.download",
] as const;

export const REPORT_CATEGORY_LABELS:
    Record<ReportCategory, string> = {
        FINANCIAL: "Financial Reports",
        WELFARE: "Welfare Reports",
        MEMBERSHIP: "Membership Reports",
        ADMINISTRATIVE: "Administrative Reports",
    };

export const REPORT_FILTER_LABELS:
    Record<string, string> = {
        search: "Search members",
        dateFrom: "From date",
        dateTo: "To date",

        memberId: "Member",
        regionId: "Region",
        branchId: "Branch",
        chapterId: "Chapter",
        countyId: "County",
        groupId: "Group",

        planId: "Contribution plan",
        periodId: "Contribution period",
        providerId: "Payment provider",
        penaltyRuleId: "Penalty rule",

        status: "Status",
        type: "Type",
        source: "Source",
        method: "Payment method",
        claimType: "Claim type",
    };

export function humanizeReportValue(
    value: string,
): string {
    return value
        .replace(/_/g, " ")
        .replace(/([a-z])([A-Z])/g, "$1 $2")
        .toLowerCase()
        .replace(/\b\w/g, (letter) =>
            letter.toUpperCase(),
        );
}

export function getReportFilterLabel(
    key: string,
): string {
    return REPORT_FILTER_LABELS[key] ??
        humanizeReportValue(key);
}

export function normalizeReportFilters(
    filters: ReportFilters,
    definition: ReportDefinition,
): ReportFilters {
    return Object.fromEntries(
        Object.entries(filters)
            .filter(([key, value]) =>
                Object.hasOwn(
                    definition.filters,
                    key,
                ) &&
                typeof value === "string" &&
                value.trim() !== "",
            )
            .map(([key, value]) => [
                key,
                value.trim(),
            ]),
    );
}

export function validateReportFilters(
    filters: ReportFilters,
): string | null {
    if (
        filters.dateFrom &&
        filters.dateTo &&
        filters.dateFrom > filters.dateTo
    ) {
        return "The start date cannot be after the end date.";
    }

    return null;
}

export function formatReportNumber(
    value: string | number,
    decimals = 0,
): string {
    const number = Number(value);

    if (!Number.isFinite(number)) {
        return String(value);
    }

    return new Intl.NumberFormat("en-KE", {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
    }).format(number);
}

export function formatReportCell(
    value: ReportCell | undefined,
    column: ReportColumn,
): string {
    if (
        value === null ||
        value === undefined ||
        value === ""
    ) {
        return "—";
    }

    if (column.type === "MONEY") {
        return formatReportNumber(
            String(value),
            2,
        );
    }

    if (column.type === "NUMBER") {
        return formatReportNumber(
            String(value),
        );
    }

    if (typeof value === "boolean") {
        return value ? "Yes" : "No";
    }

    if (
        typeof value === "string" &&
        /^[A-Z][A-Z_]+$/.test(value) &&
        column.key !== "currency"
    ) {
        return humanizeReportValue(value);
    }

    return String(value);
}