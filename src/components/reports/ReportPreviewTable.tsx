import type {
    ReportPreview,
} from "../../types/ReportTypes";

import {
    formatReportCell,
    formatReportNumber,
} from "../../utils/reportUtils";

import {
    reportStyles as styles,
} from "./reportStyles";

interface Props {
    report: ReportPreview;
    loading?: boolean;

    onPageChange: (page: number) => void;

    onLimitChange: (limit: number) => void;
}

export default function ReportPreviewTable({
    report,
    loading = false,
    onPageChange,
    onLimitChange,
}: Props) {
    const {
        page,
        limit,
        total,
        totalPages,
    } = report.pagination;

    const first =
        report.rows.length > 0
            ? (page - 1) * limit + 1
            : 0;

    const last =
        report.rows.length > 0
            ? first + report.rows.length - 1
            : 0;

    return (
        <section className="
            overflow-hidden rounded-2xl
            border border-gray-200 bg-white
            dark:border-gray-800 dark:bg-gray-900
        ">
            <div className="
                flex flex-wrap items-center
                justify-between gap-3 p-5
            ">
                <div>
                    <h2 className="
                        text-lg font-semibold
                        text-gray-800 dark:text-white
                    ">
                        Detailed records
                    </h2>

                    <p className="mt-1 text-sm text-gray-500">
                        {formatReportNumber(total)}
                        {" "}matching records
                    </p>
                </div>

                <select
                    aria-label="Records per page"
                    className={`${styles.input} !w-auto`}
                    value={limit}
                    disabled={loading}
                    onChange={(event) =>
                        onLimitChange(
                            Number(event.target.value),
                        )
                    }
                >
                    {[10, 25, 50, 100].map((size) => (
                        <option
                            key={size}
                            value={size}
                        >
                            {size} per page
                        </option>
                    ))}
                </select>
            </div>

            <div
                aria-busy={loading}
                className="overflow-x-auto"
            >
                <table className="
                    w-full min-w-max border-collapse
                    text-sm
                ">
                    <thead className="
                        bg-gray-50 dark:bg-gray-800
                    ">
                        <tr>
                            <th className="
                                px-4 py-3 text-left
                                font-medium text-gray-500
                            ">
                                #
                            </th>

                            {report.columns.map((column) => (
                                <th
                                    key={column.key}
                                    className={`
                                        whitespace-nowrap
                                        px-4 py-3 font-medium
                                        text-gray-600
                                        dark:text-gray-300
                                        ${
                                            column.type === "MONEY" ||
                                            column.type === "NUMBER"
                                                ? "text-right"
                                                : "text-left"
                                        }
                                    `}
                                >
                                    {column.label}
                                </th>
                            ))}
                        </tr>
                    </thead>

                    <tbody>
                        {report.rows.map((row, index) => (
                            <tr
                                key={`${page}-${index}`}
                                className="
                                    border-t border-gray-100
                                    hover:bg-gray-50
                                    dark:border-gray-800
                                    dark:hover:bg-gray-800/50
                                "
                            >
                                <td className="
                                    px-4 py-3 text-gray-500
                                ">
                                    {first + index}
                                </td>

                                {report.columns.map((column) => (
                                    <td
                                        key={column.key}
                                        className={`
                                            whitespace-nowrap
                                            px-4 py-3
                                            text-gray-700
                                            dark:text-gray-300
                                            ${
                                                column.type === "MONEY" ||
                                                column.type === "NUMBER"
                                                    ? "text-right tabular-nums"
                                                    : "text-left"
                                            }
                                        `}
                                    >
                                        {formatReportCell(
                                            row[column.key],
                                            column,
                                        )}
                                    </td>
                                ))}
                            </tr>
                        ))}

                        {report.rows.length === 0 && (
                            <tr>
                                <td
                                    colSpan={
                                        report.columns.length + 1
                                    }
                                    className="
                                        px-5 py-16 text-center
                                        text-gray-500
                                    "
                                >
                                    No records match the
                                    selected report filters.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            <div className="
                flex flex-wrap items-center
                justify-between gap-3
                border-t border-gray-200 p-4
                dark:border-gray-800
            ">
                <p className="text-sm text-gray-500">
                    Showing {first}–{last} of {total}
                </p>

                <div className="flex items-center gap-3">
                    <button
                        type="button"
                        className={styles.secondaryButton}
                        disabled={loading || page <= 1}
                        onClick={() =>
                            onPageChange(page - 1)
                        }
                    >
                        Previous
                    </button>

                    <span className="text-sm text-gray-500">
                        {page} / {Math.max(totalPages, 1)}
                    </span>

                    <button
                        type="button"
                        className={styles.secondaryButton}
                        disabled={
                            loading ||
                            page >= totalPages
                        }
                        onClick={() =>
                            onPageChange(page + 1)
                        }
                    >
                        Next
                    </button>
                </div>
            </div>
        </section>
    );
}