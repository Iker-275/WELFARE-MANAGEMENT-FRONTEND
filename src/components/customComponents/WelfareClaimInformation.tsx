import type {
    WelfareClaim,
} from "../../types/WelfareClaimType";

import WelfareClaimStatus from "./WelfareClaimStatus";
import {
    getMemberFullName,
} from "../../utils/memberIdentityUtils";
import {
    formatClaimAmount,
    formatClaimDate,
    formatClaimEnum,
} from "../../utils/welfareClaimUtils";

export function ClaimDetailField({
    label,
    value,
}: {
    label: string;
    value?: string | number | null;
}) {
    return (
        <div>
            <p className="text-xs font-medium text-gray-500 dark:text-gray-400">
                {label}
            </p>

            <p className="mt-2 break-words text-sm font-medium text-gray-800 dark:text-white">
                {value ?? "—"}
            </p>
        </div>
    );
}

export default function WelfareClaimInformation({
    claim,
    admin = false,
}: {
    claim: WelfareClaim;
    admin?: boolean;
}) {
    return (
        <div className="space-y-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                    <p className="text-sm text-gray-500">
                        {claim.claimNumber}
                    </p>

                    <h2 className="mt-1 text-xl font-semibold text-gray-800 dark:text-white">
                        {claim.title}
                    </h2>

                    <p className="mt-1 text-sm text-gray-500">
                        {formatClaimEnum(claim.claimType)}
                    </p>
                </div>

                <WelfareClaimStatus
                    status={claim.status}
                />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-xl border border-gray-200 p-5 dark:border-gray-800">
                    <p className="text-sm text-gray-500">
                        Requested amount
                    </p>

                    <p className="mt-2 text-2xl font-semibold text-gray-800 dark:text-white">
                        {formatClaimAmount(
                            claim.requestedAmount,
                            claim.currency,
                        )}
                    </p>
                </div>

                <div className="rounded-xl border border-gray-200 p-5 dark:border-gray-800">
                    <p className="text-sm text-gray-500">
                        Approved amount
                    </p>

                    <p className="mt-2 text-2xl font-semibold text-gray-800 dark:text-white">
                        {formatClaimAmount(
                            claim.approvedAmount,
                            claim.currency,
                        )}
                    </p>
                </div>
            </div>

            <div>
                <h3 className="mb-2 font-medium text-gray-800 dark:text-white">
                    Claim description
                </h3>

                <p className="whitespace-pre-wrap break-words text-sm leading-6 text-gray-600 dark:text-gray-400">
                    {claim.description || "No description provided."}
                </p>
            </div>

            <div className="grid gap-6 border-t border-gray-100 pt-6 sm:grid-cols-2 xl:grid-cols-3 dark:border-gray-800">
                <ClaimDetailField
                    label="Beneficiary name"
                    value={claim.beneficiaryName}
                />

                <ClaimDetailField
                    label="Beneficiary relationship"
                    value={claim.beneficiaryRelationship}
                />

                <ClaimDetailField
                    label="Registered dependant"
                    value={claim.dependantId}
                />

                <ClaimDetailField
                    label="Created at"
                    value={formatClaimDate(claim.createdAt)}
                />

                <ClaimDetailField
                    label="Submitted at"
                    value={formatClaimDate(claim.submittedAt)}
                />

                <ClaimDetailField
                    label="Last updated"
                    value={formatClaimDate(claim.updatedAt)}
                />

                <ClaimDetailField
                    label="Approved at"
                    value={formatClaimDate(claim.approvedAt)}
                />

                <ClaimDetailField
                    label="Rejected at"
                    value={formatClaimDate(claim.rejectedAt)}
                />

                <ClaimDetailField
                    label="Withdrawn at"
                    value={formatClaimDate(claim.withdrawnAt)}
                />

                <ClaimDetailField
                    label="Closed at"
                    value={formatClaimDate(claim.closedAt)}
                />

                {admin && (
                    <>
                        <ClaimDetailField
                            label="Member name"
                            value={getMemberFullName(claim.member)}
                        />

                        <ClaimDetailField
                            label="Membership number"
                            value={claim.member?.membershipNumber ?? "—"}
                        />

                        <ClaimDetailField
                            label="Membership status"
                            value={claim.member?.status ?? "—"}
                        />

                        <ClaimDetailField
    label="Region"
    value={claim.member?.region?.name ?? "—"}
/>

                        <ClaimDetailField
                            label="Branch ID"
                            value={claim.branchId}
                        />

                        <ClaimDetailField
                            label="Chapter ID"
                            value={claim.chapterId}
                        />

                        <ClaimDetailField
                            label="Group ID"
                            value={claim.groupId}
                        />

                        <ClaimDetailField
                            label="Workflow version"
                            value={
                                claim.workflowVersion
                                    ? `Version ${claim.workflowVersion.versionNumber}`
                                    : claim.workflowVersionId
                            }
                        />
                    </>
                )}
            </div>
        </div>
    );
}