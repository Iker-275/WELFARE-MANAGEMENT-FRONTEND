import type {
    Election,
    ElectionPaginatedResponse,
} from "../../types/ElectionType";

interface Props {
    pagination:
        ElectionPaginatedResponse<Election>;

    onPageChange: (
        page: number,
    ) => void;

    onLimitChange: (
        limit: number,
    ) => void;

    disabled?: boolean;
}

export default function ElectionPagination({
    pagination,
    onPageChange,
    onLimitChange,
    disabled = false,
}: Props) {
    const {
        total,
        page,
        limit,
        totalPages,
        hasNext,
        hasPrevious,
    } = pagination;

    const first =
        total === 0
            ? 0
            : (page - 1) * limit + 1;

    const last = Math.min(
        page * limit,
        total,
    );

    const buttonClass =
        "rounded-lg border border-gray-300 px-3 py-2 " +
        "text-sm disabled:cursor-not-allowed " +
        "disabled:opacity-40 dark:border-gray-700 " +
        "dark:text-gray-300";

    return (
        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-gray-200 px-4 py-4 dark:border-gray-800">
            <p className="text-sm text-gray-500">
                Showing {first}–{last} of {total}
            </p>

            <div className="flex flex-wrap items-center gap-3">
                <select
                    aria-label="Rows per page"
                    disabled={disabled}
                    value={limit}
                    onChange={(event) =>
                        onLimitChange(
                            Number(event.target.value),
                        )
                    }
                    className="rounded-lg border border-gray-300 bg-transparent px-3 py-2 text-sm dark:border-gray-700 dark:text-gray-300"
                >
                    {[10, 20, 50, 100].map(
                        (value) => (
                            <option
                                key={value}
                                value={value}
                            >
                                {value} per page
                            </option>
                        ),
                    )}
                </select>

                <button
                    type="button"
                    className={buttonClass}
                    disabled={
                        disabled || !hasPrevious
                    }
                    onClick={() =>
                        onPageChange(page - 1)
                    }
                >
                    Previous
                </button>

                <span className="text-sm text-gray-500">
                    Page {page} of {
                        Math.max(1, totalPages)
                    }
                </span>

                <button
                    type="button"
                    className={buttonClass}
                    disabled={
                        disabled || !hasNext
                    }
                    onClick={() =>
                        onPageChange(page + 1)
                    }
                >
                    Next
                </button>
            </div>
        </div>
    );
}