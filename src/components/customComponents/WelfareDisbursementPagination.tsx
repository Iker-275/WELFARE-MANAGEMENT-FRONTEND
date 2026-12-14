import type {
    DisbursementPagination,
} from "../../types/WelfareClaimDisbursementType";

import {
    OrganizationPagination,
} from "./OrganizationSharedComponents";

interface Props {
    pagination: DisbursementPagination;
    loading: boolean;
    onPageChange: (page: number) => void;
    onLimitChange: (limit: number) => void;
}

export default function WelfareDisbursementPagination({
    pagination,
    loading,
    onPageChange,
    onLimitChange,
}: Props) {
    return (
        <OrganizationPagination
            pagination={{
                page: pagination.page,
                limit: pagination.limit,
                total: pagination.total,
                totalPages: pagination.totalPages,
                hasNextPage: pagination.hasNext,
                hasPreviousPage: pagination.hasPrevious,
            }}
            loading={loading}
            onPageChange={onPageChange}
            onLimitChange={onLimitChange}
        />
    );
}