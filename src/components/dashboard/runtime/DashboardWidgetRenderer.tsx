import type {
    DashboardWidget,
    DashboardWidgetResult,
} from "../../../types/DashboardRuntimeType";

import DashboardStatWidget
    from "./DashboardStatWidget";

import DashboardChartWidget
    from "./DashboardChartWidget";

import DashboardRecordsWidget
    from "./DashboardRecordsWidget";

interface Props {
    widget: DashboardWidget;
    result?: DashboardWidgetResult;
    loading?: boolean;
    onRefresh: () => void;
}

const CHART_TYPES = new Set([
    "LINE_CHART",
    "AREA_CHART",
    "BAR_CHART",
    "STACKED_BAR_CHART",
    "PIE_CHART",
    "DONUT_CHART",
]);

const STAT_TYPES = new Set([
    "STAT_CARD",
    "SUMMARY_CARD",
    "PROGRESS",
]);

export default function DashboardWidgetRenderer({
    widget,
    result,
    loading = false,
    onRefresh,
}: Props) {
    const unavailable =
        !widget.isAvailable ||
        result?.status === "UNAVAILABLE";

    const forbidden =
        result?.status === "FORBIDDEN";

    const failed =
        result?.status === "ERROR";

    const data =
        result?.status === "SUCCESS"
            ? result.data
            : undefined;

    return (
        <section className="
            h-full min-w-0 rounded-2xl
            border border-gray-200
            bg-white p-5
            dark:border-gray-800
            dark:bg-white/[0.03]
        ">
            <div className="
                mb-4 flex items-start
                justify-between gap-3
            ">
                <div className="min-w-0">
                    <h3 className="
                        text-sm font-semibold
                        text-gray-700
                        dark:text-gray-200
                    ">
                        {widget.title}
                    </h3>

                    {widget.description && (
                        <p className="
                            mt-1 text-xs text-gray-500
                            dark:text-gray-400
                        ">
                            {widget.description}
                        </p>
                    )}
                </div>

                {!forbidden &&
                    widget.isAvailable && (
                        <button
                            type="button"
                            title="Refresh widget"
                            aria-label={`Refresh ${widget.title}`}
                            onClick={onRefresh}
                            disabled={loading}
                            className="
                                shrink-0 rounded-lg
                                p-1.5 text-gray-400
                                hover:bg-gray-100
                                hover:text-gray-700
                                dark:hover:bg-gray-800
                                dark:hover:text-gray-200
                                disabled:opacity-40
                            "
                        >
                            <svg
                                width="17"
                                height="17"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.8"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                className={
                                    loading
                                        ? "animate-spin"
                                        : ""
                                }
                            >
                                <path d="M20 7v5h-5" />
                                <path d="M4 17v-5h5" />
                                <path d="M6 8a7 7 0 0 1 12-2l2 6" />
                                <path d="M18 16a7 7 0 0 1-12 2l-2-6" />
                            </svg>
                        </button>
                    )}
            </div>

            {loading ? (
                <div
                    aria-busy="true"
                    className="animate-pulse space-y-3"
                >
                    <div className="
                        h-8 w-2/3 rounded-lg
                        bg-gray-100 dark:bg-gray-800
                    " />

                    <div className="
                        h-3 w-1/2 rounded
                        bg-gray-100 dark:bg-gray-800
                    " />

                    {CHART_TYPES.has(widget.type) && (
                        <div className="
                            h-44 rounded-lg
                            bg-gray-100 dark:bg-gray-800
                        " />
                    )}
                </div>
            ) : forbidden ? (
                <p className="
                    py-4 text-sm text-gray-500
                    dark:text-gray-400
                ">
                    You do not have access to this data.
                </p>
            ) : unavailable ? (
                <p className="
                    py-4 text-sm text-gray-500
                    dark:text-gray-400
                ">
                    This widget is currently unavailable.
                </p>
            ) : failed ? (
                <div className="space-y-3 py-2">
                    <p className="text-sm text-red-500">
                        {result?.error?.message ??
                            "Unable to load this widget."}
                    </p>

                    <button
                        type="button"
                        onClick={onRefresh}
                        className="
                            text-sm font-medium
                            text-brand-500
                        "
                    >
                        Try again
                    </button>
                </div>
            ) : !data ? (
                <p className="
                    py-4 text-sm text-gray-500
                    dark:text-gray-400
                ">
                    No data loaded.
                </p>
            ) : CHART_TYPES.has(widget.type) ? (
                <DashboardChartWidget
                    widget={widget}
                    data={data}
                />
            ) : STAT_TYPES.has(widget.type) &&
                data.value !== undefined ? (
                <DashboardStatWidget
                    widget={widget}
                    data={data}
                />
            ) : (
                <DashboardRecordsWidget
                    widget={widget}
                    data={data}
                />
            )}
        </section>
    );
}