import {
    useEffect,
    useRef,
    useState,
} from "react";

import {
    useParams,
    useSearchParams,
} from "react-router-dom";

import PageBreadcrumb
    from "../../components/common/PageBreadCrumb";

import ReportFilterForm
    from "../../components/reports/ReportFilterForm";

import ReportSummary
    from "../../components/reports/ReportSummary";

import ReportPreviewTable
    from "../../components/reports/ReportPreviewTable";

import ReportExportButton
    from "../../components/reports/ReportExportButton";

import reportService, {
    getReportError,
} from "../../api/ReportApi";

import {
    useReports,
} from "../../hooks/useReports";

import {
    normalizeReportFilters,
    validateReportFilters,
} from "../../utils/reportUtils";

import {
    reportStyles as styles,
} from "../../components/reports/reportStyles";

import type {
    ReportDefinition,
    ReportFilters,
    ReportPreview,
} from "../../types/ReportTypes";

export default function ReportDetailsPage() {
    const { code = "" } = useParams();

    return (
        <ReportWorkspace
            key={code}
            code={code}
        />
    );
}

function ReportWorkspace({
    code,
}: {
    code: string;
}) {
    const [searchParams] =
        useSearchParams();

    const {
        definitions,
       
        loading: catalogueLoading,
        error: catalogueError,
        reload,
    } = useReports();

    const definition: ReportDefinition | undefined =
        definitions.find(
            (item) => item.code === code,
        );

    const [draftFilters, setDraftFilters] =
        useState<ReportFilters>(() =>
            Object.fromEntries(
                searchParams.entries(),
            ),
        );

    const [appliedFilters, setAppliedFilters] =
        useState<ReportFilters>({});

    const [report, setReport] =
        useState<ReportPreview | null>(null);

    const [loading, setLoading] =
        useState(false);

    const [error, setError] =
        useState<string | null>(null);

    const controllerRef =
        useRef<AbortController | null>(null);

    useEffect(() => {
        return () => {
            controllerRef.current?.abort();
        };
    }, []);

    async function generate(
        filters: ReportFilters,
        page = 1,
        limit = 25,
    ) {
        if (
            !definition ||
            loading ||
            !definition.capabilities.canGenerate
        ) {
            return;
        }

        const normalized =
            normalizeReportFilters(
                filters,
                definition,
            );

        const validationError =
            validateReportFilters(normalized);

        if (validationError) {
            setError(validationError);
            return;
        }

        controllerRef.current?.abort();

        const controller =
            new AbortController();

        controllerRef.current = controller;

        setLoading(true);
        setError(null);

        try {
            const result =
                await reportService.preview(
                    code,
                    {
                        filters: normalized,
                        page,
                        limit,
                        includeSummary: true,
                        includeDetails: true,
                    },
                    controller.signal,
                );

            if (!controller.signal.aborted) {
                setReport(result);
                setAppliedFilters(normalized);
            }
        } catch (error) {
            const message =
                await getReportError(error);

            if (!controller.signal.aborted) {
                setError(message);
            }
        } finally {
            if (!controller.signal.aborted) {
                setLoading(false);
            }

            if (controllerRef.current === controller) {
                controllerRef.current = null;
            }
        }
    }

    const filtersChanged =
        definition
            ? JSON.stringify(
                Object.entries(
                    normalizeReportFilters(
                        draftFilters,
                        definition,
                    ),
                ).sort(),
            ) !== JSON.stringify(
                Object.entries(
                    appliedFilters,
                ).sort(),
            )
            : false;

    return (
        <>
            <PageBreadcrumb
                pageTitle={
                    definition?.name ||
                    "Report workspace"
                }
                backTo="/reports"
                backLabel="Back to Report Centre"
            />

            {catalogueLoading && (
                <div className={styles.panel}>
                    Loading report definition...
                </div>
            )}

            {catalogueError && (
                <div className={styles.error}>
                    <p>{catalogueError}</p>

                    <button
                        type="button"
                        className="mt-2 underline"
                        onClick={reload}
                    >
                        Try again
                    </button>
                </div>
            )}

            {!catalogueLoading &&
                !catalogueError &&
                !definition && (
                    <div className={styles.panel}>
                        <p className="text-sm text-gray-500">
                            This report is unavailable or
                            you do not have permission
                            to access it.
                        </p>
                    </div>
                )}

            {definition && (
                <div className="space-y-6">
                    <section className={styles.panel}>
                        <div className="
                            flex flex-wrap items-start
                            justify-between gap-4
                        ">
                            <div>
                                <h1 className="
                                    text-2xl font-semibold
                                    text-gray-800
                                    dark:text-white
                                ">
                                    {definition.name}
                                </h1>

                                <p className="
                                    mt-2 text-sm text-gray-500
                                ">
                                    {definition.description}
                                </p>

                                {report && (
                                    <p className="
                                        mt-2 text-xs
                                        text-gray-500
                                    ">
                                        Generated: {
                                            new Date(
                                                report.generatedAt,
                                            ).toLocaleString(
                                                "en-KE",
                                                {
                                                    timeZone:
                                                        report.timeZone,
                                                },
                                            )
                                        }
                                    </p>
                                )}
                            </div>

                            {report && (
                                <ReportExportButton
                                    code={code}
                                    filters={appliedFilters}
                                    formats={definition.formats}
                                    authorized={
                                        definition.capabilities.canExport
                                    }
                                    disabled={
                                        loading ||
                                        filtersChanged
                                    }
                                />
                            )}
                        </div>
                    </section>

                    <ReportFilterForm
                        definition={definition}
                        filters={draftFilters}
                        onChange={setDraftFilters}
                        disabled={loading}
                        canGenerate={ definition.capabilities.canGenerate}
                        onGenerate={() =>
                            void generate(
                                draftFilters,
                                1,
                                report?.pagination.limit ?? 25,
                            )
                        }
                    />

                    {!definition.capabilities.canGenerate && (
                        <div className="
        rounded-lg border border-gray-200
        bg-gray-50 p-3 text-sm text-gray-600
        dark:border-gray-700
        dark:bg-gray-800
        dark:text-gray-300
    ">
                            You have permission to access this
                            report workspace, but you do not
                            have permission to generate reports.
                        </div>
                    )}

                    {error && (
                        <div
                            role="alert"
                            className={styles.error}
                        >
                            {error}
                        </div>
                    )}

                    {report && filtersChanged && (
                        <div className="
                            rounded-lg border border-gray-200
                            bg-gray-50 p-3 text-sm
                            text-gray-600
                            dark:border-gray-700
                            dark:bg-gray-800
                            dark:text-gray-300
                        ">
                            Filters have changed.
                            Generate the report again
                            to update the preview and
                            enable exports.
                        </div>
                    )}

                    {loading && (
                        <div
                            role="status"
                            className={styles.panel}
                        >
                            <div className="
                                flex items-center gap-3
                            ">
                                <div className="
                                    h-5 w-5 animate-spin
                                    rounded-full border-2
                                    border-gray-200
                                    border-t-brand-500
                                " />

                                <span className="
                                    text-sm text-gray-500
                                ">
                                    Generating report...
                                </span>
                            </div>
                        </div>
                    )}

                    {!report && !loading && !error && (
                        <div className={styles.panel}>
                            <div className="
                                py-12 text-center
                                text-gray-500
                            ">
                                Select your filters and
                                generate the report to
                                view the results.
                            </div>
                        </div>
                    )}

                    {report && (
                        <>
                            <ReportSummary
                                report={report}
                            />

                            <ReportPreviewTable
                                report={report}
                                loading={loading}
                                onPageChange={(page) =>
                                    void generate(
                                        appliedFilters,
                                        page,
                                        report.pagination.limit,
                                    )
                                }
                                onLimitChange={(limit) =>
                                    void generate(
                                        appliedFilters,
                                        1,
                                        limit,
                                    )
                                }
                            />
                        </>
                    )}
                </div>
            )}
        </>
    );
}