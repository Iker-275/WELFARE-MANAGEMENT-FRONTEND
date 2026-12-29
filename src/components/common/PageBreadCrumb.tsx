import { Link, useLocation } from "react-router";

import BackButton from "./BackButton";

import {
    resolveBackNavigation,
} from "../../config/backNavigation";

interface BreadcrumbProps {
    pageTitle: string;
    backTo?: string;
    backLabel?: string;
    hideBack?: boolean;
}

export default function PageBreadcrumb({
    pageTitle,
    backTo,
    backLabel,
    hideBack = false,
}: BreadcrumbProps) {

    const { pathname } = useLocation();

    const automaticBack =
        resolveBackNavigation(pathname);

    const backNavigation = hideBack
        ? null
        : backTo
            ? {
                to: backTo,
                label: backLabel || "Back",
            }
            : automaticBack;

    return (
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">

            <div className="flex flex-wrap items-center gap-3">

                {backNavigation && (
                    <BackButton
                        to={backNavigation.to}
                        label={backNavigation.label}
                    />
                )}

                <h2 className="text-xl font-semibold text-gray-800 dark:text-white/90">
                    {pageTitle}
                </h2>

            </div>

            <nav aria-label="Breadcrumb">

                <ol className="flex items-center gap-1.5">

                    <li>

                        <Link
                            className="inline-flex items-center gap-1.5 text-sm text-gray-500 dark:text-gray-400"
                            to="/"
                        >
                            Home

                            <svg
                                className="stroke-current"
                                width="17"
                                height="16"
                                viewBox="0 0 17 16"
                                fill="none"
                                aria-hidden="true"
                            >
                                <path
                                    d="M6.0765 12.667L10.2432 8.50033L6.0765 4.33366"
                                    strokeWidth="1.2"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                />
                            </svg>

                        </Link>

                    </li>

                    <li
                        aria-current="page"
                        className="text-sm text-gray-800 dark:text-white/90"
                    >
                        {pageTitle}
                    </li>

                </ol>

            </nav>

        </div>
    );
}