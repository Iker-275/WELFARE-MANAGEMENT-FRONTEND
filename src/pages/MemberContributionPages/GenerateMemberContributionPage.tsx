import { useEffect } from "react";

import PageMeta from "../../components/common/PageMeta";
import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import ComponentCard from "../../components/common/ComponentCard";
import AlertMessage from "../../components/customComponents/AlertMessage";

import MemberContributionForm from "../../components/customforms/MemberContributionForm";

import {
    useMemberContributions,
} from "../../hooks/useMemberContributions";

const GenerateMemberContributionPage = () => {
    const {
        loading,
        message,
        messageType,
        generateContribution,
        clearMessage,
    } = useMemberContributions();

    useEffect(() => {
        clearMessage();

        return clearMessage;
    }, [clearMessage]);

    const handleGenerate = async (payload: {
        memberId: string;
        planId: string;
        periodId: string;
    }) => {
        clearMessage();

        await generateContribution(payload);
    };

    return (
        <>
            <PageMeta
                title="Generate Member Contribution"
                description="Generate an individual member contribution."
            />

            <PageBreadcrumb
                pageTitle="Generate Member Contribution"
                backTo="/member-contributions"
                backLabel="Back to Member Contributions"
            />

            <div className="space-y-6">
                <ComponentCard title="Generate Individual Contribution">
                    <div className="space-y-5">
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                            Select a member, contribution plan,
                            and contribution period to generate
                            an individual contribution record.
                        </p>

                        <AlertMessage
                            message={message}
                            type={messageType}
                            onDismiss={clearMessage}
                        />

                        <MemberContributionForm
                            loading={loading}
                            onSubmit={handleGenerate}
                        />
                    </div>
                </ComponentCard>
            </div>
        </>
    );
};

export default GenerateMemberContributionPage;