import { useMemo } from "react";

import ReactApexChart from "react-apexcharts";

import type { ApexOptions } from "apexcharts";

import type {
    DashboardProviderData,
    DashboardWidget,
} from "../../../types/DashboardRuntimeType";

import {
    formatDashboardValue,
    humanizeDashboardText,
} from "../../../utils/dashboardRuntimeUtils";

interface Props {
    widget: DashboardWidget;
    data: DashboardProviderData;
}

export default function DashboardChartWidget({
    widget,
    data,
}: Props) {
    const points = useMemo(() => {
        const source =
            data.points ??
            data.items ??
            [];

        return source
            .map((item, index) => {
                const rawValue = item.value;

                if (
                    typeof rawValue !== "number" &&
                    typeof rawValue !== "string"
                ) {
                    return null;
                }

                const value = Number(rawValue);

                if (!Number.isFinite(value)) {
                    return null;
                }

                return {
                    label: String(
                        item.label ??
                        item.key ??
                        index + 1,
                    ),

                    value,

                    currency:
                        typeof item.currency === "string"
                            ? item.currency
                            : data.currency,
                };
            })
            .filter(
                (
                    item,
                ): item is NonNullable<typeof item> =>
                    item !== null,
            );

    }, [data]);

    const type =
        widget.type === "PIE_CHART"
            ? "pie"
            : widget.type === "DONUT_CHART"
                ? "donut"
                : widget.type === "AREA_CHART"
                    ? "area"
                    : widget.type === "LINE_CHART"
                        ? "line"
                        : "bar";

    const circular =
        type === "pie" || type === "donut";

    const currency =
        points.find((point) => point.currency)
            ?.currency;

    const currencies = new Set(
        points
            .map((point) => point.currency)
            .filter(Boolean),
    );

  const formatValue = (value: number): string => {
    return formatDashboardValue(
        {
            value,

            currency:
                currency ?? data.currency,

            unit:
                currency || data.currency
                    ? "CURRENCY"
                    : data.unit,
        },

        widget.format,
    );
};

    const options: ApexOptions = {
        chart: {
            toolbar: {
                show: false,
            },

            fontFamily: "inherit",

            animations: {
                enabled: false,
            },
        },

        colors: [
            "#465fff",
            "#12b76a",
            "#f79009",
            "#0ba5ec",
            "#875bf7",
            "#f04438",
        ],

        labels: points.map(
            (point) => point.label,
        ),

        xaxis: {
            categories: points.map(
                (point) => point.label,
            ),

            labels: {
                rotate: -30,

                style: {
                    colors: "#98a2b3",
                    fontSize: "11px",
                },
            },
        },

        yaxis: {
            labels: {
                formatter: formatValue,

                style: {
                    colors: "#98a2b3",
                    fontSize: "11px",
                },
            },
        },

        stroke: {
            curve: "smooth",
            width: circular ? 0 : 2,
        },

        dataLabels: {
            enabled: false,
        },

        grid: {
            borderColor: "#98a2b333",
            strokeDashArray: 4,
        },

        legend: {
            show: circular,
            position: "bottom",

            labels: {
                colors: "#98a2b3",
            },
        },

        plotOptions: {
            bar: {
                borderRadius: 4,
                columnWidth: "50%",
            },

            pie: {
                donut: {
                    size: "65%",
                },
            },
        },

        tooltip: {
            y: {
                formatter: formatValue,
            },
        },

        noData: {
            text: "No data available",
        },
    };

    if (!points.length) {
        return (
            <div className="
                flex min-h-48 items-center
                justify-center text-sm
                text-gray-500 dark:text-gray-400
            ">
                No data available for the selected filters.
            </div>
        );
    }

    if (
        currencies.size > 1 ||
        (
            circular &&
            points.some((point) => point.value < 0)
        )
    ) {
        return (
            <p className="
                py-8 text-sm text-gray-500
                dark:text-gray-400
            ">
                This data cannot be displayed using the
                configured chart.
            </p>
        );
    }

    const series = circular
        ? points.map((point) => point.value)
        : [
            {
                name: humanizeDashboardText(
                    widget.title,
                ),

                data: points.map(
                    (point) => point.value,
                ),
            },
        ];

    return (
        <div className="min-w-0 overflow-hidden">
            <ReactApexChart
                options={options}
                series={series}
                type={type}
                height={280}
                width="100%"
            />
        </div>
    );
}