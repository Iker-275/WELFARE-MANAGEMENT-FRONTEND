import type {
    ReportPreview,
} from "../../types/ReportTypes";

import {
    formatReportNumber,
} from "../../utils/reportUtils";

interface Props {
    report: ReportPreview;
}

export default function ReportSummary({
    report,
}: Props) {
    return (
        <section>
            <div className="mb-4">
                <h2 className="
                    text-lg font-semibold
                    text-gray-800 dark:text-white
                ">
                    Report summary
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                    Totals represent all matching records,
                    not only the current page.
                </p>
            </div>

            <div className="
                grid grid-cols-1 gap-4
                sm:grid-cols-2 xl:grid-cols-4
            ">
                <div className="
                    rounded-xl border border-gray-200
                    bg-white p-4
                    dark:border-gray-800 dark:bg-gray-900
                ">
                    <p className="text-sm text-gray-500">
                        Matching records
                    </p>

                    <p className="
                        mt-2 text-2xl font-semibold
                        text-gray-800 dark:text-white
                    ">
                        {formatReportNumber(
                            report.recordCount,
                        )}
                    </p>
                </div>

                {report.summary.map((item, index) => (
                    <div
                        key={`${item.label}-${item.currency ?? ""}-${index}`}
                        className="
                            rounded-xl border border-gray-200
                            bg-white p-4
                            dark:border-gray-800
                            dark:bg-gray-900
                        "
                    >
                        <p className="text-sm text-gray-500">
                            {item.label}
                        </p>

                        <p className="
                            mt-2 break-words text-xl
                            font-semibold text-gray-800
                            dark:text-white
                        ">
                            {item.currency && (
                                <span className="
                                    mr-1 text-xs
                                    font-medium text-gray-500
                                ">
                                    {item.currency}
                                </span>
                            )}

                            {formatReportNumber(
                                item.value,
                                item.currency ? 2 : 0,
                            )}
                        </p>
                    </div>
                ))}
            </div>
        </section>
    );
}