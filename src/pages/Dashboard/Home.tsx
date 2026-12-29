import PageMeta
    from "../../components/common/PageMeta";

import DashboardFilterBar
    from "../../components/dashboard/runtime/DashboardFilterBar";
import AlertMessage from "../../components/customComponents/AlertMessage";
import DashboardGrid
    from "../../components/dashboard/runtime/DashboardGrid";

import useDashboardRuntime
    from "../../hooks/useDashboardRuntime";
import DashboardPreferencesPanel
    from "../../components/dashboard/runtime/DashboardPreferencesPanel";
export default function Home() {
    const dashboard = useDashboardRuntime();

    const {
        configuration,
        loadingDashboards,
        loadingConfiguration,
        loadingData,
        error,
    } = dashboard;

    const loading =
        loadingDashboards ||
        loadingConfiguration;

    return (
        <>
            <PageMeta
                title={
                    configuration?.name ??
                    "Dashboard"
                }
                description="Association welfare dashboard"
            />

            <div className="space-y-6">

                {/* DASHBOARD HEADER */}

                <div className="
                    flex flex-col gap-4
                    xl:flex-row xl:items-center
                    xl:justify-between
                ">
                    <div>
                        <h1 className="
                            text-2xl font-semibold
                            text-gray-900 dark:text-white
                        ">
                            {configuration?.name ??
                                "Dashboard"}
                        </h1>

                        <p className="
                            mt-1 text-sm text-gray-500
                            dark:text-gray-400
                        ">
                            {configuration?.description ??
                                "View your association activity and insights."}
                        </p>

                        {dashboard.generatedAt &&
                            !loadingData && (
                                <p className="
                                    mt-2 text-xs
                                    text-gray-400
                                ">
                                    Last updated:{" "}
                                    {new Date(
                                        dashboard.generatedAt,
                                    ).toLocaleString("en-KE")}
                                </p>
                            )}
                    </div>

                    <div className="
                        flex flex-wrap items-center gap-3
                    ">
                        {dashboard.dashboards.length > 0 && (
                            <select
                                aria-label="Select dashboard"
                                value={dashboard.selectedId ?? ""}
                                onChange={(event) =>
                                    dashboard.setSelectedId(
                                        event.target.value,
                                    )
                                }
                                className="
                                    h-11 min-w-48
                                    max-w-full rounded-lg
                                    border border-gray-300
                                    bg-white px-3 text-sm
                                    text-gray-700
                                    dark:border-gray-700
                                    dark:bg-gray-900
                                    dark:text-gray-200
                                "
                            >
                                {dashboard.dashboards.map(
                                    (item) => (
                                        <option
                                            key={item.id}
                                            value={item.id}
                                        >
                                            {item.name}
                                            {item.isPreferred
                                                ? " (Default)"
                                                : ""}
                                        </option>
                                    ),
                                )}
                            </select>
                        )}

                        {configuration && (
                            <button
                                type="button"
                                onClick={
                                    dashboard.refreshData
                                }
                                disabled={
                                    loading || loadingData
                                }
                                className="
                                    h-11 rounded-lg
                                    border border-gray-300
                                    bg-white px-4
                                    text-sm font-medium
                                    text-gray-700
                                    dark:border-gray-700
                                    dark:bg-gray-900
                                    dark:text-gray-200
                                    disabled:opacity-50
                                "
                            >
                                {loadingData
                                    ? "Refreshing..."
                                    : "Refresh"}
                            </button>
                        )}
                    </div>
                </div>

                {/* REQUEST ERROR */}

                {error && (
    <div className="space-y-3">

        <AlertMessage
            message={error}
            type="error"
        />

        <div className="flex justify-end">

            <button
                type="button"
                onClick={
                    dashboard.selectedId
                        ? dashboard.refreshConfiguration
                        : dashboard.refreshDashboards
                }
                className="
                    inline-flex items-center gap-2
                    rounded-lg border border-gray-300
                    bg-white px-4 py-2
                    text-sm font-medium text-gray-700
                    transition-colors hover:bg-gray-50
                    dark:border-gray-700
                    dark:bg-gray-900
                    dark:text-gray-300
                    dark:hover:bg-gray-800
                "
            >
                <svg
                    className="h-4 w-4"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                >
                    <path d="M20 11a8 8 0 1 0-2.3 5.7L21 13" />

                    <path d="M21 20v-7h-7" />
                </svg>

                Retry

            </button>

        </div>

    </div>
)}

                {/* INITIAL LOADING */}

                {loading && !configuration && (
                    <div
                        aria-busy="true"
                        className="
                            grid grid-cols-1 gap-4
                            sm:grid-cols-2 xl:grid-cols-4
                        "
                    >
                        {Array.from(
                            { length: 8 },
                            (_, index) => (
                                <div
                                    key={index}
                                    className="
                                        animate-pulse
                                        rounded-2xl border
                                        border-gray-200
                                        bg-white p-5
                                        dark:border-gray-800
                                        dark:bg-white/[0.03]
                                    "
                                >
                                    <div className="
                                        mb-4 h-3 w-1/2
                                        rounded bg-gray-100
                                        dark:bg-gray-800
                                    " />

                                    <div className="
                                        h-8 w-2/3 rounded
                                        bg-gray-100
                                        dark:bg-gray-800
                                    " />
                                </div>
                            ),
                        )}
                    </div>
                )}

                {/* NO ASSIGNED DASHBOARDS */}

                {!loading &&
                    !error &&
                    !dashboard.dashboards.length && (
                        <div className="
                            rounded-2xl border
                            border-gray-200 bg-white
                            p-12 text-center
                            dark:border-gray-800
                            dark:bg-white/[0.03]
                        ">
                            <h2 className="
                                text-lg font-semibold
                                text-gray-800
                                dark:text-white
                            ">
                                No dashboards assigned
                            </h2>

                            <p className="
                                mt-2 text-sm
                                text-gray-500
                                dark:text-gray-400
                            ">
                                Your account does not currently
                                have an assigned dashboard.
                                Contact your administrator
                                if you require access.
                            </p>

                            <button
                                type="button"
                                onClick={
                                    dashboard.refreshDashboards
                                }
                                className="
                                    mt-4 rounded-lg
                                    bg-brand-500 px-4 py-2
                                    text-sm text-white
                                "
                            >
                                Check again
                            </button>
                        </div>
                    )}

                {/* FILTER OPTIONS ERROR */}

                {configuration &&
                    dashboard.filterOptionsError && (
                        <div className="
                            rounded-lg border
                            border-gray-200 p-3
                            text-sm text-gray-600
                            dark:border-gray-800
                            dark:text-gray-400
                        ">
                            {dashboard.filterOptionsError}

                            <button
                                type="button"
                                onClick={
                                    dashboard.refreshConfiguration
                                }
                                className="
                                    ml-2 font-medium
                                    text-brand-500
                                "
                            >
                                Retry
                            </button>
                        </div>
                    )}

                {/* DYNAMIC DASHBOARD */}



                {configuration && (
                    <>
                        <DashboardPreferencesPanel
                            key={configuration.id}
                            configuration={configuration}
                            appliedFilters={dashboard.appliedFilters}
                            isPreferred={
                                dashboard.dashboards.some(
                                    (item) =>
                                        item.id === configuration.id &&
                                        item.isPreferred,
                                )
                            }
                            disabled={loading || loadingData}
                            onSaved={() => {
                                dashboard.refreshDashboards();
                            }}
                            onReset={() => {
                                dashboard.refreshDashboards();
                                dashboard.refreshConfiguration();
                            }}
                        />
                        <DashboardFilterBar
                            definitions={
                                dashboard.filterDefinitions
                            }
                            values={
                                dashboard.draftFilters
                            }
                            onChange={
                                dashboard.setDraftFilters
                            }
                            onApply={
                                dashboard.applyFilters
                            }
                            onReset={
                                dashboard.resetFilters
                            }
                            loading={
                                loading ||
                                loadingData
                            }
                            error={
                                dashboard.filterError
                            }
                        />

                        <DashboardGrid
                            widgets={
                                configuration.widgets
                            }
                            results={
                                dashboard.results
                            }
                            loading={loadingData}
                            loadingWidgets={
                                dashboard.loadingWidgets
                            }
                            onRefreshWidget={(widgetId) => {
                                void dashboard.refreshWidget(
                                    widgetId,
                                );
                            }}
                        />
                    </>
                )}
            </div>
        </>
    );
}