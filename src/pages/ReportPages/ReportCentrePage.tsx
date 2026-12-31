import {
    useMemo,
    useState,
} from "react";

import {
    Link,
} from "react-router-dom";
import { ModuleIcon } from "../../icons/ModuleIcons";
import PageBreadcrumb
    from "../../components/common/PageBreadCrumb";

import {
    useReports,
} from "../../hooks/useReports";

import {
    REPORT_CATEGORY_LABELS,
} from "../../utils/reportUtils";

import {
    reportStyles as styles,
} from "../../components/reports/reportStyles";

import type {
    ReportCategory,
} from "../../types/ReportTypes";

const CATEGORIES: ReportCategory[] = [
    "FINANCIAL",
    "WELFARE",
    "MEMBERSHIP",
    "ADMINISTRATIVE",
];

export default function ReportCentrePage() {
    const {
        definitions,
        capabilities,
        loading,
        error,
        reload,
    } = useReports();

    const [search, setSearch] =
        useState("");

    const [category, setCategory] =
        useState<ReportCategory | "ALL">("ALL");

    const filtered = useMemo(() => {
        const term =
            search.trim().toLowerCase();

        return definitions.filter((report) => {
            const matchesCategory =
                category === "ALL" ||
                report.category === category;

            const matchesSearch =
                !term ||
                report.name.toLowerCase().includes(term) ||
                report.description
                    ?.toLowerCase()
                    .includes(term);

            return matchesCategory && matchesSearch;
        });
    }, [definitions, search, category]);

    return (
        <>
            <PageBreadcrumb
                pageTitle="Report Centre"
                hideBack
            />

            <div className="space-y-6">
                <section className={styles.panel}>
                    <div className="
                        flex flex-wrap items-start
                        justify-between gap-4
                    ">
                        <div>
                            <h1 className="
                                text-2xl font-semibold
                                text-gray-800 dark:text-white
                            ">
                                Organization reports
                            </h1>

                            <p className="
                                mt-2 max-w-2xl text-sm
                                text-gray-500
                            ">
                                Generate financial, welfare and
                                membership reports whenever
                                you need them.
                            </p>
                        </div>

                        {capabilities && (
                            <span className="
                                rounded-full bg-gray-100
                                px-3 py-1 text-xs
                                text-gray-600
                                dark:bg-gray-800
                                dark:text-gray-300
                            ">
                                {capabilities.globalScope
                                    ? "Organization-wide access"
                                    : "Assigned organization scope"}
                            </span>
                        )}
                    </div>

                    <div className="
                        mt-6 grid grid-cols-1
                        gap-4 sm:grid-cols-2
                    ">
                        <input
                            aria-label="Search reports"
                            placeholder="Search reports..."
                            className={styles.input}
                            value={search}
                            onChange={(event) =>
                                setSearch(event.target.value)
                            }
                        />

                        <select
                            aria-label="Report category"
                            className={styles.input}
                            value={category}
                            onChange={(event) =>
                                setCategory(
                                    event.target.value as
                                    ReportCategory | "ALL",
                                )
                            }
                        >
                            <option value="ALL">
                                All report categories
                            </option>

                            {CATEGORIES.map((item) => (
                                <option
                                    key={item}
                                    value={item}
                                >
                                    {REPORT_CATEGORY_LABELS[item]}
                                </option>
                            ))}
                        </select>
                    </div>
                </section>

                {loading && (
                    <div
                        role="status"
                        className={styles.panel}
                    >
                        <p className="text-sm text-gray-500">
                            Loading available reports...
                        </p>
                    </div>
                )}

                {error && (
                    <div className={styles.error}>
                        <p>{error}</p>

                        <button
                            type="button"
                            className="
                                mt-2 font-medium underline
                            "
                            onClick={reload}
                        >
                            Try again
                        </button>
                    </div>
                )}

                {!loading && !error &&
                    CATEGORIES.map((item) => {
                        const reports =
                            filtered.filter(
                                (report) =>
                                    report.category === item,
                            );

                        if (!reports.length) {
                            return null;
                        }

                        return (
                            <section key={item}>
                                <h2 className="
                                    mb-4 text-lg font-semibold
                                    text-gray-800 dark:text-white
                                ">
                                    {REPORT_CATEGORY_LABELS[item]}
                                </h2>

                                <div className="
                                    grid grid-cols-1 gap-4
                                    md:grid-cols-2
                                    xl:grid-cols-3
                                ">
                                    {reports.map((report) => (
                                        <Link
                                            key={report.code}
                                            to={`/reports/${report.code}`}
                                            className={`
                                                ${styles.panel}
                                                flex min-h-48 flex-col
                                                transition-colors
                                                hover:border-brand-500
                                            `}
                                        >
                                            <div className="
    mb-4 flex h-11 w-11
    items-center justify-center
    rounded-xl bg-brand-50
    text-brand-600
    dark:bg-brand-500/10
  ">
                                                <ModuleIcon
                                                    name="reportDetails"
                                                    size={23}
                                                />
                                            </div>

                                            <h3 className="
                                                font-semibold
                                                text-gray-800
                                                dark:text-white
                                            ">
                                                {report.name}
                                            </h3>

                                            <p className="
                                                mt-2 flex-1 text-sm
                                                text-gray-500
                                            ">
                                                {report.description}
                                            </p>

                                            <div className="
                                                mt-4 flex items-center
                                                justify-between text-sm
                                                font-medium
                                                text-brand-500
                                            ">
                                                Open report
                                                <span aria-hidden="true">
                                                    →
                                                </span>
                                            </div>
                                        </Link>
                                    ))}
                                </div>
                            </section>
                        );
                    })}

                {!loading &&
                    !error &&
                    filtered.length === 0 && (
                        <div className={styles.panel}>
                            <p className="
                                py-10 text-center
                                text-sm text-gray-500
                            ">
                                {definitions.length === 0
                                    ? "No reports are available under your current permissions."
                                    : "No reports match your search."}
                            </p>
                        </div>
                    )}
            </div>
        </>
    );
}