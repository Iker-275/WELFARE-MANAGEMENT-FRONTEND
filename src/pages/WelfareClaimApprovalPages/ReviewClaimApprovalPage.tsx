import {
    useCallback,
    useEffect,
    useRef,
    useState,
} from "react";

import {
    Link,
    useNavigate,
    useParams,
    useSearchParams,
} from "react-router-dom";

import PageMeta from "../../components/common/PageMeta";
import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import ComponentCard from "../../components/common/ComponentCard";
import {
    getMemberFullName,
} from "../../utils/memberIdentityUtils";
import WelfareClaimReviewDocuments from
    "../../components/customComponents/WelfareClaimReviewDocuments";
import welfareClaimApprovalService from
    "../../api/WelfareClaimApprovalApi";

import WelfareClaimDecisionForm from
    "../../components/customforms/WelfareClaimDecisionForm";

import WelfareClaimStatus, {
    WelfareClaimStageStatus,
    WelfareClaimApproverStatus,
} from "../../components/customComponents/WelfareClaimStatus";

import {
    ClaimDetailField,
} from "../../components/customComponents/WelfareClaimInformation";

import {
    OrganizationFeedback,
    organizationSecondaryButtonClass,
} from "../../components/customComponents/OrganizationSharedComponents";

import {
    useWelfareClaimApproval,
} from "../../hooks/useWelfareClaimApproval";

import {
    formatClaimAmount,
    formatClaimDate,
    formatClaimEnum,
} from "../../utils/welfareClaimUtils";

import {
    getApiError,
} from "../../utils/apiError";

import type {
    PendingClaimApproval,
} from "../../types/WelfareClaimApiType";

export default function ReviewClaimApprovalPage() {
    const navigate = useNavigate();

    const { claimId } = useParams<{
        claimId: string;
    }>();

    const [searchParams] =
        useSearchParams();

    const assignmentId =
        searchParams.get("assignmentId");

    const {
        decide,
        submitting,
        message,
        error,
        clearMessage,
    } = useWelfareClaimApproval();

    const [assignment, setAssignment] =
        useState<PendingClaimApproval | null>(
            null,
        );

    const [loading, setLoading] =
        useState(true);

    const [loadError, setLoadError] =
        useState<string | null>(null);

    const requestRef = useRef(0);

    const loadAssignment = useCallback(
        async () => {
            const requestId =
                ++requestRef.current;

            setAssignment(null);
            setLoadError(null);
            setLoading(true);

            try {
                if (!claimId) {
                    throw new Error(
                        "Claim ID is required.",
                    );
                }

                let page = 1;
                let totalPages = 1;

                do {
                    const response =
                        await welfareClaimApprovalService
                            .getMyPendingApprovals({
                                page,
                                limit: 100,
                            });

                    if (
                        requestId !== requestRef.current
                    ) {
                        return;
                    }

                    const matching =
                        response.data.find((item) => {
                            const itemClaimId =
                                item.claimStage?.round?.claim?.id;

                            return (
                                itemClaimId === claimId &&
                                item.status === "PENDING" &&
                                (
                                    !assignmentId ||
                                    item.id === assignmentId
                                )
                            );
                        });

                    if (matching) {
                        setAssignment(matching);
                        return;
                    }

                    totalPages =
                        response.pagination.totalPages;

                    page++;
                } while (page <= totalPages);

                setLoadError(
                    "This claim is no longer assigned to you for a pending approval.",
                );
            } catch (err) {
                if (
                    requestId === requestRef.current
                ) {
                    setLoadError(
                        getApiError(err).message,
                    );
                }
            } finally {
                if (
                    requestId === requestRef.current
                ) {
                    setLoading(false);
                }
            }
        },
        [claimId, assignmentId],
    );

    useEffect(() => {
        clearMessage();

        void loadAssignment();

        return () => {
            requestRef.current++;
        };
    }, [
        loadAssignment,
        clearMessage,
    ]);

    const stage = assignment?.claimStage;
    const round = stage?.round;
    const claim = round?.claim;

    return (
        <>
            <PageMeta
                title="Review Welfare Claim"
                description="Review and record your assigned approval decision"
            />

            <PageBreadcrumb pageTitle="Review Welfare Claim" />

            <div className="space-y-6">
                <OrganizationFeedback
                    message={message}
                    error={loadError || error}
                />

                <div className="flex items-center justify-between gap-3">
                    <Link
                        to="/my-claim-approvals"
                        className="text-sm font-medium text-brand-500"
                    >
                        Back to pending approvals
                    </Link>

                    <button
                        type="button"
                        disabled={loading || submitting}
                        className={organizationSecondaryButtonClass}
                        onClick={() =>
                            void loadAssignment()
                        }
                    >
                        Refresh
                    </button>
                </div>

                {loading ? (
                    <ComponentCard title="Approval Assignment">
                        <p className="py-10 text-center text-sm text-gray-500">
                            Loading approval assignment...
                        </p>
                    </ComponentCard>
                ) : !assignment ||
                    !stage ||
                    !round ||
                    !claim ? (
                    <ComponentCard title="Approval Assignment">
                        <p className="py-10 text-center text-sm text-gray-500">
                            No pending approval assignment
                            is available for this claim.
                        </p>
                    </ComponentCard>
                ) : (
                    <>
                        <ComponentCard title="Claim Summary">
                            <div className="space-y-6">
                                <div className="flex flex-wrap items-center justify-between gap-3">
                                    <div>
                                        <p className="text-sm text-gray-500">
                                            {claim.claimNumber}
                                        </p>

                                        <h2 className="mt-1 text-xl font-semibold text-gray-800 dark:text-white">
                                            {claim.title}
                                        </h2>
                                    </div>

                                    <WelfareClaimStatus
                                        status={claim.status}
                                    />
                                </div>

                                <div className="grid gap-5 sm:grid-cols-2">
                                    <ClaimDetailField
                                        label="Claim type"
                                        value={formatClaimEnum(
                                            claim.claimType,
                                        )}
                                    />

                                    <ClaimDetailField
                                        label="Requested amount"
                                        value={formatClaimAmount(
                                            claim.requestedAmount,
                                            claim.currency,
                                        )}
                                    />

                                    <ClaimDetailField
                                        label="Claimant"
                                        value={getMemberFullName(claim.member)}
                                    />

                                    <ClaimDetailField
                                        label="Membership number"
                                        value={
                                            claim.member?.membershipNumber ??
                                            "Not available"
                                        }
                                    />

                                    <ClaimDetailField
                                        label="Approval round"
                                        value={round.roundNumber}
                                    />
                                </div>
                            </div>
                        </ComponentCard>
                        <ComponentCard title="Claim Description">
                            <p className="whitespace-pre-wrap break-words text-sm leading-relaxed text-gray-700 dark:text-gray-300">
                                {claim.description?.trim() ||
                                    "No description was provided."}
                            </p>
                        </ComponentCard>

                        <WelfareClaimReviewDocuments
                            claimId={claim.id}
                            attachments={claim.attachments}
                        />

                        <ComponentCard title="Current Approval Assignment">
                            <div className="space-y-5">
                                <div className="flex flex-wrap items-center justify-between gap-3">
                                    <div>
                                        <p className="text-xs text-gray-500">
                                            Stage{" "}
                                            {stage.stageOrder}
                                        </p>

                                        <h3 className="font-semibold text-gray-800 dark:text-white">
                                            {stage.name}
                                        </h3>
                                    </div>

                                    <WelfareClaimStageStatus
                                        status={stage.status}
                                    />
                                </div>

                                <div className="grid gap-5 sm:grid-cols-2">
                                    <ClaimDetailField
                                        label="Approval policy"
                                        value={formatClaimEnum(
                                            stage.approvalPolicy,
                                        )}
                                    />

                                    <ClaimDetailField
                                        label="Rejection policy"
                                        value={formatClaimEnum(
                                            stage.rejectionPolicy,
                                        )}
                                    />

                                    <ClaimDetailField
                                        label="Assigned at"
                                        value={formatClaimDate(
                                            assignment.assignedAt,
                                        )}
                                    />

                                    <div>
                                        <p className="mb-2 text-xs text-gray-500">
                                            Assignment status
                                        </p>

                                        <WelfareClaimApproverStatus
                                            status={assignment.status}
                                        />
                                    </div>
                                </div>
                            </div>
                        </ComponentCard>

                        <ComponentCard title="Record Decision">
                            <div className="space-y-5">


                                <WelfareClaimDecisionForm
                                    key={assignment.id}
                                    claimNumber={claim.claimNumber}
                                    rejectionPolicy={stage.rejectionPolicy}
                                    submitting={submitting}
                                    disabled={
                                        assignment.status !== "PENDING" ||
                                        stage.status !== "ACTIVE" ||
                                        !Array.isArray(claim.attachments)
                                    }
                                    onCancel={() =>
                                        navigate(
                                            "/my-claim-approvals",
                                        )
                                    }
                                    onSubmit={async (payload) => {
                                        const success =
                                            await decide(
                                                claim.id,
                                                payload,
                                            );

                                        if (success) {
                                            navigate(
                                                "/my-claim-approvals",
                                            );
                                        }

                                        return success;
                                    }}
                                />
                            </div>
                        </ComponentCard>
                    </>
                )}
            </div>
        </>
    );
}