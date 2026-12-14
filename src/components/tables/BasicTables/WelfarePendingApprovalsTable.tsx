import { Link } from "react-router-dom";

import type {
    PendingClaimApproval,
} from "../../../types/WelfareClaimApiType";

import {
    WelfareClaimApproverStatus,
} from "../../customComponents/WelfareClaimStatus";

import {
    formatClaimAmount,
    formatClaimDate,
    formatClaimEnum,
} from "../../../utils/welfareClaimUtils";

interface Props {
    approvals: PendingClaimApproval[];
    loading: boolean;
}

export default function WelfarePendingApprovalsTable({
    approvals,
    loading,
}: Props) {
    const headerClass =
        "px-5 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400";

    const cellClass =
        "px-5 py-4 text-sm text-gray-700 dark:text-gray-300";

    return (
        <div className="overflow-hidden rounded-xl border border-gray-200 dark:border-gray-800">
            <div className="overflow-x-auto">
                <table className="w-full min-w-[1050px]">
                    <thead className="border-b border-gray-100 bg-gray-50 dark:border-gray-800 dark:bg-gray-900">
                        <tr>
                            <th className={headerClass}>
                                Claim
                            </th>

                            <th className={headerClass}>
                                Claim type
                            </th>

                            <th className={headerClass}>
                                Requested amount
                            </th>

                            <th className={headerClass}>
                                Approval stage
                            </th>

                            <th className={headerClass}>
                                Round
                            </th>

                            <th className={headerClass}>
                                Assigned at
                            </th>

                            <th className={headerClass}>
                                Status
                            </th>

                            <th className={headerClass}>
                                Actions
                            </th>
                        </tr>
                    </thead>

                    <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                        {loading ? (
                            <tr>
                                <td
                                    colSpan={8}
                                    className="py-12 text-center text-sm text-gray-500"
                                >
                                    Loading pending approvals...
                                </td>
                            </tr>
                        ) : approvals.length === 0 ? (
                            <tr>
                                <td
                                    colSpan={8}
                                    className="py-12 text-center text-sm text-gray-500"
                                >
                                    You have no pending approvals.
                                </td>
                            </tr>
                        ) : (
                            approvals.map((assignment) => {
                                const stage =
                                    assignment.claimStage;

                                const round =
                                    stage?.round;

                                const claim =
                                    round?.claim;

                                if (!claim) {
                                    return (
                                        <tr key={assignment.id}>
                                            <td
                                                colSpan={8}
                                                className={cellClass}
                                            >
                                                Claim information
                                                is unavailable for
                                                assignment{" "}
                                                {assignment.id}.
                                            </td>
                                        </tr>
                                    );
                                }

                                return (
                                    <tr
                                        key={assignment.id}
                                        className="hover:bg-gray-50 dark:hover:bg-white/[0.02]"
                                    >
                                        <td className={cellClass}>
                                            <p className="font-medium text-gray-800 dark:text-white">
                                                {claim.claimNumber}
                                            </p>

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
                                            <span className="whitespace-nowrap">
                                                {formatClaimAmount(
                                                    claim.requestedAmount,
                                                    claim.currency,
                                                )}
                                            </span>
                                        </td>

                                        <td className={cellClass}>
                                            <p className="font-medium">
                                                {stage.name}
                                            </p>

                                            <p className="text-xs text-gray-500">
                                                Stage{" "}
                                                {stage.stageOrder}
                                            </p>
                                        </td>

                                        <td className={cellClass}>
                                            {round.roundNumber}
                                        </td>

                                        <td className={cellClass}>
                                            {formatClaimDate(
                                                assignment.assignedAt,
                                            )}
                                        </td>

                                        <td className={cellClass}>
                                            <WelfareClaimApproverStatus
                                                status={assignment.status}
                                            />
                                        </td>

                                        <td className={cellClass}>
                                            <Link
                                                to={`/my-claim-approvals/${claim.id}?assignmentId=${encodeURIComponent(assignment.id)}`}
                                                className="whitespace-nowrap text-xs font-medium text-brand-500 hover:underline"
                                            >
                                                Review claim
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