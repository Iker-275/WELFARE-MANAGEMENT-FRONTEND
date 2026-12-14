import type {
    WelfareClaimDisbursement,
} from "../../../types/WelfareClaimDisbursementType";

import {
    formatClaimAmount,
    formatClaimDate,
} from "../../../utils/welfareClaimUtils";

import {
    formatDisbursementMethod,
    getDisbursementRecorderName,
} from "../../../utils/welfareClaimDisbursementUtils";

interface Props {
    disbursements: WelfareClaimDisbursement[];
    loading: boolean;

    onView: (
        disbursement: WelfareClaimDisbursement,
    ) => void;
}

export default function WelfareClaimDisbursementsTable({
    disbursements,
    loading,
    onView,
}: Props) {
    const headerClass =
        "px-5 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400";

    const cellClass =
        "px-5 py-4 text-sm text-gray-700 dark:text-gray-300";

    return (
        <div className="overflow-hidden rounded-xl border border-gray-200 dark:border-gray-800">
            <div className="overflow-x-auto">
                <table className="w-full min-w-[1100px]">
                    <thead className="border-b border-gray-100 bg-gray-50 dark:border-gray-800 dark:bg-gray-900">
                        <tr>
                            {[
                                "Payment reference",
                                "Amount",
                                "Method",
                                "Beneficiary",
                                "Disbursed at",
                                "Recorded by",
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
                                    colSpan={7}
                                    className="py-12 text-center text-sm text-gray-500"
                                >
                                    Loading disbursement records...
                                </td>
                            </tr>
                        ) : disbursements.length === 0 ? (
                            <tr>
                                <td
                                    colSpan={7}
                                    className="py-12 text-center text-sm text-gray-500"
                                >
                                    No disbursement records found.
                                </td>
                            </tr>
                        ) : (
                            disbursements.map((record) => (
                                <tr
                                    key={record.id}
                                    className="hover:bg-gray-50 dark:hover:bg-white/[0.02]"
                                >
                                    <td className={cellClass}>
                                        <span className="font-medium text-gray-800 dark:text-white">
                                            {record.reference}
                                        </span>
                                    </td>

                                    <td className={cellClass}>
                                        <span className="whitespace-nowrap font-semibold text-green-600 dark:text-green-400">
                                            {formatClaimAmount(
                                                record.amount,
                                                record.currency,
                                            )}
                                        </span>
                                    </td>

                                    <td className={cellClass}>
                                        {formatDisbursementMethod(
                                            record.method,
                                        )}
                                    </td>

                                    <td className={cellClass}>
                                        {record.beneficiaryName}
                                    </td>

                                    <td className={cellClass}>
                                        {formatClaimDate(
                                            record.disbursedAt,
                                        )}
                                    </td>

                                    <td className={cellClass}>
                                        {getDisbursementRecorderName(
                                            record.recordedBy,
                                            record.recordedById,
                                        )}
                                    </td>

                                    <td className={cellClass}>
                                        <button
                                            type="button"
                                            className="text-xs font-medium text-brand-500 hover:underline"
                                            onClick={() =>
                                                onView(record)
                                            }
                                        >
                                            View details
                                        </button>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}