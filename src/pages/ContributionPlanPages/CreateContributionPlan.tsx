import {
    useEffect,
    useState,
} from "react";

import { useNavigate } from "react-router-dom";

import PageMeta from "../../components/common/PageMeta";

import PageBreadcrumb from "../../components/common/PageBreadCrumb";

import ContributionPlanForm from "../../components/customforms/ContributionPlanForm";

import {
    useContributionPlans,
} from "../../hooks/useContributionPlans";

const CreateContributionPlan = () => {

    const navigate = useNavigate();

    const {
        loading,
        message,
        messageType,
        createPlan,
        clearMessage,
    } = useContributionPlans();

    const [submitting, setSubmitting] =
        useState(false);

    // ==================================================
    // CLEAR STALE FEEDBACK
    // ==================================================

    useEffect(() => {

        clearMessage();

    }, [clearMessage]);

    // ==================================================
    // SUBMIT
    // ==================================================

    const handleSubmit = async (
        payload: Parameters<typeof createPlan>[0],
    ): Promise<boolean> => {

        if (submitting || loading) {
            return false;
        }

        setSubmitting(true);

        clearMessage();

        try {

            const success =
                await createPlan(payload);

            if (success) {

                navigate("/contribution-plans", {
                    replace: true,
                });
            }

            return success;

        } finally {

            setSubmitting(false);
        }
    };

    // ==================================================
    // CANCEL
    // ==================================================

    const handleCancel = () => {

        if (submitting) {
            return;
        }

        clearMessage();

        navigate("/contribution-plans");
    };

    // ==================================================
    // RENDER
    // ==================================================

    return (
        <>
            <PageMeta
                title="Create Contribution Plan | Welfare Management"
                description="Create a new contribution plan."
            />

            <PageBreadcrumb
                pageTitle="Create Contribution Plan"
                backTo="/contribution-plans"
                backLabel="Back to Contribution Plans"
                hideBack={submitting}
            />

            <div className="space-y-6">

                <ContributionPlanForm
                    mode="create"
                    loading={loading || submitting}
                    message={message}
                    messageType={messageType}
                    onDismissMessage={clearMessage}
                    onSubmit={handleSubmit}
                    onCancel={handleCancel}
                />

            </div>
        </>
    );
};

export default CreateContributionPlan;