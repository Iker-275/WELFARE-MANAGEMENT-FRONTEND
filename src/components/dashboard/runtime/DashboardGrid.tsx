import type {
    DashboardWidget,
    DashboardWidgetResult,
} from "../../../types/DashboardRuntimeType";

import DashboardWidgetRenderer
    from "./DashboardWidgetRenderer";

interface Props {
    widgets: DashboardWidget[];
    results: Record<string, DashboardWidgetResult>;
    loading: boolean;
    loadingWidgets: Record<string, boolean>;
    onRefreshWidget: (widgetId: string) => void;
}

const DESKTOP_SPANS: Record<number, string> = {
    1: "lg:col-span-1",
    2: "lg:col-span-2",
    3: "lg:col-span-3",
    4: "lg:col-span-4",
    5: "lg:col-span-5",
    6: "lg:col-span-6",
    7: "lg:col-span-7",
    8: "lg:col-span-8",
    9: "lg:col-span-9",
    10: "lg:col-span-10",
    11: "lg:col-span-11",
    12: "lg:col-span-12",
};

export default function DashboardGrid({
    widgets,
    results,
    loading,
    loadingWidgets,
    onRefreshWidget,
}: Props) {
    const orderedWidgets =
        [...widgets].sort(
            (left, right) =>
                left.layout.displayOrder -
                right.layout.displayOrder,
        );

    if (!orderedWidgets.length) {
        return (
            <div className="
                rounded-2xl border border-gray-200
                bg-white p-10 text-center
                dark:border-gray-800
                dark:bg-white/[0.03]
            ">
                <p className="
                    text-sm text-gray-500
                    dark:text-gray-400
                ">
                    No widgets have been configured
                    for this dashboard.
                </p>
            </div>
        );
    }

    return (
        <div className="
            grid grid-cols-12
            items-stretch gap-4 md:gap-6
        ">
            {orderedWidgets.map((widget) => {
                const span =
                    Math.max(
                        1,
                        Math.min(
                            12,
                            widget.layout.columnSpan,
                        ),
                    );

                return (
                    <div
                        key={widget.id}
                        className={[
                            "col-span-12 min-w-0",

                            span <= 6
                                ? "sm:col-span-6"
                                : "sm:col-span-12",

                            DESKTOP_SPANS[span] ??
                            "lg:col-span-12",
                        ].join(" ")}
                    >
                        <DashboardWidgetRenderer
                            widget={widget}
                            result={results[widget.id]}
                            loading={
                                loading ||
                                Boolean(
                                    loadingWidgets[widget.id],
                                )
                            }
                            onRefresh={() =>
                                onRefreshWidget(widget.id)
                            }
                        />
                    </div>
                );
            })}
        </div>
    );
}