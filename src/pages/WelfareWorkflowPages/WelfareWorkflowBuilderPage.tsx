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

import WelfareWorkflowVersionForm from "../../components/customforms/WelfareWorkflowVersionForm";
import WelfareWorkflowStageForm from "../../components/customforms/WelfareWorkflowStageForm";
import WelfareStageApproverForm from "../../components/customforms/WelfareStageApproverForm";

import WelfarePublicationPreview from "../../components/customComponents/WelfarePublicationPreview";

import {
    WelfareFeedback,
    WelfareVersionStatus,
    WelfareActiveStatus,
    WelfareEmptyState,
    WelfareFormPanel,
    WelfareConfirmation,
    welfareButtonClass,
    welfareSecondaryButtonClass,
} from "../../components/customComponents/WelfareWorkflowSharedComponents";

import {
    APPROVAL_POLICY_LABELS,
    REJECTION_POLICY_LABELS,
    getWelfareApproverName,
    getWelfareApproverScope,
    formatWelfareDate,
} from "../../utils/welfareWorkflowUtils";

import {
    useWelfareWorkflowBuilder,
} from "../../hooks/useWelfareWorkflowBuilder";

import type {
    WelfareWorkflowStage,
    WelfareStageApprover,
} from "../../types/WelfareWorkflowType";

type Editor =
    | { type: "VERSION" }
    | { type: "CREATE_STAGE" }
    | {
        type: "UPDATE_STAGE";
        stage: WelfareWorkflowStage;
    }
    | {
        type: "CREATE_APPROVER";
        stageId: string;
    }
    | {
        type: "UPDATE_APPROVER";
        approver: WelfareStageApprover;
    };

interface Confirmation {
    title: string;
    description: string;
    confirmLabel: string;
    action: () => Promise<boolean>;
}

export default function WelfareWorkflowBuilderPage() {
    const { versionId } = useParams<{
        versionId: string;
    }>();

    const builder = useWelfareWorkflowBuilder();

    const {
        fetchVersion,
        resetBuilder,
        version,
        stages,
        canEdit,
        loading,
        submitting,
        validating,
        publicationPreview,
        message,
        error,
    } = builder;

    const [editor, setEditor] =
        useState<Editor | null>(null);

    const [confirmation, setConfirmation] =
        useState<Confirmation | null>(null);

    const busy =
        submitting || validating || loading;

    useEffect(() => {
        resetBuilder();

        setEditor(null);
        setConfirmation(null);

        if (versionId) {
            void fetchVersion(versionId);
        }

        return resetBuilder;
    }, [versionId, fetchVersion, resetBuilder]);

    const openEditor = (value: Editor) => {
        builder.clearMessage();
        setEditor(value);
    };

    const saveAndClose = async (
        action: () => Promise<boolean>,
    ) => {
        const success = await action();

        if (success) {
            setEditor(null);
        }

        return success;
    };

    const confirm = (
        title: string,
        description: string,
        confirmLabel: string,
        action: () => Promise<boolean>,
    ) => {
        setConfirmation({
            title,
            description,
            confirmLabel,
            action,
        });
    };

    const actionClass =
        "rounded-lg border border-gray-200 px-3 py-2 text-xs font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800";

    const dangerClass =
        "rounded-lg px-3 py-2 text-xs font-medium text-red-600 hover:bg-red-50 disabled:opacity-50 dark:hover:bg-red-500/10";

    const controlsDisabled = busy || !!editor;

    if (!version || version.id !== versionId) {
        return (
            <>
                <PageMeta
                    title="Workflow Builder"
                    description="Configure welfare approval workflows"
                />

                <PageBreadcrumb
                    pageTitle="Workflow Builder"
                    backTo="/welfare-workflows"
                    backLabel="Back to Workflows"
                />

                <WelfareFeedback error={error} />

                <ComponentCard title="Workflow version">
                    {loading ? (
                        <p className="text-sm text-gray-500">
                            Loading workflow configuration...
                        </p>
                    ) : (
                        <WelfareEmptyState
                            title="Workflow version unavailable"
                            description="The requested version could not be loaded."
                        >
                            <button
                                className={
                                    welfareButtonClass
                                }
                                onClick={() => {
                                    if (versionId) {
                                        void fetchVersion(
                                            versionId,
                                        );
                                    }
                                }}
                            >
                                Retry
                            </button>
                        </WelfareEmptyState>
                    )}
                </ComponentCard>
            </>
        );
    }

    return (
        <>
            <PageMeta
                title="Workflow Builder"
                description="Manage welfare approval stages and approvers"
            />

            <PageBreadcrumb
                pageTitle="Workflow Builder"
                backTo={`/welfare-workflows/${version.workflowId}`}
                backLabel="Back to Workflow Versions"
            />
            <div className="space-y-6">
                <WelfareFeedback
                    message={message}
                    error={error}
                />

                <ComponentCard
                    title={
                        version.workflow?.name ??
                        "Welfare Workflow"
                    }
                >
                    <div className="flex flex-wrap items-start justify-between gap-4">
                        <div className="space-y-3">
                            <Link
                                to={`/welfare-workflows/${version.workflowId}`}
                                className="text-sm font-medium text-brand-500"
                            >
                                Back to workflow details
                            </Link>

                            <div className="flex flex-wrap items-center gap-3">
                                <h2 className="text-xl font-semibold text-gray-800 dark:text-white">
                                    Version{" "}
                                    {version.versionNumber}
                                </h2>

                                <WelfareVersionStatus
                                    status={version.status}
                                />
                            </div>

                            <p className="text-sm text-gray-500">
                                {version.description ||
                                    "No version description"}
                            </p>

                            <p className="text-xs text-gray-500">
                                Created:{" "}
                                {formatWelfareDate(
                                    version.createdAt,
                                )}
                            </p>

                            {version.publishedAt && (
                                <p className="text-xs text-gray-500">
                                    Published:{" "}
                                    {formatWelfareDate(
                                        version.publishedAt,
                                    )}
                                </p>
                            )}

                            {version.retiredAt && (
                                <p className="text-xs text-gray-500">
                                    Retired:{" "}
                                    {formatWelfareDate(
                                        version.retiredAt,
                                    )}
                                </p>
                            )}
                        </div>

                        <div className="flex flex-wrap gap-2">
                            {canEdit && (
                                <>
                                    <button
                                        className={
                                            welfareSecondaryButtonClass
                                        }
                                        disabled={
                                            controlsDisabled
                                        }
                                        onClick={() =>
                                            openEditor({
                                                type: "VERSION",
                                            })
                                        }
                                    >
                                        Edit draft
                                    </button>

                                    <button
                                        className={
                                            welfareSecondaryButtonClass
                                        }
                                        disabled={
                                            controlsDisabled
                                        }
                                        onClick={() =>
                                            void builder.previewPublication()
                                        }
                                    >
                                        {validating
                                            ? "Validating..."
                                            : "Validate configuration"}
                                    </button>

                                    <button
                                        className={
                                            welfareButtonClass
                                        }
                                        disabled={
                                            controlsDisabled ||
                                            !publicationPreview?.valid
                                        }
                                        onClick={() =>
                                            confirm(
                                                "Publish workflow version",
                                                "Publish this configuration? Published versions cannot be edited.",
                                                "Publish version",
                                                builder.publishVersion,
                                            )
                                        }
                                    >
                                        Publish version
                                    </button>
                                </>
                            )}

                            {version.status ===
                                "PUBLISHED" && (
                                    <button
                                        className={
                                            dangerClass
                                        }
                                        disabled={busy}
                                        onClick={() =>
                                            confirm(
                                                "Retire workflow version",
                                                "Retire this published version? The backend will enforce applicable lifecycle restrictions.",
                                                "Retire version",
                                                builder.retireVersion,
                                            )
                                        }
                                    >
                                        Retire version
                                    </button>
                                )}
                        </div>
                    </div>
                </ComponentCard>

                <div className="grid gap-4 sm:grid-cols-3">
                    {[
                        {
                            label: "Total stages",
                            value: stages.length,
                        },
                        {
                            label: "Active stages",
                            value: stages.filter(
                                (stage) => stage.isActive,
                            ).length,
                        },
                        {
                            label: "Active approver configurations",
                            value: stages.reduce(
                                (total, stage) =>
                                    total +
                                    (
                                        stage.approvers ??
                                        []
                                    ).filter(
                                        (approver) =>
                                            approver.isActive,
                                    ).length,
                                0,
                            ),
                        },
                    ].map((item) => (
                        <div
                            key={item.label}
                            className="rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03]"
                        >
                            <p className="text-sm text-gray-500">
                                {item.label}
                            </p>

                            <p className="mt-2 text-2xl font-semibold text-gray-800 dark:text-white">
                                {item.value}
                            </p>
                        </div>
                    ))}
                </div>

                {!canEdit && (
                    <div className="rounded-lg border border-gray-200 p-4 text-sm text-gray-600 dark:border-gray-700 dark:text-gray-400">
                        This version is read-only. Create
                        a new draft version to change its
                        configuration.
                    </div>
                )}

                {editor && canEdit && (
                    <WelfareFormPanel
                        title={
                            editor.type === "VERSION"
                                ? "Update draft version"
                                : editor.type ===
                                    "CREATE_STAGE"
                                    ? "Create approval stage"
                                    : editor.type ===
                                        "UPDATE_STAGE"
                                        ? "Update approval stage"
                                        : editor.type ===
                                            "CREATE_APPROVER"
                                            ? "Add stage approver"
                                            : "Update stage approver"
                        }
                        submitting={submitting}
                        onClose={() => setEditor(null)}
                    >
                        {editor.type === "VERSION" && (
                            <WelfareWorkflowVersionForm
                                workflowId={
                                    version.workflowId
                                }
                                initialData={version}
                                submitting={submitting}
                                onCancel={() =>
                                    setEditor(null)
                                }
                                onSubmit={(payload) =>
                                    saveAndClose(() =>
                                        builder.updateVersion(
                                            {
                                                description:
                                                    payload.description ??
                                                    null,
                                            },
                                        ),
                                    )
                                }
                            />
                        )}

                        {editor.type ===
                            "CREATE_STAGE" && (
                                <WelfareWorkflowStageForm
                                    stageCount={stages.length}
                                    submitting={submitting}
                                    onCancel={() =>
                                        setEditor(null)
                                    }
                                    onSubmit={(payload) =>
                                        saveAndClose(() =>
                                            builder.createStage(
                                                payload,
                                            ),
                                        )
                                    }
                                />
                            )}

                        {editor.type ===
                            "UPDATE_STAGE" && (
                                <WelfareWorkflowStageForm
                                    initialData={editor.stage}
                                    stageCount={stages.length}
                                    submitting={submitting}
                                    onCancel={() =>
                                        setEditor(null)
                                    }
                                    onSubmit={(payload) =>
                                        saveAndClose(() =>
                                            builder.updateStage(
                                                editor.stage.id,
                                                payload,
                                            ),
                                        )
                                    }
                                />
                            )}

                        {editor.type ===
                            "CREATE_APPROVER" && (
                                <WelfareStageApproverForm
                                    submitting={submitting}
                                    onCancel={() =>
                                        setEditor(null)
                                    }
                                    onSubmit={(payload) =>
                                        saveAndClose(() =>
                                            builder.createApprover(
                                                editor.stageId,
                                                payload,
                                            ),
                                        )
                                    }
                                />
                            )}

                        {editor.type ===
                            "UPDATE_APPROVER" && (
                                <WelfareStageApproverForm
                                    initialData={
                                        editor.approver
                                    }
                                    submitting={submitting}
                                    onCancel={() =>
                                        setEditor(null)
                                    }
                                    onSubmit={(payload) =>
                                        saveAndClose(() =>
                                            builder.updateApprover(
                                                editor.approver
                                                    .id,
                                                payload,
                                            ),
                                        )
                                    }
                                />
                            )}
                    </WelfareFormPanel>
                )}

                <ComponentCard title="Approval stages">
                    <div className="space-y-5">
                        {canEdit && (
                            <div className="flex justify-end">
                                <button
                                    className={
                                        welfareButtonClass
                                    }
                                    disabled={
                                        controlsDisabled
                                    }
                                    onClick={() =>
                                        openEditor({
                                            type: "CREATE_STAGE",
                                        })
                                    }
                                >
                                    + Add approval stage
                                </button>
                            </div>
                        )}

                        {stages.length === 0 && (
                            <WelfareEmptyState
                                title="No approval stages"
                                description="Configure the approval stages required for this workflow."
                            />
                        )}

                        {stages.map((stage, index) => (
                            <section
                                key={stage.id}
                                className="rounded-xl border border-gray-200 p-5 dark:border-gray-700"
                            >
                                <div className="flex flex-wrap items-start justify-between gap-4">
                                    <div className="flex items-start gap-3">
                                        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-50 font-semibold text-brand-600 dark:bg-brand-500/10">
                                            {stage.stageOrder}
                                        </div>

                                        <div>
                                            <h3 className="font-semibold text-gray-800 dark:text-white">
                                                {stage.name}
                                            </h3>

                                            <p className="mt-1 text-xs text-gray-500">
                                                {
                                                    APPROVAL_POLICY_LABELS[
                                                    stage.approvalPolicy
                                                    ]
                                                }

                                                {stage.approvalPolicy ===
                                                    "MINIMUM_COUNT" &&
                                                    ` (${stage.minimumApprovals})`}

                                                {" · "}

                                                {
                                                    REJECTION_POLICY_LABELS[
                                                    stage.rejectionPolicy
                                                    ]
                                                }
                                            </p>

                                            <div className="mt-2">
                                                <WelfareActiveStatus
                                                    isActive={
                                                        stage.isActive
                                                    }
                                                />
                                            </div>
                                        </div>
                                    </div>

                                    {canEdit && (
                                        <div className="flex flex-wrap gap-2">
                                            <button
                                                className={
                                                    actionClass
                                                }
                                                disabled={
                                                    controlsDisabled ||
                                                    index === 0
                                                }
                                                onClick={() =>
                                                    void builder.moveStage(
                                                        stage.id,
                                                        stages[
                                                            index -
                                                            1
                                                        ]
                                                            .stageOrder,
                                                    )
                                                }
                                            >
                                                Move up
                                            </button>

                                            <button
                                                className={
                                                    actionClass
                                                }
                                                disabled={
                                                    controlsDisabled ||
                                                    index ===
                                                    stages.length -
                                                    1
                                                }
                                                onClick={() =>
                                                    void builder.moveStage(
                                                        stage.id,
                                                        stages[
                                                            index +
                                                            1
                                                        ]
                                                            .stageOrder,
                                                    )
                                                }
                                            >
                                                Move down
                                            </button>

                                            <button
                                                className={
                                                    actionClass
                                                }
                                                disabled={
                                                    controlsDisabled
                                                }
                                                onClick={() =>
                                                    openEditor({
                                                        type: "UPDATE_STAGE",
                                                        stage,
                                                    })
                                                }
                                            >
                                                Edit
                                            </button>

                                            <button
                                                className={
                                                    actionClass
                                                }
                                                disabled={
                                                    controlsDisabled
                                                }
                                                onClick={() =>
                                                    confirm(
                                                        stage.isActive
                                                            ? "Deactivate stage"
                                                            : "Activate stage",
                                                        `Change the status of "${stage.name}"?`,
                                                        stage.isActive
                                                            ? "Deactivate"
                                                            : "Activate",
                                                        () =>
                                                            stage.isActive
                                                                ? builder.deactivateStage(
                                                                    stage.id,
                                                                )
                                                                : builder.activateStage(
                                                                    stage.id,
                                                                ),
                                                    )
                                                }
                                            >
                                                {stage.isActive
                                                    ? "Deactivate"
                                                    : "Activate"}
                                            </button>

                                            <button
                                                className={
                                                    dangerClass
                                                }
                                                disabled={
                                                    controlsDisabled
                                                }
                                                onClick={() =>
                                                    confirm(
                                                        "Delete approval stage",
                                                        `Delete "${stage.name}" and its approver configurations?`,
                                                        "Delete stage",
                                                        () =>
                                                            builder.deleteStage(
                                                                stage.id,
                                                            ),
                                                    )
                                                }
                                            >
                                                Delete
                                            </button>
                                        </div>
                                    )}
                                </div>

                                {stage.description && (
                                    <p className="mt-4 text-sm text-gray-500">
                                        {stage.description}
                                    </p>
                                )}

                                <div className="mt-5 border-t border-gray-100 pt-4 dark:border-gray-800">
                                    <div className="mb-3 flex items-center justify-between">
                                        <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                                            Approvers (
                                            {
                                                (
                                                    stage.approvers ??
                                                    []
                                                ).length
                                            }
                                            )
                                        </h4>

                                        {canEdit && (
                                            <button
                                                className={
                                                    actionClass
                                                }
                                                disabled={
                                                    controlsDisabled
                                                }
                                                onClick={() =>
                                                    openEditor({
                                                        type: "CREATE_APPROVER",
                                                        stageId:
                                                            stage.id,
                                                    })
                                                }
                                            >
                                                + Add approver
                                            </button>
                                        )}
                                    </div>

                                    <div className="space-y-3">
                                        {(
                                            stage.approvers ??
                                            []
                                        ).length === 0 && (
                                                <p className="text-sm text-gray-500">
                                                    No approvers
                                                    configured.
                                                </p>
                                            )}

                                        {(
                                            stage.approvers ??
                                            []
                                        ).map(
                                            (approver) => (
                                                <div
                                                    key={
                                                        approver.id
                                                    }
                                                    className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-gray-50 p-4 dark:bg-gray-800/50"
                                                >
                                                    <div>
                                                        <p className="text-sm font-medium text-gray-800 dark:text-white">
                                                            {getWelfareApproverName(
                                                                approver,
                                                            )}
                                                        </p>

                                                        <p className="mt-1 text-xs text-gray-500">
                                                            {getWelfareApproverScope(
                                                                approver,
                                                            )}
                                                        </p>

                                                        <div className="mt-2">
                                                            <WelfareActiveStatus
                                                                isActive={
                                                                    approver.isActive
                                                                }
                                                            />
                                                        </div>
                                                    </div>

                                                    {canEdit && (
                                                        <div className="flex flex-wrap gap-2">
                                                            <button
                                                                className={
                                                                    actionClass
                                                                }
                                                                disabled={
                                                                    controlsDisabled
                                                                }
                                                                onClick={() =>
                                                                    openEditor(
                                                                        {
                                                                            type: "UPDATE_APPROVER",
                                                                            approver,
                                                                        },
                                                                    )
                                                                }
                                                            >
                                                                Edit
                                                            </button>

                                                            <button
                                                                className={
                                                                    actionClass
                                                                }
                                                                disabled={
                                                                    controlsDisabled
                                                                }
                                                                onClick={() =>
                                                                    confirm(
                                                                        "Change approver status",
                                                                        "Change the status of this approver configuration?",
                                                                        approver.isActive
                                                                            ? "Deactivate"
                                                                            : "Activate",
                                                                        () =>
                                                                            approver.isActive
                                                                                ? builder.deactivateApprover(
                                                                                    approver.id,
                                                                                )
                                                                                : builder.activateApprover(
                                                                                    approver.id,
                                                                                ),
                                                                    )
                                                                }
                                                            >
                                                                {approver.isActive
                                                                    ? "Deactivate"
                                                                    : "Activate"}
                                                            </button>

                                                            <button
                                                                className={
                                                                    dangerClass
                                                                }
                                                                disabled={
                                                                    controlsDisabled
                                                                }
                                                                onClick={() =>
                                                                    confirm(
                                                                        "Delete approver",
                                                                        "Remove this approver configuration from the stage?",
                                                                        "Delete approver",
                                                                        () =>
                                                                            builder.deleteApprover(
                                                                                approver.id,
                                                                            ),
                                                                    )
                                                                }
                                                            >
                                                                Delete
                                                            </button>
                                                        </div>
                                                    )}
                                                </div>
                                            ),
                                        )}
                                    </div>
                                </div>
                            </section>
                        ))}
                    </div>
                </ComponentCard>

                {publicationPreview && (
                    <WelfarePublicationPreview
                        preview={publicationPreview}
                    />
                )}
            </div>

            {confirmation && (
                <WelfareConfirmation
                    title={confirmation.title}
                    description={
                        confirmation.description
                    }
                    confirmLabel={
                        confirmation.confirmLabel
                    }
                    onConfirm={confirmation.action}
                    onClose={() =>
                        setConfirmation(null)
                    }
                />
            )}
        </>
    );
}