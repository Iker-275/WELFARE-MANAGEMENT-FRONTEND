import type {
    ClaimPagination,
} from "../../types/WelfareClaimApiType";

import {
    OrganizationPagination,
} from "./OrganizationSharedComponents";

interface Props {
    pagination: ClaimPagination;
    loading: boolean;
    onPageChange: (page: number) => void;
    onLimitChange: (limit: number) => void;
}

export default function WelfareClaimPagination({
    pagination,
    loading,
    onPageChange,
    onLimitChange,
}: Props) {
    return (
        <OrganizationPagination
            pagination={{
                ...pagination,
                hasNextPage:
                    pagination.page < pagination.totalPages,
                hasPreviousPage:
                    pagination.page > 1,
            }}
            loading={loading}
            onPageChange={onPageChange}
            onLimitChange={onLimitChange}
        />
    );
}