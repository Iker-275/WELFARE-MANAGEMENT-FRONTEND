import type {
    DashboardProviderData,
    DashboardWidget,
} from "../../../types/DashboardRuntimeType";

import {
    formatDashboardValue,
} from "../../../utils/dashboardRuntimeUtils";

interface Props {
    widget: DashboardWidget;
    data: DashboardProviderData;
}

export default function DashboardStatWidget({
    widget,
    data,
}: Props) {
    const comparison = data.comparison;

    const change =
        comparison?.percentageChange;

    const comparisonAvailable =
        comparison?.available !== false &&
        typeof change === "number" &&
        Number.isFinite(change);

    const progress =
        Math.max(
            0,
            Math.min(100, Number(data.value) || 0),
        );

    return (
        <div className="space-y-3">
            <div className="
                break-words text-2xl font-bold
                tracking-tight text-gray-900
                dark:text-white xl:text-3xl
            ">
                {formatDashboardValue(
                    data,
                    widget.format,
                )}
            </div>

            {widget.type === "PROGRESS" && (
                <div
                    role="progressbar"
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={progress}
                    aria-label={widget.title}
                    className="
                        h-2 overflow-hidden rounded-full
                        bg-gray-100 dark:bg-gray-800
                    "
                >
                    <div
                        className="
                            h-full rounded-full
                            bg-brand-500
                        "
                        style={{
                            width: `${progress}%`,
                        }}
                    />
                </div>
            )}

            {typeof data.numerator === "number" &&
                typeof data.denominator === "number" && (
                    <p className="
                        text-xs text-gray-500
                        dark:text-gray-400
                    ">
                        {data.numerator.toLocaleString()}
                        {" of "}
                        {data.denominator.toLocaleString()}
                    </p>
                )}

            {comparisonAvailable && (
                <div className="
                    flex flex-wrap items-center
                    gap-2 text-xs
                ">
                    <span className="
                        rounded-full bg-gray-100
                        px-2 py-1 font-medium
                        text-gray-700 dark:bg-gray-800
                        dark:text-gray-300
                    ">
                        {change > 0 ? "+" : ""}
                        {change.toFixed(2)}%
                    </span>

                    <span className="
                        text-gray-500 dark:text-gray-400
                    ">
                        vs. previous period
                    </span>
                </div>
            )}
        </div>
    );
}