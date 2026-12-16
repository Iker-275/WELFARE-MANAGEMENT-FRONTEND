import { Link } from "react-router-dom";
import MemberIdentityDisplay from
    "../../customComponents/member/MemberIdentityDisplay";
import type {
    ClaimDetails,
} from "../../../types/WelfareClaimApiType";

import WelfareClaimStatus from
    "../../customComponents/WelfareClaimStatus";

import {
    canEditClaim,
    formatClaimAmount,
    formatClaimDate,
    formatClaimEnum,
} from "../../../utils/welfareClaimUtils";

interface Props {
    claims: ClaimDetails[];
    loading: boolean;
    admin?: boolean;
}

export default function WelfareClaimsTable({
    claims,
    loading,
    admin = false,
}: Props) {
    const basePath = admin
        ? "/admin-claims"
        : "/my-claims";

    const headerClass =
        "px-5 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400";

    const cellClass =
        "px-5 py-4 text-sm text-gray-700 dark:text-gray-300";

    const columns = admin ? 9 : 8;

    return (
        <div className="overflow-hidden rounded-xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/[0.03]">
            <div className="overflow-x-auto">
                <table className="w-full min-w-[1100px]">
                    <thead className="border-b border-gray-100 bg-gray-50 dark:border-gray-800 dark:bg-gray-900">
                        <tr>
                            <th className={headerClass}>
                                Claim
                            </th>

                            {admin && (
                                <th className={headerClass}>
                                    Member
                                </th>
                            )}

                            <th className={headerClass}>
                                Claim type
                            </th>

                            <th className={headerClass}>
                                Requested amount
                            </th>

                            <th className={headerClass}>
                                Approved amount
                            </th>

                            <th className={headerClass}>
                                Status
                            </th>

                            <th className={headerClass}>
                                Created
                            </th>

                            <th className={headerClass}>
                                Submitted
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
                                    colSpan={columns}
                                    className="py-12 text-center text-sm text-gray-500"
                                >
                                    Loading claims...
                                </td>
                            </tr>
                        ) : claims.length === 0 ? (
                            <tr>
                                <td
                                    colSpan={columns}
                                    className="py-12 text-center text-sm text-gray-500"
                                >
                                    No welfare claims found.
                                </td>
                            </tr>
                        ) : (
                            claims.map((claim) => (
                                <tr
                                    key={claim.id}
                                    className="hover:bg-gray-50 dark:hover:bg-white/[0.02]"
                                >
                                    <td className={cellClass}>
                                        <Link
                                            to={`${basePath}/${claim.id}`}
                                            className="font-medium text-gray-800 hover:text-brand-500 dark:text-white"
                                        >
                                            {claim.claimNumber}
                                        </Link>

                                        <p className="mt-1 max-w-[220px] truncate text-xs text-gray-500">
                                            {claim.title}
                                        </p>
                                    </td>

                                    {/* {admin && (
                                        <td className={cellClass}>
                                            <span
                                                title={claim.memberId}
                                                className="font-mono text-xs"
                                            >
                                                {claim.memberId}
                                            </span>
                                        </td>
                                    )} */}

                                    {admin && (
                                        <td className={cellClass}>
                                            <MemberIdentityDisplay
                                                member={claim.member}
                                                showRegion
                                            />
                                        </td>
                                    )}

                                    <td className={cellClass}>
                                        {formatClaimEnum(
                                            claim.claimType,
                                        )}
                                    </td>

                                    <td className={cellClass}>
                                        <span className="whitespace-nowrap font-medium">
                                            {formatClaimAmount(
                                                claim.requestedAmount,
                                                claim.currency,
                                            )}
                                        </span>
                                    </td>

                                    <td className={cellClass}>
                                        <span className="whitespace-nowrap">
                                            {formatClaimAmount(
                                                claim.approvedAmount,
                                                claim.currency,
                                            )}
                                        </span>
                                    </td>

                                    <td className={cellClass}>
                                        <WelfareClaimStatus
                                            status={claim.status}
                                        />
                                    </td>

                                    <td className={cellClass}>
                                        {formatClaimDate(
                                            claim.createdAt,
                                        )}
                                    </td>

                                    <td className={cellClass}>
                                        {formatClaimDate(
                                            claim.submittedAt,
                                        )}
                                    </td>

                                    <td className={cellClass}>
                                        <div className="flex gap-3 whitespace-nowrap">
                                            <Link
                                                to={`${basePath}/${claim.id}`}
                                                className="text-xs font-medium text-brand-500 hover:underline"
                                            >
                                                View
                                            </Link>

                                            {!admin &&
                                                canEditClaim(
                                                    claim.status,
                                                ) && (
                                                    <Link
                                                        to={`/my-claims/edit/${claim.id}`}
                                                        className="text-xs font-medium text-blue-600 hover:underline"
                                                    >
                                                        Edit
                                                    </Link>
                                                )}
                                        </div>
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