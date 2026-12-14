import { useEffect } from "react";

import {
    Link,
    useNavigate,
} from "react-router-dom";

import PageMeta from "../../components/common/PageMeta";
import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import ComponentCard from "../../components/common/ComponentCard";

import WelfareWorkflowForm from "../../components/customforms/WelfareWorkflowForm";

import {
    WelfareFeedback,
} from "../../components/customComponents/WelfareWorkflowSharedComponents";

import {
    useWelfareWorkflow,
} from "../../hooks/useWelfareWorkflow";

export default function CreateWelfareWorkflow() {
    const navigate = useNavigate();

    const {
        createWorkflow,
        submitting,
        message,
        error,
        clearMessage,
    } = useWelfareWorkflow();

    useEffect(() => {
        clearMessage();
    }, [clearMessage]);

    return (
        <>
            <PageMeta
                title="Create Welfare Workflow"
                description="Create a configurable welfare approval workflow"
            />

            <PageBreadcrumb pageTitle="Create Welfare Workflow" />

            <div className="space-y-6">
                <WelfareFeedback
                    message={message}
                    error={error}
                />

                <ComponentCard title="Workflow Information">
                    <div className="mb-6">
                        <Link
                            to="/welfare-workflows"
                            className="text-sm font-medium text-brand-500"
                        >
                            Back to workflows
                        </Link>

                        <p className="mt-3 text-sm text-gray-500">
                            Define the workflow information
                            and claim type. Approval stages
                            and approvers can be configured
                            through its workflow versions.
                        </p>
                    </div>

                    <WelfareWorkflowForm
                        submitting={submitting}
                        onCancel={() =>
                            navigate("/welfare-workflows")
                        }
                        onSubmit={async (payload) => {
                            const workflow =
                                await createWorkflow(payload);

                            if (!workflow) {
                                return false;
                            }

                            navigate(
                                `/welfare-workflows/${workflow.id}`,
                            );

                            return true;
                        }}
                    />
                </ComponentCard>
            </div>
        </>
    );
}