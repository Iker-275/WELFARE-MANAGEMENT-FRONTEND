import {
    useEffect,
    useState,
} from "react";

import {
    Link,
    useParams,
} from "react-router-dom";

import PageMeta from "../../components/common/PageMeta";
import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import ComponentCard from "../../components/common/ComponentCard";
import WelfareClaimApprovalHistory from
    "../../components/customComponents/WelfareClaimApprovalHistory";
import WelfareClaimInformation from
    "../../components/customComponents/WelfareClaimInformation";

import WelfareClaimAttachments from
    "../../components/customComponents/WelfareClaimAttachments";

import WelfareClaimPagination from
    "../../components/customComponents/WelfareClaimPagination";

import WelfareClaimAttachmentForm from
    "../../components/customforms/WelfareClaimAttachmentForm";

import WelfareClaimWithdrawalForm from
    "../../components/customforms/WelfareClaimWithdrawalForm";

import {
    OrganizationFeedback,
    OrganizationConfirmation,
    organizationButtonClass,
    organizationSecondaryButtonClass,
} from "../../components/customComponents/OrganizationSharedComponents";

import {
    useWelfareClaim,
} from "../../hooks/useWelfareClaim";

import {
    canEditClaim,
} from "../../utils/welfareClaimUtils";

import {
    canSubmitClaim,
    canWithdrawClaim,
} from "../../utils/welfareClaimLifecycle";

// ======================================================
// MY CLAIM DETAILS PAGE
// ======================================================

export default function MyClaimDetailsPage() {
    const { claimId } = useParams<{
        claimId: string;
    }>();

    const {
        selectedClaim,
        attachments,
        attachmentPagination,

        loading,
        attachmentsLoading,
        submitting,

        message,
        error,
        attachmentError,

        fetchClaim,
        fetchAttachments,
        submitClaim,
        withdrawClaim,
        addAttachment,
        removeAttachment,
        clearMessage,
    } = useWelfareClaim();

    const [showUpload, setShowUpload] =
        useState(false);

    const [showSubmit, setShowSubmit] =
        useState(false);

    const [showWithdraw, setShowWithdraw] =
        useState(false);

    // ==================================================
    // LOAD CLAIM AND ATTACHMENTS
    // ==================================================

    useEffect(() => {
        setShowUpload(false);
        setShowSubmit(false);
        setShowWithdraw(false);

        if (claimId) {
            void fetchClaim(claimId, "member");

            void fetchAttachments(claimId, {
                page: 1,
                limit: 20,
            });
        }
    }, [
        claimId,
        fetchClaim,
        fetchAttachments,
    ]);

    // ==================================================
    // CURRENT CLAIM
    // ==================================================

    const claim =
        selectedClaim?.id === claimId
            ? selectedClaim
            : null;

    // ==================================================
    // REFRESH
    // ==================================================

    async function refresh() {
        if (!claimId) {
            return;
        }

        await Promise.all([
            fetchClaim(claimId, "member"),
            fetchAttachments(claimId, {
                page: attachmentPagination.page,
                limit: attachmentPagination.limit,
            }),
        ]);
    }

    // ==================================================
    // CLAIM EDITABILITY
    // ==================================================

    const editable =
        claim !== null &&
        canEditClaim(claim.status);

    return (
        <>
            <PageMeta
                title="My Claim Details"
                description="Manage and track your welfare claim"
            />

            <PageBreadcrumb pageTitle="Claim Details" />

            <div className="space-y-6">
                <OrganizationFeedback
                    message={message}
                    error={error}
                />

                {/* ======================================
                    PAGE NAVIGATION
                ====================================== */}

                <div className="flex flex-wrap items-center justify-between gap-3">
                    <Link
                        to="/my-claims"
                        className="text-sm font-medium text-brand-500"
                    >
                        Back to my claims
                    </Link>

                    <button
                        type="button"
                        disabled={
                            loading ||
                            attachmentsLoading ||
                            submitting
                        }
                        className={organizationSecondaryButtonClass}
                        onClick={() => void refresh()}
                    >
                        Refresh
                    </button>
                </div>

                {loading ? (
                    <ComponentCard title="Claim Information">
                        <p className="py-10 text-center text-sm text-gray-500">
                            Loading claim...
                        </p>
                    </ComponentCard>
                ) : !claim ? (
                    <ComponentCard title="Claim Information">
                        <p className="py-10 text-center text-sm text-gray-500">
                            The requested claim is unavailable.
                        </p>
                    </ComponentCard>
                ) : (
                    <>
                        {/* ==============================
                            CORRECTION NOTICE
                        ============================== */}

                        {claim.status ===
                            "RETURNED_FOR_CORRECTION" && (
                            <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-700 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-400">
                                This claim has been returned
                                for correction. Update the
                                required information and
                                supporting documents before
                                resubmitting.
                            </div>
                        )}

                        {/* ==============================
                            CLAIM INFORMATION
                        ============================== */}

                        <ComponentCard title="Claim Information">
                            <WelfareClaimInformation
                                claim={claim}
                            />

                            {/* ==========================
                                CLAIM ACTIONS
                            ========================== */}

                            <div className="mt-6 flex flex-wrap gap-3 border-t border-gray-100 pt-6 dark:border-gray-800">

                                {/* EDIT CLAIM */}

                                {editable && (
                                    <Link
                                        to={`/my-claims/edit/${claim.id}`}
                                        className={organizationSecondaryButtonClass}
                                    >
                                        Edit claim
                                    </Link>
                                )}

                                {/* SUBMIT CLAIM */}

                                {canSubmitClaim(
                                    claim.status,
                                ) && (
                                    <button
                                        type="button"
                                        disabled={
                                            submitting ||
                                            attachmentsLoading
                                        }
                                        className={organizationButtonClass}
                                        onClick={() => {
                                            clearMessage();
                                            setShowSubmit(true);
                                        }}
                                    >
                                        {claim.status ===
                                        "RETURNED_FOR_CORRECTION"
                                            ? "Resubmit claim"
                                            : "Submit claim"}
                                    </button>
                                )}

                                {/* WITHDRAW CLAIM */}

                                {canWithdrawClaim(
                                    claim.status,
                                ) && (
                                    <button
                                        type="button"
                                        disabled={submitting}
                                        className="rounded-lg border border-red-200 px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50 dark:border-red-500/30"
                                        onClick={() => {
                                            clearMessage();
                                            setShowWithdraw(true);
                                        }}
                                    >
                                        Withdraw claim
                                    </button>
                                )}

                                {/* VIEW DISBURSEMENTS */}

                                {[
                                    "APPROVED",
                                    "PENDING_DISBURSEMENT",
                                    "PARTIALLY_DISBURSED",
                                    "DISBURSED",
                                    "CLOSED",
                                ].includes(claim.status) && (
                                    <Link
                                        to={`/my-claims/${claim.id}/disbursements`}
                                        className={organizationSecondaryButtonClass}
                                    >
                                        View disbursements
                                    </Link>
                                )}
                            </div>
                        </ComponentCard>

                        {/* ==============================
                            SUPPORTING DOCUMENTS
                        ============================== */}

                        <ComponentCard title="Supporting Documents">
                            <div className="space-y-5">
                                <OrganizationFeedback
                                    error={attachmentError}
                                />

                                <div className="flex flex-wrap items-center justify-between gap-3">
                                    <p className="text-sm text-gray-500">
                                        Documents:{" "}
                                        {attachmentPagination.total}
                                    </p>

                                    {editable && (
                                        <button
                                            type="button"
                                            disabled={submitting}
                                            className={organizationSecondaryButtonClass}
                                            onClick={() =>
                                                setShowUpload(
                                                    (previous) =>
                                                        !previous,
                                                )
                                            }
                                        >
                                            {showUpload
                                                ? "Close upload"
                                                : "+ Add document"}
                                        </button>
                                    )}
                                </div>

                                {/* ======================
                                    ATTACHMENT UPLOAD
                                ====================== */}

                                {editable && showUpload && (
                                    <WelfareClaimAttachmentForm
                                        submitting={submitting}
                                        onSubmit={async (payload) => {
                                            const success =
                                                await addAttachment(
                                                    claim.id,
                                                    payload,
                                                );

                                            if (success) {
                                                setShowUpload(false);
                                            }

                                            return success;
                                        }}
                                    />
                                )}

                                {/* ======================
                                    ATTACHMENT LIST
                                ====================== */}

                                <WelfareClaimAttachments
                                    key={claim.id}
                                    claimId={claim.id}
                                    attachments={
                                        attachments.filter(
                                            (attachment) =>
                                                attachment.claimId ===
                                                claim.id,
                                        )
                                    }
                                    loading={attachmentsLoading}
                                    editable={
                                        editable &&
                                        !submitting
                                    }
                                    onRemove={(attachmentId) =>
                                        removeAttachment(
                                            claim.id,
                                            attachmentId,
                                        )
                                    }
                                />

                                {/* ======================
                                    ATTACHMENT PAGINATION
                                ====================== */}

                                <WelfareClaimPagination
                                    pagination={attachmentPagination}
                                    loading={attachmentsLoading}
                                    onPageChange={(page) =>
                                        void fetchAttachments(
                                            claim.id,
                                            {
                                                page,
                                                limit: attachmentPagination.limit,
                                            },
                                        )
                                    }
                                    onLimitChange={(limit) =>
                                        void fetchAttachments(
                                            claim.id,
                                            {
                                                page: 1,
                                                limit,
                                            },
                                        )
                                    }
                                />
                            </div>
                        </ComponentCard>

                        {claim.status !== "DRAFT" && (
    <ComponentCard title="Claim Progress and Approval History">
        <WelfareClaimApprovalHistory
            key={claim.id}
            claimId={claim.id}
            initialTab={
                claim.status === "REJECTED" 
                // ||
                // claim.status === "RETURNED"
                    ? "history"
                    : "current"
            }
        />
    </ComponentCard>
)}
                    </>
                )}
            </div>

            {/* ==========================================
                SUBMIT CLAIM CONFIRMATION
            ========================================== */}

            {claim && showSubmit && (
                <OrganizationConfirmation
                    title={
                        claim.status ===
                        "RETURNED_FOR_CORRECTION"
                            ? "Resubmit welfare claim"
                            : "Submit welfare claim"
                    }
                    description={`Submit claim "${claim.claimNumber}" for approval? Once submitted, editing will be restricted until the claim is returned for correction.`}
                    confirmLabel="Submit claim"
                    onConfirm={async () => {
                        const success =
                            await submitClaim(claim.id);

                        if (success) {
                            setShowUpload(false);
                        }

                        return success;
                    }}
                    onClose={() =>
                        setShowSubmit(false)
                    }
                />
            )}

            {/* ==========================================
                WITHDRAW CLAIM FORM
            ========================================== */}

            {claim && showWithdraw && (
                <WelfareClaimWithdrawalForm
                    claimNumber={claim.claimNumber}
                    submitting={submitting}
                    error={error}
                    onCancel={() =>
                        setShowWithdraw(false)
                    }
                    onSubmit={async (reason) => {
                        const success =
                            await withdrawClaim(
                                claim.id,
                                reason,
                            );

                        if (success) {
                            setShowWithdraw(false);
                            setShowUpload(false);
                        }

                        return success;
                    }}
                />
            )}
        </>
    );
}