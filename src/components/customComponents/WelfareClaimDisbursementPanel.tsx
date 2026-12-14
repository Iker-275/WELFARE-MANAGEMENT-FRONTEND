import {
    useEffect,
    useState,
} from "react";

import ComponentCard from
    "../common/ComponentCard";

import WelfareDisbursementSummary from
    "./WelfareDisbursementSummary";

import WelfareDisbursementPagination from
    "./WelfareDisbursementPagination";

import WelfareDisbursementDetailsModal from
    "./WelfareDisbursementDetailsModal";

import WelfareRecordDisbursementForm from
    "../customforms/WelfareRecordDisbursementForm";

import WelfareClaimDisbursementsTable from
    "../tables/BasicTables/WelfareClaimDisbursementsTable";

import {
    OrganizationFeedback,
    OrganizationConfirmation,
    OrganizationField,
    organizationInputClass,
    organizationButtonClass,
    organizationSecondaryButtonClass,
} from "./OrganizationSharedComponents";

import {
    useWelfareClaimDisbursement,
} from "../../hooks/useWelfareClaimDisbursement";

import {
    WELFARE_DISBURSEMENT_METHODS,
    WELFARE_DISBURSEMENT_METHOD_LABELS,
    type WelfareDisbursementMethod,
    type WelfareClaimDisbursement,
    type ClaimDisbursementFilters,
} from "../../types/WelfareClaimDisbursementType";

interface Props {
    claimId: string;

    beneficiaryName?: string | null;
    approvedAt?: string | null;

    allowRecord?: boolean;
    allowClose?: boolean;

    onClaimChanged?: () => Promise<unknown>;
}

const DEFAULT_FILTERS: ClaimDisbursementFilters = {
    page: 1,
    limit: 20,
};

export default function WelfareClaimDisbursementPanel({
    claimId,
    beneficiaryName,
    approvedAt,

    allowRecord = false,
    allowClose = false,

    onClaimChanged,
}: Props) {
    const {
        summary,
        disbursements,
        historyPagination,

        historyLoading,
        summaryLoading,
        submitting,

        message,
        error,
        historyError,
        summaryError,

        fetchDisbursementSummary,
        fetchClaimDisbursements,

        recordDisbursement,
        closeClaim,

        clearMessage,
        resetDetails,
    } = useWelfareClaimDisbursement();

    const [filters, setFilters] =
        useState<ClaimDisbursementFilters>({
            ...DEFAULT_FILTERS,
        });

    const [showRecordForm, setShowRecordForm] =
        useState(false);

    const [showCloseConfirmation, setShowCloseConfirmation] =
        useState(false);

    const [selectedRecord, setSelectedRecord] =
        useState<WelfareClaimDisbursement | null>(
            null,
        );

    const [refreshError, setRefreshError] =
        useState<string | null>(null);

    useEffect(() => {
        resetDetails();
        clearMessage();

        setShowRecordForm(false);
        setShowCloseConfirmation(false);
        setSelectedRecord(null);
        setRefreshError(null);

        void fetchDisbursementSummary(
            claimId,
        );

        return () => {
            resetDetails();
        };
    }, [
        claimId,
        resetDetails,
        clearMessage,
        fetchDisbursementSummary,
    ]);

    useEffect(() => {
        void fetchClaimDisbursements(
            claimId,
            filters,
        );
    }, [
        claimId,
        filters,
        fetchClaimDisbursements,
    ]);

    const currentSummary =
        summary?.claimId === claimId
            ? summary
            : null;

    const currentRecords =
        disbursements.filter(
            (record) =>
                record.claimId === claimId,
        );

    const canRecord =
        allowRecord &&
        currentSummary?.canDisburse === true;

    const canClose =
        allowClose &&
        currentSummary?.canClose === true;

    async function refresh() {
        setRefreshError(null);

        await Promise.all([
            fetchDisbursementSummary(
                claimId,
            ),

            fetchClaimDisbursements(
                claimId,
                filters,
            ),
        ]);
    }

    async function notifyClaimChanged() {
        if (!onClaimChanged) {
            return;
        }

        try {
            await onClaimChanged();
        } catch {
            setRefreshError(
                "The operation succeeded, but the claim details could not be refreshed. Refresh the claim before continuing.",
            );
        }
    }

    return (
        <div className="space-y-6">
            <OrganizationFeedback
                message={message}
                error={error || refreshError}
            />

            <ComponentCard title="Disbursement Summary">
                <div className="space-y-5">
                    <div className="flex justify-end">
                        <button
                            type="button"
                            disabled={
                                summaryLoading ||
                                historyLoading ||
                                submitting
                            }
                            className={organizationSecondaryButtonClass}
                            onClick={() =>
                                void refresh()
                            }
                        >
                            Refresh
                        </button>
                    </div>

                    <OrganizationFeedback
                        error={summaryError}
                    />

                    {summaryLoading &&
                    !currentSummary ? (
                        <p className="py-10 text-center text-sm text-gray-500">
                            Loading financial summary...
                        </p>
                    ) : currentSummary ? (
                        <>
                            <WelfareDisbursementSummary
                                summary={currentSummary}
                            />

                            <div className="flex flex-wrap gap-3 border-t border-gray-100 pt-5 dark:border-gray-800">
                                {canRecord && (
                                    <button
                                        type="button"
                                        disabled={
                                            submitting ||
                                            summaryLoading ||
                                            historyLoading
                                        }
                                        className={organizationButtonClass}
                                        onClick={() => {
                                            clearMessage();

                                            setShowRecordForm(
                                                (previous) =>
                                                    !previous,
                                            );
                                        }}
                                    >
                                        {showRecordForm
                                            ? "Hide disbursement form"
                                            : "+ Record disbursement"}
                                    </button>
                                )}

                                {canClose && (
                                    <button
                                        type="button"
                                        disabled={
                                            submitting ||
                                            summaryLoading ||
                                            historyLoading
                                        }
                                        className={organizationButtonClass}
                                        onClick={() => {
                                            clearMessage();

                                            setShowCloseConfirmation(
                                                true,
                                            );
                                        }}
                                    >
                                        Close welfare claim
                                    </button>
                                )}
                            </div>
                        </>
                    ) : (
                        <p className="py-8 text-center text-sm text-gray-500">
                            The financial summary is unavailable.
                        </p>
                    )}
                </div>
            </ComponentCard>

            {showRecordForm &&
                canRecord &&
                currentSummary && (
                    <ComponentCard title="Record Completed Disbursement">
                        <WelfareRecordDisbursementForm
                            key={claimId}
                            summary={currentSummary}
                            beneficiaryName={beneficiaryName}
                            approvedAt={approvedAt}
                            submitting={submitting}
                            error={error}
                            onCancel={() =>
                                setShowRecordForm(false)
                            }
                            onSubmit={async (payload) => {
                                const success =
                                    await recordDisbursement(
                                        claimId,
                                        payload,
                                    );

                                if (success) {
                                    setShowRecordForm(false);

                                    setFilters((previous) => ({
                                        ...previous,
                                        page: 1,
                                        method: undefined,
                                    }));

                                    await notifyClaimChanged();
                                }

                                return success;
                            }}
                        />
                    </ComponentCard>
                )}

            <ComponentCard title="Disbursement History">
                <div className="space-y-5">
                    <OrganizationFeedback
                        error={historyError}
                    />

                    <div className="flex flex-wrap items-end justify-between gap-4">
                        <div className="w-full max-w-xs">
                            <OrganizationField label="Payment method">
                                <select
                                    className={organizationInputClass}
                                    value={
                                        filters.method ?? ""
                                    }
                                    onChange={(event) =>
                                        setFilters((previous) => ({
                                            ...previous,

                                            method:
                                                (event.target.value as WelfareDisbursementMethod) ||
                                                undefined,

                                            page: 1,
                                        }))
                                    }
                                >
                                    <option value="">
                                        All payment methods
                                    </option>

                                    {WELFARE_DISBURSEMENT_METHODS.map(
                                        (method) => (
                                            <option
                                                key={method}
                                                value={method}
                                            >
                                                {
                                                    WELFARE_DISBURSEMENT_METHOD_LABELS[method]
                                                }
                                            </option>
                                        ),
                                    )}
                                </select>
                            </OrganizationField>
                        </div>

                        <p className="text-sm text-gray-500">
                            Matching records:{" "}
                            {historyPagination.total}
                        </p>
                    </div>

                    <WelfareClaimDisbursementsTable
                        disbursements={currentRecords}
                        loading={historyLoading}
                        onView={setSelectedRecord}
                    />

                    <WelfareDisbursementPagination
                        pagination={historyPagination}
                        loading={historyLoading}
                        onPageChange={(page) =>
                            setFilters((previous) => ({
                                ...previous,
                                page,
                            }))
                        }
                        onLimitChange={(limit) =>
                            setFilters((previous) => ({
                                ...previous,
                                limit,
                                page: 1,
                            }))
                        }
                    />
                </div>
            </ComponentCard>

            {selectedRecord &&
                selectedRecord.claimId === claimId && (
                    <WelfareDisbursementDetailsModal
                        disbursement={selectedRecord}
                        onClose={() =>
                            setSelectedRecord(null)
                        }
                    />
                )}

            {showCloseConfirmation &&
                canClose &&
                currentSummary && (
                    <OrganizationConfirmation
                        title="Close welfare claim"
                        description={`Claim "${currentSummary.claimNumber}" has been fully disbursed. Confirm that you want to close this claim. Its existing financial records will remain available.`}
                        confirmLabel="Close claim"
                        onConfirm={async () => {
                            const success =
                                await closeClaim(
                                    claimId,
                                );

                            if (success) {
                                setShowRecordForm(false);

                                await notifyClaimChanged();
                            }

                            return success;
                        }}
                        onClose={() =>
                            setShowCloseConfirmation(
                                false,
                            )
                        }
                    />
                )}
        </div>
    );
}