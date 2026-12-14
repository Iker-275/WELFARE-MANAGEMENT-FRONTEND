import { Link } from "react-router-dom";

import type {
    PendingWelfareDisbursement,
} from "../../../types/WelfareClaimDisbursementType";

import WelfareClaimStatus from
    "../../customComponents/WelfareClaimStatus";

import {
    formatClaimAmount,
    formatClaimDate,
    formatClaimEnum,
} from "../../../utils/welfareClaimUtils";

import {
    getDisbursementProgress,
} from "../../../utils/welfareClaimDisbursementUtils";

interface Props {
    disbursements: PendingWelfareDisbursement[];
    loading: boolean;
}

export default function WelfarePendingDisbursementsTable({
    disbursements,
    loading,
}: Props) {
    const headerClass =
        "px-5 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400";

    const cellClass =
        "px-5 py-4 text-sm text-gray-700 dark:text-gray-300";

    return (
        <div className="overflow-hidden rounded-xl border border-gray-200 dark:border-gray-800">
            <div className="overflow-x-auto">
                <table className="w-full min-w-[1250px]">
                    <thead className="border-b border-gray-100 bg-gray-50 dark:border-gray-800 dark:bg-gray-900">
                        <tr>
                            {[
                                "Claim",
                                "Claim type",
                                "Approved amount",
                                "Disbursed",
                                "Remaining",
                                "Progress",
                                "Status",
                                "Approved at",
                                "Actions",
                            ].map((header) => (
                                <th
                                    key={header}
                                    className={headerClass}
                                >
                                    {header}
                                </th>
                            ))}
                        </tr>
                    </thead>

                    <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                        {loading ? (
                            <tr>
                                <td
                                    colSpan={9}
                                    className="py-12 text-center text-sm text-gray-500"
                                >
                                    Loading pending disbursements...
                                </td>
                            </tr>
                        ) : disbursements.length === 0 ? (
                            <tr>
                                <td
                                    colSpan={9}
                                    className="py-12 text-center text-sm text-gray-500"
                                >
                                    No pending disbursements found.
                                </td>
                            </tr>
                        ) : (
                            disbursements.map((claim) => {
                                const summary =
                                    claim.disbursementSummary;

                                const progress =
                                    getDisbursementProgress(
                                        summary,
                                    );

                                return (
                                    <tr
                                        key={claim.id}
                                        className="hover:bg-gray-50 dark:hover:bg-white/[0.02]"
                                    >
                                        <td className={cellClass}>
                                            <Link
                                                to={`/welfare-disbursements/${claim.id}`}
                                                className="font-medium text-brand-500 hover:underline"
                                            >
                                                {claim.claimNumber}
                                            </Link>

                                            <p className="mt-1 max-w-[200px] truncate text-xs text-gray-500">
                                                {claim.title}
                                            </p>
                                        </td>

                                        <td className={cellClass}>
                                            {formatClaimEnum(
                                                claim.claimType,
                                            )}
                                        </td>

                                        <td className={cellClass}>
                                            <span className="whitespace-nowrap font-medium">
                                                {formatClaimAmount(
                                                    summary.approvedAmount,
                                                    summary.currency,
                                                )}
                                            </span>
                                        </td>

                                        <td className={cellClass}>
                                            <span className="whitespace-nowrap font-medium text-green-600 dark:text-green-400">
                                                {formatClaimAmount(
                                                    summary.disbursedAmount,
                                                    summary.currency,
                                                )}
                                            </span>
                                        </td>

                                        <td className={cellClass}>
                                            <span className="whitespace-nowrap font-medium text-amber-600 dark:text-amber-400">
                                                {formatClaimAmount(
                                                    summary.remainingAmount,
                                                    summary.currency,
                                                )}
                                            </span>
                                        </td>

                                        <td className={cellClass}>
                                            <div className="min-w-24 space-y-2">
                                                <p className="text-xs">
                                                    {progress.toFixed(1)}%
                                                </p>

                                                <div className="h-2 overflow-hidden rounded-full bg-gray-100 dark:bg-gray-800">
                                                    <div
                                                        className="h-full rounded-full bg-green-500"
                                                        style={{
                                                            width: `${progress}%`,
                                                        }}
                                                    />
                                                </div>
                                            </div>
                                        </td>

                                        <td className={cellClass}>
                                            <WelfareClaimStatus
                                                status={summary.status}
                                            />
                                        </td>

                                        <td className={cellClass}>
                                            {formatClaimDate(
                                                claim.approvedAt,
                                            )}
                                        </td>

                                        <td className={cellClass}>
                                            <Link
                                                to={`/welfare-disbursements/${claim.id}`}
                                                className="whitespace-nowrap text-xs font-medium text-brand-500 hover:underline"
                                            >
                                                View disbursements
                                            </Link>
                                        </td>
                                    </tr>
                                );
                            })
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}