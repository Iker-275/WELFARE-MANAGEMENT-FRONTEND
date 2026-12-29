import {
    useEffect,
    useState,
} from "react";

import { useNavigate } from "react-router-dom";

import PageMeta from "../../components/common/PageMeta";

import PageBreadcrumb from "../../components/common/PageBreadCrumb";

import AlertMessage from "../../components/customComponents/AlertMessage";

import ContributionRuleForm from "../../components/customforms/ContributionRuleForm";

import {
    useContributionRules,
} from "../../hooks/useContributionRules";

const CreateContributionRulePage = () => {

    const navigate = useNavigate();

    const {
        createRule,
        message,
        messageType,
        clearMessage,
    } = useContributionRules();

    const [submitting, setSubmitting] =
        useState(false);

    // ==================================================
    // INITIALIZATION
    // ==================================================

    useEffect(() => {

        clearMessage();

    }, [clearMessage]);

    // ==================================================
    // SUBMIT
    // ==================================================

    const handleSubmit = async (
        payload: Parameters<typeof createRule>[0],
    ): Promise<boolean> => {

        if (submitting) {
            return false;
        }

        setSubmitting(true);

        clearMessage();

        try {

            const success =
                await createRule(payload);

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
    // RENDER
    // ==================================================

    return (
        <>
            <PageMeta
                title="Create Contribution Rule"
                description="Create a new contribution rule."
            />

            <PageBreadcrumb
                pageTitle="Create Contribution Rule"
                backTo="/contribution-rules"
                backLabel="Back to Contribution Rules"
                hideBack={submitting}
            />

            <div className="space-y-6">

                <AlertMessage
                    message={message}
                    type={messageType}
                    onDismiss={clearMessage}
                />

                <ContributionRuleForm
                    mode="create"
                    onSubmit={handleSubmit}
                />

            </div>
        </>
    );
};

export default CreateContributionRulePage;