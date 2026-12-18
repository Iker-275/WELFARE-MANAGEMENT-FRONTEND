interface Props {
    pagination: {
        page: number;
        limit: number;
        total: number;
        totalPages: number;
        hasNext: boolean;
        hasPrevious: boolean;
    } | null;

    loading?: boolean;

    onPageChange: (page: number) => void;
}

export default function ElectionConfigurationPagination({
    pagination,
    loading = false,
    onPageChange,
}: Props) {

    if (!pagination || pagination.total === 0) {
        return null;
    }

    const first =
        (pagination.page - 1) *
        pagination.limit + 1;

    const last = Math.min(
        pagination.page * pagination.limit,
        pagination.total,
    );

    return (
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-gray-200 px-4 py-4 dark:border-gray-800">

            <p className="text-sm text-gray-500">
                Showing {first}–{last} of {pagination.total}
            </p>

            <div className="flex items-center gap-3">

                <button
                    type="button"
                    disabled={
                        loading ||
                        !pagination.hasPrevious
                    }
                    onClick={() =>
                        onPageChange(pagination.page - 1)
                    }
                    className="rounded-lg border px-3 py-2 text-sm disabled:opacity-40 dark:border-gray-700 dark:text-gray-300"
                >
                    Previous
                </button>

                <span className="text-sm text-gray-500">
                    {pagination.page} / {pagination.totalPages}
                </span>

                <button
                    type="button"
                    disabled={
                        loading ||
                        !pagination.hasNext
                    }
                    onClick={() =>
                        onPageChange(pagination.page + 1)
                    }
                    className="rounded-lg border px-3 py-2 text-sm disabled:opacity-40 dark:border-gray-700 dark:text-gray-300"
                >
                    Next
                </button>

            </div>

        </div>
    );
}