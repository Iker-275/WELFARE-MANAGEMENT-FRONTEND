import type {
    NotificationScheduleStatistics as Statistics,
} from "../../types/NotificationScheduleType";

import {
    formatScheduleDate,
    formatScheduleEnum,
} from "../../utils/notificationScheduleUtils";

import {
    NotificationFeedback,
    notificationSecondaryButtonClass,
} from "./NotificationSharedComponents";

interface Props {
    statistics: Statistics | null;

    loading?: boolean;

    error?: string | null;

    onRefresh: () => void;
}

export default function NotificationScheduleStatistics({
    statistics,
    loading = false,
    error,
    onRefresh,
}: Props) {
    return (
        <div className="space-y-5">
            <div className="flex items-center justify-between">
                <h3 className="font-semibold dark:text-white">
                    Execution statistics
                </h3>

                <button
                    type="button"
                    disabled={loading}
                    className={notificationSecondaryButtonClass}
                    onClick={onRefresh}
                >
                    Refresh statistics
                </button>
            </div>

            <NotificationFeedback error={error} />

            {loading && (
                <p className="text-sm text-gray-500">
                    Loading statistics...
                </p>
            )}

            {statistics && (
                <>
                    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                        {[
                            {
                                label: "Total occurrences",
                                value: statistics.occurrenceCount,
                            },
                            {
                                label: "Total executions",
                                value: statistics.executions.total,
                            },
                            {
                                label: "Unresolved executions",
                                value: statistics.executions.unresolved,
                            },
                            {
                                label: "Terminal executions",
                                value: statistics.executions.terminal,
                            },
                        ].map((item) => (
                            <div
                                key={item.label}
                                className="rounded-xl border border-gray-200 p-4 dark:border-gray-800"
                            >
                                <p className="text-sm text-gray-500">
                                    {item.label}
                                </p>

                                <p className="mt-2 text-2xl font-semibold dark:text-white">
                                    {item.value}
                                </p>
                            </div>
                        ))}
                    </div>

                    <div className="rounded-xl border border-gray-200 p-5 dark:border-gray-800">
                        <h4 className="mb-4 font-medium dark:text-white">
                            Execution status breakdown
                        </h4>

                        <div className="space-y-4">
                            {Object.entries(
                                statistics.executions.byStatus,
                            ).map(([status, count]) => {
                                const percentage =
                                    statistics.executions.total > 0
                                        ? (
                                            count /
                                            statistics.executions.total
                                        ) * 100
                                        : 0;

                                return (
                                    <div
                                        key={status}
                                        className="space-y-2"
                                    >
                                        <div className="flex justify-between text-sm dark:text-gray-300">
                                            <span>
                                                {formatScheduleEnum(status)}
                                            </span>

                                            <span>
                                                {count}
                                            </span>
                                        </div>

                                        <div className="h-2 overflow-hidden rounded-full bg-gray-100 dark:bg-gray-800">
                                            <div
                                                className="h-full rounded-full bg-brand-500"
                                                style={{
                                                    width: `${Math.min(
                                                        100,
                                                        Math.max(
                                                            0,
                                                            percentage,
                                                        ),
                                                    )}%`,
                                                }}
                                            />
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    <p className="text-xs text-gray-500">
                        Generated at{" "}
                        {formatScheduleDate(
                            statistics.generatedAt,
                        )}
                    </p>
                </>
            )}
        </div>
    );
}