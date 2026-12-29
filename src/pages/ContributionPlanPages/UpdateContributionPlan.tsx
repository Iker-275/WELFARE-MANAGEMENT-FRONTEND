import {
    useEffect,
    useState,
} from "react";

import {
    useNavigate,
    useParams,
} from "react-router-dom";

import PageMeta from "../../components/common/PageMeta";

import PageBreadcrumb from "../../components/common/PageBreadCrumb";

import AlertMessage from "../../components/customComponents/AlertMessage";

import ContributionPlanForm from "../../components/customforms/ContributionPlanForm";

import {
    useContributionPlans,
} from "../../hooks/useContributionPlans";

import type {
    ContributionPlan,
    CreateContributionPlanDto,
} from "../../types/ContributionPlanType";

const UpdateContributionPlan = () => {

    const { planId } =
        useParams<{ planId: string }>();

    const navigate = useNavigate();

    const {
        loading,
        message,
        messageType,
        fetchPlan,
        updatePlan,
        clearMessage,
    } = useContributionPlans();

    const [plan, setPlan] =
        useState<ContributionPlan | null>(null);

    const [pageLoading, setPageLoading] =
        useState(true);

    const [submitting, setSubmitting] =
        useState(false);

    const [fetchFailed, setFetchFailed] =
        useState(false);

    const [revision, setRevision] =
        useState(0);

    // ==================================================
    // LOAD CONTRIBUTION PLAN
    // ==================================================

    useEffect(() => {

        let isMounted = true;

        const loadPlan = async () => {

            clearMessage();

            setPlan(null);

            if (!planId) {

                setFetchFailed(true);
                setPageLoading(false);

                return;
            }

            setPageLoading(true);
            setFetchFailed(false);

            try {

                const result =
                    await fetchPlan(planId);

                if (!isMounted) {
                    return;
                }

                if (result) {

                    setPlan(result);

                } else {

                    setFetchFailed(true);
                }

            } catch {

                if (isMounted) {

                    setFetchFailed(true);
                }

            } finally {

                if (isMounted) {

                    setPageLoading(false);
                }
            }
        };

        void loadPlan();

        return () => {

            isMounted = false;
        };

    }, [
        planId,
        fetchPlan,
        clearMessage,
        revision,
    ]);

    // ==================================================
    // SUBMIT
    // ==================================================

    const handleSubmit = async (
        payload: CreateContributionPlanDto,
    ): Promise<boolean> => {

        if (
            !planId ||
            !plan ||
            submitting ||
            loading
        ) {
            return false;
        }

        setSubmitting(true);

        clearMessage();

        try {

            const success =
                await updatePlan(
                    planId,
                    payload,
                );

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
    // RETRY
    // ==================================================

    const handleRetry = () => {

        if (!planId || pageLoading) {
            return;
        }

        setRevision(
            (current) => current + 1,
        );
    };

    // ==================================================
    // RENDER
    // ==================================================

    return (
        <>
            <PageMeta
                title="Update Contribution Plan | Welfare Management"
                description="Update an existing contribution plan."
            />

            <PageBreadcrumb
                pageTitle="Update Contribution Plan"
                backTo="/contribution-plans"
                backLabel="Back to Contribution Plans"
                hideBack={submitting}
            />

            <div className="space-y-6">

                {pageLoading ? (

                    <div
                        role="status"
                        className="flex items-center justify-center rounded-xl border border-gray-200 bg-white px-5 py-12 dark:border-gray-800 dark:bg-white/[0.03]"
                    >

                        <div className="flex items-center gap-3 text-sm text-gray-500 dark:text-gray-400">

                            <span className="h-5 w-5 animate-spin rounded-full border-2 border-gray-300 border-t-brand-500" />

                            Loading contribution plan...

                        </div>

                    </div>

                ) : fetchFailed || !plan ? (

                    <div className="space-y-4 rounded-xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-white/[0.03]">

                        <h3 className="text-lg font-semibold text-gray-800 dark:text-white/90">

                            Unable to Load Contribution Plan

                        </h3>

                        <AlertMessage
                            message={
                                message ||
                                "The requested contribution plan could not be retrieved."
                            }
                            type="error"
                        />

                        {planId && (

                            <button
                                type="button"
                                onClick={handleRetry}
                                className="rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white hover:bg-brand-600"
                            >
                                Retry
                            </button>

                        )}

                    </div>

                ) : (

                    <ContributionPlanForm
                        key={plan.id}
                        mode="edit"
                        initialData={plan}
                        loading={loading || submitting}
                        message={message}
                        messageType={messageType}
                        onDismissMessage={clearMessage}
                        onSubmit={handleSubmit}
                        onCancel={handleCancel}
                    />

                )}

            </div>
        </>
    );
};

export default UpdateContributionPlan;