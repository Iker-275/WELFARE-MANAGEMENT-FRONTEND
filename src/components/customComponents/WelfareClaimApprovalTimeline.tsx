import type {
    WelfareClaimRound,
    WelfareClaimStage,
    WelfareClaimDecision,
} from "../../types/WelfareClaimType";

import {
    WelfareClaimRoundStatus,
    WelfareClaimStageStatus,
    WelfareClaimApproverStatus,
} from "./WelfareClaimStatus";
import WelfareClaimApproverIdentity from
    "./WelfareClaimApproverIdentity";
import {
    formatClaimDate,
    formatClaimEnum,
} from "../../utils/welfareClaimUtils";

import {
    getWelfareUserName,
} from "../../utils/welfareWorkflowUtils";

import {
    ClaimDetailField,
} from "./WelfareClaimInformation";

function DecisionInformation({
    decision,
}: {
    decision: WelfareClaimDecision;
}) {
    return (
        <div className="rounded-lg border border-gray-100 bg-gray-50 p-3 dark:border-gray-800 dark:bg-white/[0.03]">
            <div className="flex flex-wrap items-center justify-between gap-2">
                <span
                    className={`text-sm font-medium ${decision.decision === "APPROVE"
                            ? "text-green-600"
                            : "text-red-600"
                        }`}
                >
                    {formatClaimEnum(decision.decision)}
                </span>

                <span className="text-xs text-gray-500">
                    {formatClaimDate(decision.decidedAt)}
                </span>
            </div>

            {decision.comments && (
                <p className="mt-2 whitespace-pre-wrap break-words text-sm text-gray-600 dark:text-gray-400">
                    {decision.comments}
                </p>
            )}
        </div>
    );
}

function ApprovalStage({
    stage,
}: {
    stage: WelfareClaimStage;
}) {
    const approvers = stage.approvers ?? [];
    const decisions = stage.decisions ?? [];

    return (
        <div className="relative border-l-2 border-gray-200 pb-6 pl-6 dark:border-gray-800">
            <span
                className={`absolute -left-[7px] top-1 h-3 w-3 rounded-full ${stage.status === "APPROVED"
                        ? "bg-green-500"
                        : stage.status === "ACTIVE"
                            ? "bg-blue-500"
                            : stage.status === "REJECTED"
                                ? "bg-red-500"
                                : "bg-gray-400"
                    }`}
            />

            <div className="rounded-xl border border-gray-200 p-5 dark:border-gray-800">
                <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                        <p className="text-xs font-medium text-gray-500">
                            Stage {stage.stageOrder}
                        </p>

                        <h4 className="mt-1 font-semibold text-gray-800 dark:text-white">
                            {stage.name}
                        </h4>
                    </div>

                    <WelfareClaimStageStatus
                        status={stage.status}
                    />
                </div>

                <div className="mt-5 grid gap-4 sm:grid-cols-2">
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

                    {stage.approvalPolicy ===
                        "MINIMUM_COUNT" && (
                            <ClaimDetailField
                                label="Minimum approvals"
                                value={stage.minimumApprovals}
                            />
                        )}

                    <ClaimDetailField
                        label="Started at"
                        value={formatClaimDate(
                            stage.startedAt,
                        )}
                    />

                    <ClaimDetailField
                        label="Completed at"
                        value={formatClaimDate(
                            stage.completedAt,
                        )}
                    />
                </div>

                <div className="mt-5 space-y-3 border-t border-gray-100 pt-5 dark:border-gray-800">
                    <h5 className="text-sm font-semibold text-gray-800 dark:text-white">
                        Assigned approvers
                    </h5>

                    {approvers.length === 0 ? (
                        <p className="text-sm text-gray-500">
                            No approver assignments available.
                        </p>
                    ) : (
                        approvers.map((approver) => {
                            const decision =
                                approver.decision ??
                                decisions.find(
                                    (item) =>
                                        item.assignmentId ===
                                        approver.id,
                                );

                            return (
                                <div
                                    key={approver.id}
                                    className="space-y-3 rounded-lg border border-gray-200 p-4 dark:border-gray-800"
                                >
                                    <div className="flex flex-wrap items-center justify-between gap-3">
                                        {/* <div>
                                            <p className="text-sm font-medium text-gray-800 dark:text-white">
                                                {approver.user
                                                    ? getWelfareUserName(
                                                          approver.user,
                                                      )
                                                    : approver.userId}
                                            </p>

                                            {approver.user?.email && (
                                                <p className="text-xs text-gray-500">
                                                    {approver.user.email}
                                                </p>
                                            )}

                                            <p className="mt-1 text-xs text-gray-500">
                                                Assigned:{" "}
                                                {formatClaimDate(
                                                    approver.assignedAt,
                                                )}
                                            </p>
                                        </div> */}
                                        <div className="min-w-0 flex-1">
                                            <WelfareClaimApproverIdentity
                                                user={approver.user}
                                            />

                                            <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
                                                Assigned:{" "}
                                                {formatClaimDate(
                                                    approver.assignedAt,
                                                )}
                                            </p>
                                        </div>

                                        <WelfareClaimApproverStatus
                                            status={approver.status}
                                        />
                                    </div>

                                    {decision && (
                                        <DecisionInformation
                                            decision={decision}
                                        />
                                    )}
                                </div>
                            );
                        })
                    )}
                </div>

                {decisions.some(
                    (decision) =>
                        !approvers.some(
                            (approver) =>
                                approver.id ===
                                decision.assignmentId,
                        ),
                ) && (
                        <div className="mt-5 space-y-3">
                            <h5 className="text-sm font-semibold text-gray-800 dark:text-white">
                                Additional recorded decisions
                            </h5>

                            {decisions
                                .filter(
                                    (decision) =>
                                        !approvers.some(
                                            (approver) =>
                                                approver.id ===
                                                decision.assignmentId,
                                        ),
                                )
                                .map((decision) => (
                                    <DecisionInformation
                                        key={decision.id}
                                        decision={decision}
                                    />
                                ))}
                        </div>
                    )}
            </div>
        </div>
    );
}

export default function WelfareClaimApprovalTimeline({
    round,
}: {
    round: WelfareClaimRound;
}) {
    const stages = [
        ...(round.stages ?? []),
    ].sort(
        (first, second) =>
            first.stageOrder - second.stageOrder,
    );

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h3 className="text-lg font-semibold text-gray-800 dark:text-white">
                        Approval round {round.roundNumber}
                    </h3>

                    <p className="mt-1 text-xs text-gray-500">
                        Started:{" "}
                        {formatClaimDate(round.startedAt)}
                    </p>
                </div>

                <WelfareClaimRoundStatus
                    status={round.status}
                />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
                <ClaimDetailField
                    label="Completed at"
                    value={formatClaimDate(
                        round.completedAt,
                    )}
                />

                <ClaimDetailField
                    label="Completion reason"
                    value={round.completionReason}
                />
            </div>

            {stages.length === 0 ? (
                <p className="rounded-lg border border-dashed border-gray-300 p-6 text-center text-sm text-gray-500 dark:border-gray-700">
                    No approval stages available.
                </p>
            ) : (
                <div className="ml-2">
                    {stages.map((stage) => (
                        <ApprovalStage
                            key={stage.id}
                            stage={stage}
                        />
                    ))}
                </div>
            )}
        </div>
    );
}