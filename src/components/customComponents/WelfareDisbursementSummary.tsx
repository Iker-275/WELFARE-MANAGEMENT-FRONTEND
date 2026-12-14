import type {
    WelfareDisbursementSummary as Summary,
} from "../../types/WelfareClaimDisbursementType";

import WelfareClaimStatus from
    "./WelfareClaimStatus";

import {
    formatClaimAmount,
} from "../../utils/welfareClaimUtils";

import {
    getDisbursementProgress,
} from "../../utils/welfareClaimDisbursementUtils";

interface SummaryCardProps {
    label: string;
    value: string | number;
    valueClass?: string;
}

function SummaryCard({
    label,
    value,
    valueClass,
}: SummaryCardProps) {
    return (
        <div className="rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03]">
            <p className="text-sm text-gray-500 dark:text-gray-400">
                {label}
            </p>

            <p
                className={`mt-3 break-words text-xl font-semibold ${
                    valueClass ??
                    "text-gray-800 dark:text-white"
                }`}
            >
                {value}
            </p>
        </div>
    );
}

export default function WelfareDisbursementSummary({
    summary,
}: {
    summary: Summary;
}) {
    const progress =
        getDisbursementProgress(summary);

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <p className="text-sm text-gray-500">
                        Claim number
                    </p>

                    <h3 className="mt-1 font-semibold text-gray-800 dark:text-white">
                        {summary.claimNumber}
                    </h3>
                </div>

                <WelfareClaimStatus
                    status={summary.status}
                />
            </div>

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <SummaryCard
                    label="Approved amount"
                    value={formatClaimAmount(
                        summary.approvedAmount,
                        summary.currency,
                    )}
                />

                <SummaryCard
                    label="Total disbursed"
                    value={formatClaimAmount(
                        summary.disbursedAmount,
                        summary.currency,
                    )}
                    valueClass="text-green-600 dark:text-green-400"
                />

                <SummaryCard
                    label="Remaining balance"
                    value={formatClaimAmount(
                        summary.remainingAmount,
                        summary.currency,
                    )}
                    valueClass={
                        summary.isFullyDisbursed
                            ? "text-green-600 dark:text-green-400"
                            : "text-amber-600 dark:text-amber-400"
                    }
                />

                <SummaryCard
                    label="Disbursement records"
                    value={summary.disbursementCount}
                />
            </div>

            <div className="space-y-3 rounded-xl border border-gray-200 p-5 dark:border-gray-800">
                <div className="flex items-center justify-between">
                    <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                        Disbursement progress
                    </p>

                    <p className="text-sm font-semibold text-gray-800 dark:text-white">
                        {progress.toFixed(1)}%
                    </p>
                </div>

                <div
                    role="progressbar"
                    aria-label="Disbursement progress"
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={progress}
                    className="h-3 overflow-hidden rounded-full bg-gray-100 dark:bg-gray-800"
                >
                    <div
                        className="h-full rounded-full bg-green-500 transition-all"
                        style={{
                            width: `${progress}%`,
                        }}
                    />
                </div>

                <p className="text-xs text-gray-500">
                    {summary.isFullyDisbursed
                        ? "The approved amount has been fully disbursed."
                        : "The claim has an outstanding disbursement balance."}
                </p>
            </div>

            {summary.status === "CLOSED" && (
                <div className="rounded-lg border border-gray-200 bg-gray-50 p-4 text-sm text-gray-600 dark:border-gray-800 dark:bg-white/[0.03] dark:text-gray-400">
                    This welfare claim has been closed.
                    Its financial records remain available
                    for reference.
                </div>
            )}

            {summary.canClose && (
                <div className="rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-700 dark:border-green-500/30 dark:bg-green-500/10 dark:text-green-400">
                    The claim has been fully disbursed
                    and is eligible for closure.
                </div>
            )}
        </div>
    );
}