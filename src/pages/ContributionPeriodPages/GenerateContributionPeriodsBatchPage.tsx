import { useEffect } from "react";

import PageMeta from "../../components/common/PageMeta";
import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import AlertMessage from "../../components/customComponents/AlertMessage";

import GenerateContributionPeriodsBatchForm from "../../components/customforms/GenerateContributionPeriodsBatchForm";

import { useContributionPeriods } from "../../hooks/useContributionPeriods";

import type {
    GenerateContributionPeriodsBatchDto,
} from "../../types/ContributionPeriodType";

const GenerateContributionPeriodsBatchPage = () => {
    const {
        generateBatch,
        loading,
        message,
        messageType,
        clearMessage,
    } = useContributionPeriods();

    useEffect(() => {
        clearMessage();

        return clearMessage;
    }, [clearMessage]);

    const handleSubmit = async (
        payload: GenerateContributionPeriodsBatchDto,
    ): Promise<boolean> => {
        clearMessage();

        return generateBatch(payload);
    };

    return (
        <>
            <PageMeta
                title="Generate Multiple Contribution Periods"
                description="Generate multiple contribution periods for a contribution plan."
            />

            <PageBreadcrumb
                pageTitle="Generate Multiple Contribution Periods"
                backTo="/contribution-periods"
                backLabel="Back to Contribution Periods"
            />

            <div className="space-y-6">
                <AlertMessage
                    message={message}
                    type={messageType}
                    onDismiss={clearMessage}
                />

                <GenerateContributionPeriodsBatchForm
                    onSubmit={handleSubmit}
                    loading={loading}
                />
            </div>
        </>
    );
};

export default GenerateContributionPeriodsBatchPage;