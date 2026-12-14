import { useEffect } from "react";

import {
    Link,
    useNavigate,
    useParams,
} from "react-router-dom";

import PageMeta from "../../components/common/PageMeta";
import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import ComponentCard from "../../components/common/ComponentCard";

import WelfareWorkflowForm from "../../components/customforms/WelfareWorkflowForm";

import {
    WelfareFeedback,
    WelfareEmptyState,
    welfareButtonClass,
} from "../../components/customComponents/WelfareWorkflowSharedComponents";

import {
    useWelfareWorkflow,
} from "../../hooks/useWelfareWorkflow";

export default function UpdateWelfareWorkflow() {
    const navigate = useNavigate();

    const { workflowId } = useParams<{
        workflowId: string;
    }>();

    const {
        selectedWorkflow,
        detailLoading,
        submitting,
        message,
        error,
        fetchWorkflow,
        updateWorkflow,
        clearMessage,
        clearSelectedWorkflow,
    } = useWelfareWorkflow();

    useEffect(() => {
        clearMessage();
        clearSelectedWorkflow();

        if (workflowId) {
            void fetchWorkflow(workflowId);
        }

        return clearSelectedWorkflow;
    }, [
        workflowId,
        fetchWorkflow,
        clearMessage,
        clearSelectedWorkflow,
    ]);

    const workflow =
        selectedWorkflow?.id === workflowId
            ? selectedWorkflow
            : null;

    return (
        <>
            <PageMeta
                title="Update Welfare Workflow"
                description="Update welfare workflow information"
            />

            <PageBreadcrumb pageTitle="Update Welfare Workflow" />

            <div className="space-y-6">
                <WelfareFeedback
                    message={message}
                    error={error}
                />

                <ComponentCard title="Workflow Information">
                    <div className="mb-6">
                        <Link
                            to={
                                workflowId
                                    ? `/welfare-workflows/${workflowId}`
                                    : "/welfare-workflows"
                            }
                            className="text-sm font-medium text-brand-500"
                        >
                            Back to workflow
                        </Link>
                    </div>

                    {detailLoading ? (
                        <p className="py-8 text-center text-sm text-gray-500">
                            Loading workflow information...
                        </p>
                    ) : workflow ? (
                        <WelfareWorkflowForm
                            key={workflow.id}
                            initialData={workflow}
                            submitting={submitting}
                            onCancel={() =>
                                navigate(
                                    `/welfare-workflows/${workflow.id}`,
                                )
                            }
                            onSubmit={async (payload) => {
                                const success =
                                    await updateWorkflow(
                                        workflow.id,
                                        {
                                            name: payload.name,
                                            code: payload.code,
                                            description:
                                                payload.description,
                                        },
                                    );

                                if (success) {
                                    navigate(
                                        `/welfare-workflows/${workflow.id}`,
                                    );
                                }

                                return success;
                            }}
                        />
                    ) : (
                        <WelfareEmptyState
                            title="Workflow unavailable"
                            description="The requested workflow could not be loaded."
                        >
                            <button
                                type="button"
                                className={welfareButtonClass}
                                onClick={() => {
                                    if (workflowId) {
                                        void fetchWorkflow(
                                            workflowId,
                                        );
                                    }
                                }}
                            >
                                Retry
                            </button>
                        </WelfareEmptyState>
                    )}
                </ComponentCard>
            </div>
        </>
    );
}