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

import ContributionRuleForm from "../../components/customforms/ContributionRuleForm";

import {
    useContributionRules,
} from "../../hooks/useContributionRules";

import type {
    ContributionRule,
    CreateContributionRuleDto,
} from "../../types/ContributionRuleType";

const EditContributionRulePage = () => {

    const { ruleId } =
        useParams<{ ruleId: string }>();

    const navigate = useNavigate();

    const {
        fetchRule,
        updateRule,
        message,
        messageType,
        clearMessage,
    } = useContributionRules();

    const [rule, setRule] =
        useState<ContributionRule | null>(null);

    const [pageLoading, setPageLoading] =
        useState(true);

    const [submitting, setSubmitting] =
        useState(false);

    const [revision, setRevision] =
        useState(0);

    // ==================================================
    // LOAD RULE
    // ==================================================

    useEffect(() => {

        let isMounted = true;

        const loadRule = async () => {

            clearMessage();

            setRule(null);

            if (!ruleId) {

                setPageLoading(false);

                return;
            }

            setPageLoading(true);

            try {

                const result =
                    await fetchRule(ruleId);

                if (isMounted) {

                    setRule(result);
                }

            } catch {

                if (isMounted) {

                    setRule(null);
                }

            } finally {

                if (isMounted) {

                    setPageLoading(false);
                }
            }
        };

        void loadRule();

        return () => {

            isMounted = false;
        };

    }, [
        ruleId,
        fetchRule,
        clearMessage,
        revision,
    ]);

    // ==================================================
    // SUBMIT
    // ==================================================

    const handleSubmit = async (
        payload: CreateContributionRuleDto,
    ): Promise<boolean> => {

        if (
            !ruleId ||
            !rule ||
            submitting
        ) {
            return false;
        }

        setSubmitting(true);

        clearMessage();

        try {

            const success =
                await updateRule(
                    ruleId,
                    { ...payload },
                );

            if (success) {

                navigate("/contribution-rules", {
                    replace: true,
                });
            }

            return success;

        } finally {

            setSubmitting(false);
        }
    };

    // ==================================================
    // RETRY
    // ==================================================

    const handleRetry = () => {

        if (!ruleId || pageLoading) {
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
                title="Edit Contribution Rule"
                description="Update an existing contribution rule."
            />

            <PageBreadcrumb
                pageTitle="Edit Contribution Rule"
                backTo="/contribution-rules"
                backLabel="Back to Contribution Rules"
                hideBack={submitting}
            />

            <div className="space-y-6">

                {pageLoading ? (

                    <div
                        role="status"
                        className="py-10 text-center text-sm text-gray-500 dark:text-gray-400"
                    >
                        Loading contribution rule...
                    </div>

                ) : !rule ? (

                    <div className="space-y-4 rounded-lg border border-gray-200 p-6 dark:border-gray-800">

                        <h3 className="text-lg font-semibold text-gray-800 dark:text-white/90">

                            Unable to Load Contribution Rule

                        </h3>

                        <AlertMessage
                            message={
                                message ||
                                "Contribution rule not found."
                            }
                            type="error"
                        />

                        {ruleId && (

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

                    <>

                        <AlertMessage
                            message={message}
                            type={messageType}
                            onDismiss={clearMessage}
                        />

                        <ContributionRuleForm
                            key={rule.id}
                            mode="edit"
                            initialData={rule}
                            onSubmit={handleSubmit}
                        />

                    </>

                )}

            </div>
        </>
    );
};

export default EditContributionRulePage;