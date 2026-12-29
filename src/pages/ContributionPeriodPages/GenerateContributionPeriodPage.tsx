import { useEffect } from "react";

import PageMeta from "../../components/common/PageMeta";
import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import AlertMessage from "../../components/customComponents/AlertMessage";

import GenerateContributionPeriodForm from "../../components/customforms/GenerateContributionPeriodForm";

import { useContributionPeriods } from "../../hooks/useContributionPeriods";

import type {
    GenerateContributionPeriodDto,
} from "../../types/ContributionPeriodType";

const GenerateContributionPeriodPage = () => {
    const {
        generatePeriod,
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
        payload: GenerateContributionPeriodDto,
    ): Promise<boolean> => {
        clearMessage();

        return generatePeriod(payload);
    };

    return (
        <>
            <PageMeta
                title="Generate Contribution Period"
                description="Generate a contribution period for a contribution plan."
            />

            <PageBreadcrumb
                pageTitle="Generate Contribution Period"
                backTo="/contribution-periods"
                backLabel="Back to Contribution Periods"
            />

            <div className="space-y-6">
                <AlertMessage
                    message={message}
                    type={messageType}
                    onDismiss={clearMessage}
                />

                <GenerateContributionPeriodForm
                    onSubmit={handleSubmit}
                    loading={loading}
                />
            </div>
        </>
    );
};

export default GenerateContributionPeriodPage;