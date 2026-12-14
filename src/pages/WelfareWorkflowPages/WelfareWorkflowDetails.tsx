import {
    useEffect,
    useState,
} from "react";

import {
    Link,
    useNavigate,
    useParams,
} from "react-router-dom";

import PageMeta from "../../components/common/PageMeta";
import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import ComponentCard from "../../components/common/ComponentCard";

import WelfareWorkflowVersionForm from "../../components/customforms/WelfareWorkflowVersionForm";
import WelfareWorkflowVersionsTable from "../../components/tables/BasicTables/WelfareWorkflowVersionsTable";

import {
    WelfareFeedback,
    WelfareActiveStatus,
    WelfarePagination,
    WelfareConfirmation,
    WelfareFormPanel,
    WelfareEmptyState,
    WelfareField,
    welfareInputClass,
    welfareButtonClass,
    welfareSecondaryButtonClass,
} from "../../components/customComponents/WelfareWorkflowSharedComponents";

import {
    WELFARE_VERSION_STATUSES,
} from "../../types/WelfareWorkflowType";

import type {
    WelfareWorkflowVersionFilters,
    WelfareWorkflowVersionStatus,
} from "../../types/WelfareWorkflowType";

import {
    formatWelfareDate,
    formatWelfareEnum,
    getWelfareUserName,
} from "../../utils/welfareWorkflowUtils";

import {
    useWelfareWorkflow,
} from "../../hooks/useWelfareWorkflow";

const DEFAULT_VERSION_FILTERS: WelfareWorkflowVersionFilters =
    {
        page: 1,
        limit: 20,
        sortBy: "versionNumber",
        sortOrder: "desc",
    };

function DetailField({
    label,
    value,
}: {
    label: string;
    value: string | number;
}) {
    return (
        <div>
            <p className="text-xs font-medium text-gray-500">
                {label}
            </p>

            <p className="mt-2 break-words text-sm font-medium text-gray-800 dark:text-white">
                {value}
            </p>
        </div>
    );
}

export default function WelfareWorkflowDetails() {
    const navigate = useNavigate();

    const { workflowId } = useParams<{
        workflowId: string;
    }>();

    const {
        selectedWorkflow,
        versions,
        versionPagination,

        detailLoading,
        versionsLoading,
        submitting,

        message,
        error,

        fetchWorkflow,
        fetchVersions,
        createVersion,
        activateWorkflow,
        deactivateWorkflow,

        clearMessage,
        clearSelectedWorkflow,
    } = useWelfareWorkflow();

    const [versionFilters, setVersionFilters] =
        useState<WelfareWorkflowVersionFilters>(
            DEFAULT_VERSION_FILTERS,
        );

    const [showVersionForm, setShowVersionForm] =
        useState(false);

    const [confirmation, setConfirmation] =
        useState<"ACTIVATE" | "DEACTIVATE" | null>(
            null,
        );

    useEffect(() => {
        clearSelectedWorkflow();

        setShowVersionForm(false);
        setConfirmation(null);

        setVersionFilters({
            ...DEFAULT_VERSION_FILTERS,
        });

        if (workflowId) {
            void fetchWorkflow(workflowId);
        }

        return clearSelectedWorkflow;
    }, [
        workflowId,
        fetchWorkflow,
        clearSelectedWorkflow,
    ]);

    useEffect(() => {
        if (workflowId) {
            void fetchVersions(
                workflowId,
                versionFilters,
            );
        }
    }, [
        workflowId,
        versionFilters,
        fetchVersions,
    ]);

    const workflow =
        selectedWorkflow?.id === workflowId
            ? selectedWorkflow
            : null;

    const handleRefresh = async () => {
        if (!workflowId) {
            return;
        }

        await Promise.all([
            fetchWorkflow(workflowId),
            fetchVersions(
                workflowId,
                versionFilters,
            ),
        ]);
    };

    const handleConfirm = async () => {
        if (!workflow || !confirmation) {
            return false;
        }

        return confirmation === "ACTIVATE"
            ? activateWorkflow(workflow.id)
            : deactivateWorkflow(workflow.id);
    };

    if (!workflow) {
        return (
            <>
                <PageMeta
                    title="Welfare Workflow Details"
                    description="View workflow configuration"
                />

                <PageBreadcrumb pageTitle="Workflow Details" />

                <WelfareFeedback
                    message={message}
                    error={error}
                />

                <ComponentCard title="Workflow Details">
                    {detailLoading ? (
                        <p className="py-8 text-center text-sm text-gray-500">
                            Loading workflow details...
                        </p>
                    ) : (
                        <WelfareEmptyState
                            title="Workflow unavailable"
                            description="The requested workflow could not be loaded."
                        >
                            <div className="flex justify-center gap-3">
                                <Link
                                    to="/welfare-workflows"
                                    className={
                                        welfareSecondaryButtonClass
                                    }
                                >
                                    Back to workflows
                                </Link>

                                <button
                                    type="button"
                                    className={
                                        welfareButtonClass
                                    }
                                    onClick={() =>
                                        void handleRefresh()
                                    }
                                >
                                    Retry
                                </button>
                            </div>
                        </WelfareEmptyState>
                    )}
                </ComponentCard>
            </>
        );
    }

    return (
        <>
            <PageMeta
                title={workflow.name}
                description="Manage welfare workflow versions and lifecycle"
            />

            <PageBreadcrumb pageTitle="Workflow Details" />

            <div className="space-y-6">
                <WelfareFeedback
                    message={message}
                    error={error}
                />

                <ComponentCard title="Workflow Information">
                    <div className="flex flex-wrap items-start justify-between gap-4">
                        <div>
                            <Link
                                to="/welfare-workflows"
                                className="text-sm font-medium text-brand-500"
                            >
                                Back to workflows
                            </Link>

                            <div className="mt-4 flex flex-wrap items-center gap-3">
                                <h2 className="text-xl font-semibold text-gray-800 dark:text-white">
                                    {workflow.name}
                                </h2>

                                <WelfareActiveStatus
                                    isActive={
                                        workflow.isActive
                                    }
                                />
                            </div>

                            <p className="mt-2 text-sm text-gray-500">
                                {workflow.description ||
                                    "No description provided."}
                            </p>
                        </div>

                        <div className="flex flex-wrap gap-2">
                            <button
                                type="button"
                                className={
                                    welfareSecondaryButtonClass
                                }
                                disabled={
                                    detailLoading ||
                                    versionsLoading ||
                                    submitting
                                }
                                onClick={() =>
                                    void handleRefresh()
                                }
                            >
                                Refresh
                            </button>

                            <Link
                                to={`/welfare-workflows/edit/${workflow.id}`}
                                className={
                                    welfareSecondaryButtonClass
                                }
                            >
                                Edit workflow
                            </Link>

                            <button
                                type="button"
                                disabled={submitting}
                                className={
                                    workflow.isActive
                                        ? "rounded-lg border border-red-200 px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50 disabled:opacity-50 dark:border-red-500/30"
                                        : welfareButtonClass
                                }
                                onClick={() => {
                                    clearMessage();

                                    setConfirmation(
                                        workflow.isActive
                                            ? "DEACTIVATE"
                                            : "ACTIVATE",
                                    );
                                }}
                            >
                                {workflow.isActive
                                    ? "Deactivate"
                                    : "Activate"}
                            </button>
                        </div>
                    </div>

                    <div className="mt-6 grid gap-6 border-t border-gray-100 pt-6 sm:grid-cols-2 xl:grid-cols-3 dark:border-gray-800">
                        <DetailField
                            label="Workflow code"
                            value={workflow.code}
                        />

                        <DetailField
                            label="Claim type"
                            value={formatWelfareEnum(
                                workflow.claimType,
                            )}
                        />

                        <DetailField
                            label="Total versions"
                            value={
                                workflow._count?.versions ??
                                "—"
                            }
                        />

                        <DetailField
                            label="Created by"
                            value={getWelfareUserName(
                                workflow.createdBy,
                            )}
                        />

                        <DetailField
                            label="Created at"
                            value={formatWelfareDate(
                                workflow.createdAt,
                            )}
                        />

                        <DetailField
                            label="Last updated"
                            value={formatWelfareDate(
                                workflow.updatedAt,
                            )}
                        />
                    </div>
                </ComponentCard>

                {showVersionForm && (
                    <WelfareFormPanel
                        title="Create Draft Version"
                        submitting={submitting}
                        onClose={() =>
                            setShowVersionForm(false)
                        }
                    >
                        <WelfareWorkflowVersionForm
                            workflowId={workflow.id}
                            submitting={submitting}
                            onCancel={() =>
                                setShowVersionForm(false)
                            }
                            onSubmit={async (payload) => {
                                const version =
                                    await createVersion(
                                        workflow.id,
                                        payload,
                                    );

                                if (!version) {
                                    return false;
                                }

                                setShowVersionForm(false);

                                navigate(
                                    `/welfare-workflow-versions/${version.id}`,
                                );

                                return true;
                            }}
                        />
                    </WelfareFormPanel>
                )}

                <ComponentCard title="Workflow Versions">
                    <div className="space-y-5">
                        <div className="flex flex-wrap items-center justify-between gap-4">
                            <div>
                                <h3 className="font-medium text-gray-800 dark:text-white">
                                    Version history
                                </h3>

                                <p className="mt-1 text-sm text-gray-500">
                                    Configure drafts and
                                    review previously
                                    published configurations.
                                </p>
                            </div>

                            <button
                                type="button"
                                className={
                                    welfareButtonClass
                                }
                                disabled={
                                    submitting ||
                                    showVersionForm
                                }
                                onClick={() => {
                                    clearMessage();

                                    setShowVersionForm(true);
                                }}
                            >
                                + Create draft version
                            </button>
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                            <WelfareField label="Version status">
                                <select
                                    className={
                                        welfareInputClass
                                    }
                                    value={
                                        versionFilters.status ??
                                        ""
                                    }
                                    onChange={(event) =>
                                        setVersionFilters(
                                            (previous) => ({
                                                ...previous,

                                                status:
                                                    (event.target.value as WelfareWorkflowVersionStatus) ||
                                                    undefined,

                                                page: 1,
                                            }),
                                        )
                                    }
                                >
                                    <option value="">
                                        All versions
                                    </option>

                                    {WELFARE_VERSION_STATUSES.map(
                                        (status) => (
                                            <option
                                                key={status}
                                                value={status}
                                            >
                                                {formatWelfareEnum(
                                                    status,
                                                )}
                                            </option>
                                        ),
                                    )}
                                </select>
                            </WelfareField>

                            <WelfareField label="Sort order">
                                <select
                                    className={
                                        welfareInputClass
                                    }
                                    value={
                                        versionFilters.sortOrder ??
                                        "desc"
                                    }
                                    onChange={(event) =>
                                        setVersionFilters(
                                            (previous) => ({
                                                ...previous,

                                                sortBy:
                                                    "versionNumber",

                                                sortOrder:
                                                    event.target.value as
                                                        | "asc"
                                                        | "desc",

                                                page: 1,
                                            }),
                                        )
                                    }
                                >
                                    <option value="desc">
                                        Latest version first
                                    </option>

                                    <option value="asc">
                                        Earliest version first
                                    </option>
                                </select>
                            </WelfareField>
                        </div>

                        <WelfareWorkflowVersionsTable
                            versions={versions}
                            loading={versionsLoading}
                        />

                        <WelfarePagination
                            pagination={versionPagination}
                            loading={versionsLoading}
                            onPageChange={(page) =>
                                setVersionFilters(
                                    (previous) => ({
                                        ...previous,
                                        page,
                                    }),
                                )
                            }
                            onLimitChange={(limit) =>
                                setVersionFilters(
                                    (previous) => ({
                                        ...previous,
                                        limit,
                                        page: 1,
                                    }),
                                )
                            }
                        />
                    </div>
                </ComponentCard>
            </div>

            {confirmation && (
                <WelfareConfirmation
                    title={
                        confirmation === "ACTIVATE"
                            ? "Activate workflow"
                            : "Deactivate workflow"
                    }
                    description={
                        confirmation === "ACTIVATE"
                            ? `Activate "${workflow.name}"? The backend will validate the activation requirements.`
                            : `Deactivate "${workflow.name}"? Confirm that you want to change its availability.`
                    }
                    confirmLabel={
                        confirmation === "ACTIVATE"
                            ? "Activate"
                            : "Deactivate"
                    }
                    onConfirm={handleConfirm}
                    onClose={() =>
                        setConfirmation(null)
                    }
                />
            )}
        </>
    );
}