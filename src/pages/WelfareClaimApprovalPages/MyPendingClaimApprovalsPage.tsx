import {
    useEffect,
    useState,
} from "react";

import PageMeta from "../../components/common/PageMeta";
import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import ComponentCard from "../../components/common/ComponentCard";

import WelfarePendingApprovalsTable from
    "../../components/tables/BasicTables/WelfarePendingApprovalsTable";

import WelfareClaimPagination from
    "../../components/customComponents/WelfareClaimPagination";

import {
    OrganizationFeedback,
    organizationSecondaryButtonClass,
} from "../../components/customComponents/OrganizationSharedComponents";

import {
    useWelfareClaimApproval,
} from "../../hooks/useWelfareClaimApproval";

export default function MyPendingClaimApprovalsPage() {
    const {
        pendingApprovals,
        pagination,
        loading,
        message,
        error,
        fetchPendingApprovals,
    } = useWelfareClaimApproval();

    const [page, setPage] =
        useState(1);

    const [limit, setLimit] =
        useState(20);

    useEffect(() => {
        void fetchPendingApprovals({
            page,
            limit,
        });
    }, [
        page,
        limit,
        fetchPendingApprovals,
    ]);

    return (
        <>
            <PageMeta
                title="My Pending Approvals"
                description="Review welfare claims assigned to you"
            />

            <PageBreadcrumb pageTitle="My Pending Approvals" />

            <div className="space-y-6">
                <OrganizationFeedback
                    message={message}
                    error={error}
                />

                <ComponentCard title="Assigned Welfare Approvals">
                    <div className="flex flex-wrap items-center justify-between gap-4">
                        <div>
                            <p className="text-sm text-gray-500">
                                Pending assignments
                            </p>

                            <p className="mt-1 text-3xl font-semibold text-gray-800 dark:text-white">
                                {pagination.total}
                            </p>

                            <p className="mt-2 text-sm text-gray-500">
                                Claims awaiting your approval
                                or rejection decision.
                            </p>
                        </div>

                        <button
                            type="button"
                            disabled={loading}
                            className={organizationSecondaryButtonClass}
                            onClick={() =>
                                void fetchPendingApprovals({
                                    page,
                                    limit,
                                })
                            }
                        >
                            Refresh
                        </button>
                    </div>
                </ComponentCard>

                <ComponentCard title="Pending Approvals">
                    <div className="space-y-4">
                        <WelfarePendingApprovalsTable
                            approvals={pendingApprovals}
                            loading={loading}
                        />

                        <WelfareClaimPagination
                            pagination={pagination}
                            loading={loading}
                            onPageChange={setPage}
                            onLimitChange={(value) => {
                                setLimit(value);
                                setPage(1);
                            }}
                        />
                    </div>
                </ComponentCard>
            </div>
        </>
    );
}