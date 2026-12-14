import {
    useEffect,
    useState,
} from "react";

import { Link } from "react-router-dom";

import PageMeta from "../../components/common/PageMeta";
import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import ComponentCard from "../../components/common/ComponentCard";

import WelfareWorkflowFilters from "../../components/customComponents/WelfareWorkflowFilters";
import WelfareWorkflowsTable from "../../components/tables/BasicTables/WelfareWorkflowsTable";

import {
    WelfareFeedback,
    WelfarePagination,
    WelfareConfirmation,
    welfareButtonClass,
    welfareSecondaryButtonClass,
} from "../../components/customComponents/WelfareWorkflowSharedComponents";

import {
    useWelfareWorkflow,
} from "../../hooks/useWelfareWorkflow";

import type {
    WelfareWorkflow,
    WelfareWorkflowFilters as Filters,
} from "../../types/WelfareWorkflowType";

const DEFAULT_FILTERS: Filters = {
    page: 1,
    limit: 20,
    sortBy: "createdAt",
    sortOrder: "desc",
};

interface Confirmation {
    workflow: WelfareWorkflow;
    action: "ACTIVATE" | "DEACTIVATE";
}

export default function WelfareWorkflowsPage() {
    const {
        workflows,
        pagination,
        loading,
        submitting,
        message,
        error,
        fetchWorkflows,
        activateWorkflow,
        deactivateWorkflow,
        clearMessage,
    } = useWelfareWorkflow();

    const [filters, setFilters] =
        useState<Filters>(DEFAULT_FILTERS);

    const [confirmation, setConfirmation] =
        useState<Confirmation | null>(null);

    useEffect(() => {
        const timer = window.setTimeout(() => {
            void fetchWorkflows({
                ...filters,
                search:
                    filters.search?.trim() ||
                    undefined,
            });
        }, 300);

        return () => {
            window.clearTimeout(timer);
        };
    }, [filters, fetchWorkflows]);

    const handleRefresh = async () => {
        await fetchWorkflows({
            ...filters,
            search:
                filters.search?.trim() ||
                undefined,
        });
    };

    const handleConfirm = async () => {
        if (!confirmation) {
            return false;
        }

        return confirmation.action === "ACTIVATE"
            ? activateWorkflow(
                  confirmation.workflow.id,
              )
            : deactivateWorkflow(
                  confirmation.workflow.id,
              );
    };

    return (
        <>
            <PageMeta
                title="Welfare Workflows"
                description="Manage configurable welfare claim approval workflows"
            />

            <PageBreadcrumb pageTitle="Welfare Workflows" />

            <div className="space-y-6">
                <WelfareFeedback
                    message={message}
                    error={error}
                />

                <ComponentCard title="Welfare Workflow Management">
                    <div className="flex flex-wrap items-center justify-between gap-4">
                        <div>
                            <h2 className="text-lg font-semibold text-gray-800 dark:text-white">
                                Approval workflows
                            </h2>

                            <p className="mt-1 text-sm text-gray-500">
                                Configure approval processes
                                for different welfare claim
                                types.
                            </p>
                        </div>

                        <div className="flex flex-wrap gap-3">
                            <button
                                type="button"
                                className={
                                    welfareSecondaryButtonClass
                                }
                                disabled={
                                    loading || submitting
                                }
                                onClick={() =>
                                    void handleRefresh()
                                }
                            >
                                Refresh
                            </button>

                            <Link
                                to="/welfare-workflows/create"
                                className={
                                    welfareButtonClass
                                }
                            >
                                + Create workflow
                            </Link>
                        </div>
                    </div>

                    <div className="mt-6">
                        <WelfareWorkflowFilters
                            filters={filters}
                            onChange={setFilters}
                            onReset={() =>
                                setFilters({
                                    ...DEFAULT_FILTERS,
                                })
                            }
                        />
                    </div>
                </ComponentCard>

                <ComponentCard title="Available Workflows">
                    <div className="space-y-4">
                        <div className="flex items-center justify-between">
                            <p className="text-sm text-gray-500">
                                Total workflows:{" "}
                                {pagination.total}
                            </p>
                        </div>

                        <WelfareWorkflowsTable
                            workflows={workflows}
                            loading={loading}
                            submitting={submitting}
                            onActivate={(workflow) => {
                                clearMessage();

                                setConfirmation({
                                    workflow,
                                    action: "ACTIVATE",
                                });
                            }}
                            onDeactivate={(workflow) => {
                                clearMessage();

                                setConfirmation({
                                    workflow,
                                    action: "DEACTIVATE",
                                });
                            }}
                        />

                        <WelfarePagination
                            pagination={pagination}
                            loading={loading}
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
            </div>

            {confirmation && (
                <WelfareConfirmation
                    title={
                        confirmation.action === "ACTIVATE"
                            ? "Activate workflow"
                            : "Deactivate workflow"
                    }
                    description={
                        confirmation.action === "ACTIVATE"
                            ? `Activate "${confirmation.workflow.name}"? The backend will verify that the workflow satisfies activation requirements.`
                            : `Deactivate "${confirmation.workflow.name}"? This may affect its availability for new welfare claims.`
                    }
                    confirmLabel={
                        confirmation.action === "ACTIVATE"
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