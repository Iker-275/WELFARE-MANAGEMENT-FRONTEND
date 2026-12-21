import axios from "axios";

import type {
    DashboardFilters,
    DashboardFilterKey,
    DashboardProviderData,
    DashboardWidgetResult,
    DashboardDataResponse,
    DashboardWidgetFormat,
} from "../types/DashboardRuntimeType";
import {
    formatDashboardCurrency,
    formatDashboardElapsedTime,
    formatDashboardDisplayValue,
} from "./dashboardFormattingUtils";
export function getDashboardError(
    error: unknown,
    fallback = "Unable to load dashboard.",
): string {
    if (axios.isAxiosError(error)) {
        return (
            error.response?.data?.message ??
            fallback
        );
    }

    return error instanceof Error
        ? error.message
        : fallback;
}

export function normalizeWidgetResults(
    widgets: DashboardDataResponse["widgets"],
): Record<string, DashboardWidgetResult> {
    if (!Array.isArray(widgets)) {
        return widgets ?? {};
    }

    return Object.fromEntries(
        widgets
            .filter(
                (widget) =>
                    typeof widget.widgetId === "string",
            )
            .map(
                (widget) => [
                    widget.widgetId!,
                    widget,
                ],
            ),
    );
}

export function humanizeDashboardText(
    value: string,
): string {
    return value
        .replace(/([a-z])([A-Z])/g, "$1 $2")
        .replace(/_/g, " ")
        .toLowerCase()
        .replace(/\b\w/g, (letter) =>
            letter.toUpperCase(),
        );
}

export function sanitizeDashboardFilters(
    filters: DashboardFilters,
    enabledFilters: DashboardFilterKey[],
): DashboardFilters {
    const result: DashboardFilters = {};

    for (const key of enabledFilters) {
        const value = filters[key];

        if (
            value === undefined ||
            value === null ||
            value === ""
        ) {
            continue;
        }

        result[key] = value;
    }

    return result;
}

export function validateRuntimeFilters(
    filters: DashboardFilters,
): string | null {
    const { dateFrom, dateTo, limit } = filters;

    if (Boolean(dateFrom) !== Boolean(dateTo)) {
        return "Select both the start and end dates.";
    }

    if (
        dateFrom &&
        dateTo &&
        String(dateFrom) > String(dateTo)
    ) {
        return "The start date must not be after the end date.";
    }

    if (
        limit !== undefined &&
        (
            !Number.isInteger(Number(limit)) ||
            Number(limit) < 1 ||
            Number(limit) > 100
        )
    ) {
        return "Limit must be between 1 and 100.";
    }

    return null;
}

export function formatDashboardMoney(
    value: number | string,
    currency: string,
    format: DashboardWidgetFormat = {},
): string {
    return formatDashboardCurrency(
        value,
        currency,
        format,
    );
}

export function formatDashboardDuration(
    seconds: number,
    format: DashboardWidgetFormat = {},
): string {
    return formatDashboardElapsedTime(
        seconds,
        format,
    );
}

export function formatDashboardValue(
    data: DashboardProviderData,
    format: DashboardWidgetFormat = {},
): string {
    return formatDashboardDisplayValue(
        data,
        format,
    );
}

export function formatDashboardCell(
    value: unknown,
): string {
    if (
        value === null ||
        value === undefined
    ) {
        return "—";
    }

    if (typeof value === "boolean") {
        return value ? "Yes" : "No";
    }

    if (typeof value === "number") {
        return value.toLocaleString("en-KE");
    }

    if (typeof value === "string") {
        if (
            /^\d{4}-\d{2}-\d{2}T/.test(value)
        ) {
            const date = new Date(value);

            if (!Number.isNaN(date.getTime())) {
                return date.toLocaleString("en-KE", {
                    dateStyle: "medium",
                    timeStyle: "short",
                });
            }
        }

        if (/^[A-Z][A-Z_]+$/.test(value)) {
            return humanizeDashboardText(value);
        }

        return value;
    }

    if (Array.isArray(value)) {
        return value
            .map(formatDashboardCell)
            .join(", ");
    }

    if (typeof value === "object") {
        const record =
            value as Record<string, unknown>;

        const profile =
            record.profile as
                | Record<string, unknown>
                | undefined;

        const name = [
            record.firstName ?? profile?.firstName,
            record.lastName ?? profile?.lastName,
        ]
            .filter(Boolean)
            .join(" ");

        if (name) {
            return name;
        }

        const label =
            record.name ??
            record.title ??
            record.label ??
            record.displayName ??
            record.membershipNumber ??
            record.claimNumber;

        return typeof label === "string"
            ? label
            : "—";
    }

    return "—";
}