import type {
    WelfareClaimDisbursement,
} from "../../types/WelfareClaimDisbursementType";

import {
    ClaimDetailField,
} from "./WelfareClaimInformation";

import {
    organizationSecondaryButtonClass,
} from "./OrganizationSharedComponents";

import {
    formatClaimAmount,
    formatClaimDate,
} from "../../utils/welfareClaimUtils";

import {
    formatDisbursementMethod,
    getDisbursementRecorderName,
} from "../../utils/welfareClaimDisbursementUtils";

interface Props {
    disbursement: WelfareClaimDisbursement;
    onClose: () => void;
}

export default function WelfareDisbursementDetailsModal({
    disbursement,
    onClose,
}: Props) {
    return (
        <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="disbursement-details-title"
            className="fixed inset-0 z-[99999] flex items-center justify-center bg-black/60 p-4"
        >
            <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 dark:bg-gray-900">
                <div className="flex items-start justify-between gap-3">
                    <div>
                        <h2
                            id="disbursement-details-title"
                            className="text-lg font-semibold text-gray-800 dark:text-white"
                        >
                            Disbursement details
                        </h2>

                        <p className="mt-1 text-sm text-gray-500">
                            {disbursement.reference}
                        </p>
                    </div>

                    <button
                        type="button"
                        aria-label="Close disbursement details"
                        className="text-2xl text-gray-500"
                        onClick={onClose}
                    >
                        ×
                    </button>
                </div>

                <div className="my-6 rounded-xl border border-gray-200 p-5 dark:border-gray-800">
                    <p className="text-sm text-gray-500">
                        Disbursed amount
                    </p>

                    <p className="mt-2 text-3xl font-semibold text-green-600 dark:text-green-400">
                        {formatClaimAmount(
                            disbursement.amount,
                            disbursement.currency,
                        )}
                    </p>
                </div>

                <div className="grid gap-6 sm:grid-cols-2">
                    <ClaimDetailField
                        label="Payment method"
                        value={formatDisbursementMethod(
                            disbursement.method,
                        )}
                    />

                    <ClaimDetailField
                        label="Payment reference"
                        value={disbursement.reference}
                    />

                    <ClaimDetailField
                        label="Beneficiary name"
                        value={disbursement.beneficiaryName}
                    />

                    <ClaimDetailField
                        label="Currency"
                        value={disbursement.currency}
                    />

                    <ClaimDetailField
                        label="Disbursed at"
                        value={formatClaimDate(
                            disbursement.disbursedAt,
                        )}
                    />

                    <ClaimDetailField
                        label="Recorded at"
                        value={formatClaimDate(
                            disbursement.createdAt,
                        )}
                    />

                    <ClaimDetailField
                        label="Recorded by"
                        value={getDisbursementRecorderName(
                            disbursement.recordedBy,
                            disbursement.recordedById,
                        )}
                    />

                    <ClaimDetailField
                        label="Disbursement ID"
                        value={disbursement.id}
                    />
                </div>

                <div className="mt-6 border-t border-gray-100 pt-6 dark:border-gray-800">
                    <h3 className="mb-2 text-sm font-medium text-gray-800 dark:text-white">
                        Remarks
                    </h3>

                    <p className="whitespace-pre-wrap break-words text-sm text-gray-600 dark:text-gray-400">
                        {disbursement.remarks ||
                            "No remarks provided."}
                    </p>
                </div>

                <div className="mt-6 flex justify-end">
                    <button
                        type="button"
                        className={organizationSecondaryButtonClass}
                        onClick={onClose}
                    >
                        Close
                    </button>
                </div>
            </div>
        </div>
    );
}