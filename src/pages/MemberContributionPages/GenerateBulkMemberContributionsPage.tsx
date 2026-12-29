import { useEffect } from "react";

import PageMeta from "../../components/common/PageMeta";
import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import ComponentCard from "../../components/common/ComponentCard";
import AlertMessage from "../../components/customComponents/AlertMessage";

import BulkMemberContributionForm from "../../components/customforms/BulkMemberContributionForm";

import {
    useMemberContributions,
} from "../../hooks/useMemberContributions";

const GenerateBulkMemberContributionsPage = () => {
    const {
        loading,
        message,
        messageType,
        generateBulkContributions,
        clearMessage,
    } = useMemberContributions();

    useEffect(() => {
        clearMessage();

        return clearMessage;
    }, [clearMessage]);

    const handleGenerate = async (payload: {
        memberIds: string[];
        planId: string;
        periodId: string;
    }) => {
        clearMessage();

        await generateBulkContributions(payload);
    };

    return (
        <>
            <PageMeta
                title="Generate Bulk Member Contributions"
                description="Generate contributions for multiple members."
            />

            <PageBreadcrumb
                pageTitle="Generate Bulk Contributions"
                backTo="/member-contributions"
                backLabel="Back to Member Contributions"
            />

            <div className="space-y-6">
                <ComponentCard title="Generate Bulk Member Contributions">
                    <div className="space-y-5">
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                            Select a contribution plan and period,
                            then choose the members who should
                            receive the contribution.
                        </p>

                        <AlertMessage
                            message={message}
                            type={messageType}
                            onDismiss={clearMessage}
                        />

                        <BulkMemberContributionForm
                            loading={loading}
                            onSubmit={handleGenerate}
                        />
                    </div>
                </ComponentCard>
            </div>
        </>
    );
};

export default GenerateBulkMemberContributionsPage;