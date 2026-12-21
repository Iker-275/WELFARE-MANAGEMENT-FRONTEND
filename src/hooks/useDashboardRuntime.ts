import {
    useCallback,
    useEffect,
    useRef,
    useState,
} from "react";

import dashboardRuntimeService
    from "../api/DashboardRuntimeApi";

import type {
    DashboardConfiguration,
    DashboardFilterDefinition,
    DashboardFilters,
    DashboardListItem,
    DashboardWidgetResult,
} from "../types/DashboardRuntimeType";

import {
    getDashboardError,
    normalizeWidgetResults,
    sanitizeDashboardFilters,
    validateRuntimeFilters,
} from "../utils/dashboardRuntimeUtils";

export function useDashboardRuntime() {
    const [dashboards, setDashboards] =
        useState<DashboardListItem[]>([]);

    const [selectedId, setSelectedId] =
        useState<string | null>(null);

    const [configuration, setConfiguration] =
        useState<DashboardConfiguration | null>(null);

    const [filterDefinitions, setFilterDefinitions] =
        useState<DashboardFilterDefinition[]>([]);

    const [draftFilters, setDraftFilters] =
        useState<DashboardFilters>({});

    const [appliedFilters, setAppliedFilters] =
        useState<DashboardFilters>({});

    const [results, setResults] =
        useState<Record<string, DashboardWidgetResult>>({});

    const [generatedAt, setGeneratedAt] =
        useState<string | null>(null);

    const [loadingDashboards, setLoadingDashboards] =
        useState(true);

    const [loadingConfiguration, setLoadingConfiguration] =
        useState(false);

    const [loadingData, setLoadingData] =
        useState(false);

    const [loadingWidgets, setLoadingWidgets] =
        useState<Record<string, boolean>>({});

    const [error, setError] =
        useState<string | null>(null);

    const [filterError, setFilterError] =
        useState<string | null>(null);

    const [filterOptionsError, setFilterOptionsError] =
        useState<string | null>(null);

    const [discoveryRevision, setDiscoveryRevision] =
        useState(0);

    const [configurationRevision, setConfigurationRevision] =
        useState(0);

    const [dataRevision, setDataRevision] =
        useState(0);

    const widgetRequests =
        useRef(new Map<string, AbortController>());

    const cancelWidgetRequests = useCallback(() => {
        for (
            const controller
            of widgetRequests.current.values()
        ) {
            controller.abort();
        }

        widgetRequests.current.clear();
    }, []);

    // ==================================================
    // DASHBOARD DISCOVERY
    // ==================================================

    useEffect(() => {
        const controller = new AbortController();

        setLoadingDashboards(true);
        setError(null);

        async function load() {
            try {
                const response =
                    await dashboardRuntimeService
                        .getDashboards(controller.signal);

                if (controller.signal.aborted) {
                    return;
                }

                setDashboards(response.items);

                setSelectedId((current) => {
                    if (
                        current &&
                        response.items.some(
                            (item) => item.id === current,
                        )
                    ) {
                        return current;
                    }

                    const defaultId =
                        response.defaultDashboardId;

                    if (
                        defaultId &&
                        response.items.some(
                            (item) => item.id === defaultId,
                        )
                    ) {
                        return defaultId;
                    }

                    return response.items[0]?.id ?? null;
                });

            } catch (error) {
                if (!controller.signal.aborted) {
                    setError(
                        getDashboardError(error),
                    );
                }
            } finally {
                if (!controller.signal.aborted) {
                    setLoadingDashboards(false);
                }
            }
        }

        void load();

        return () => controller.abort();

    }, [discoveryRevision]);

    // ==================================================
    // CONFIGURATION AND FILTER OPTIONS
    // ==================================================

    useEffect(() => {
        cancelWidgetRequests();

        setConfiguration(null);
        setResults({});
        setFilterDefinitions([]);
        setDraftFilters({});
        setAppliedFilters({});
        setGeneratedAt(null);
        setLoadingWidgets({});
        setFilterError(null);
        setFilterOptionsError(null);
        setLoadingData(false);

        if (!selectedId) {
            setLoadingConfiguration(false);
            return;
        }

        const controller = new AbortController();

        setLoadingConfiguration(true);
        setError(null);

        async function load(dashboardId: string) {
            try {
                const config =
                    await dashboardRuntimeService
                        .getDashboard(
                            dashboardId,
                            controller.signal,
                        );

                if (controller.signal.aborted) {
                    return;
                }

                const initialFilters =
                    sanitizeDashboardFilters(
                        {
                            ...config.filterConfig.defaults,
                            ...config.preferences?.filters,
                        },
                        config.filterConfig.enabledFilters,
                    );

                setDraftFilters(initialFilters);
                setAppliedFilters(initialFilters);
                setConfiguration(config);

                try {
                    const options =
                        await dashboardRuntimeService
                            .getFilterOptions(
                                dashboardId,
                                controller.signal,
                            );

                    if (controller.signal.aborted) {
                        return;
                    }

                    if (options.version !== config.version) {
                        setFilterOptionsError(
                            "Dashboard configuration changed. Refresh the dashboard.",
                        );
                        return;
                    }

                    setFilterDefinitions(options.filters);

                } catch (error) {
                    if (!controller.signal.aborted) {
                        setFilterOptionsError(
                            getDashboardError(
                                error,
                                "Unable to load filter options.",
                            ),
                        );
                    }
                }

            } catch (error) {
                if (!controller.signal.aborted) {
                    setError(
                        getDashboardError(error),
                    );
                }
            } finally {
                if (!controller.signal.aborted) {
                    setLoadingConfiguration(false);
                }
            }
        }

        void load(selectedId);

        return () => {
            controller.abort();
            cancelWidgetRequests();
        };

    }, [
        selectedId,
        configurationRevision,
        cancelWidgetRequests,
    ]);

    // ==================================================
    // BATCH WIDGET DATA
    // ==================================================

    useEffect(() => {
        if (
            !configuration ||
            configuration.id !== selectedId
        ) {
            return;
        }

        const controller = new AbortController();

        cancelWidgetRequests();

        setLoadingWidgets({});
        setLoadingData(true);
        setResults({});
        setError(null);

        async function load(
            config: DashboardConfiguration,
        ) {
            try {
                const response =
                    await dashboardRuntimeService
                        .getDashboardData(
                            config.id,
                            {
                                version: config.version,
                                filters: appliedFilters,
                            },
                            controller.signal,
                        );

                if (controller.signal.aborted) {
                    return;
                }

                if (
                    response.dashboardId !== config.id ||
                    response.version !== config.version
                ) {
                    throw new Error(
                        "Dashboard configuration has changed.",
                    );
                }

                setResults(
                    normalizeWidgetResults(
                        response.widgets,
                    ),
                );

                setGeneratedAt(response.generatedAt);

                setDraftFilters(
                    sanitizeDashboardFilters(
                        response.filters ?? appliedFilters,
                        config.filterConfig.enabledFilters,
                    ),
                );

            } catch (error) {
                if (!controller.signal.aborted) {
                    setError(
                        getDashboardError(
                            error,
                            "Unable to load dashboard data.",
                        ),
                    );
                }
            } finally {
                if (!controller.signal.aborted) {
                    setLoadingData(false);
                }
            }
        }

        void load(configuration);

        return () => controller.abort();

    }, [
        configuration,
        selectedId,
        appliedFilters,
        dataRevision,
        cancelWidgetRequests,
    ]);

    // ==================================================
    // FILTER OPERATIONS
    // ==================================================

    function applyFilters() {
        if (!configuration) {
            return;
        }

        const filters =
            sanitizeDashboardFilters(
                draftFilters,
                configuration.filterConfig.enabledFilters,
            );

        const validationError =
            validateRuntimeFilters(filters);

        setFilterError(validationError);

        if (validationError) {
            return;
        }

        setAppliedFilters(filters);
    }

    function resetFilters() {
        if (!configuration) {
            return;
        }

        const defaults =
            sanitizeDashboardFilters(
                {
                    ...configuration.filterConfig.defaults,
                    ...configuration.preferences?.filters,
                },
                configuration.filterConfig.enabledFilters,
            );

        setFilterError(null);
        setDraftFilters(defaults);
        setAppliedFilters(defaults);
    }

    // ==================================================
    // INDIVIDUAL WIDGET RETRY
    // ==================================================

    async function refreshWidget(widgetId: string) {
        if (
            !configuration ||
            configuration.id !== selectedId ||
            loadingData
        ) {
            return;
        }

        widgetRequests.current
            .get(widgetId)
            ?.abort();

        const controller = new AbortController();

        widgetRequests.current.set(
            widgetId,
            controller,
        );

        setLoadingWidgets((current) => ({
            ...current,
            [widgetId]: true,
        }));

        try {
            const response =
                await dashboardRuntimeService
                    .getWidgetData(
                        configuration.id,
                        widgetId,
                        {
                            version: configuration.version,
                            filters: appliedFilters,
                        },
                        controller.signal,
                    );

            if (controller.signal.aborted) {
                return;
            }

            setResults((current) => ({
                ...current,
                [widgetId]: response,
            }));

        } catch (error) {
            if (!controller.signal.aborted) {
                setResults((current) => ({
                    ...current,
                    [widgetId]: {
                        status: "ERROR",
                        error: {
                            code: "WIDGET_REQUEST_FAILED",
                            message: getDashboardError(error),
                        },
                    },
                }));
            }
        } finally {
            if (
                widgetRequests.current.get(widgetId) ===
                controller
            ) {
                widgetRequests.current.delete(widgetId);

                setLoadingWidgets((current) => ({
                    ...current,
                    [widgetId]: false,
                }));
            }
        }
    }

    useEffect(() => {
        return cancelWidgetRequests;
    }, [cancelWidgetRequests]);

    const activeConfiguration =
        configuration?.id === selectedId
            ? configuration
            : null;

    return {
        dashboards,
        selectedId,
        setSelectedId,

        configuration: activeConfiguration,

        filterDefinitions,
        draftFilters,
        setDraftFilters,
        appliedFilters,

        results,
        generatedAt,

        loadingDashboards,
        loadingConfiguration,
        loadingData,
        loadingWidgets,

        error,
        filterError,
        filterOptionsError,

        applyFilters,
        resetFilters,
        refreshWidget,

        refreshData: () =>
            setDataRevision((value) => value + 1),

        refreshConfiguration: () =>
            setConfigurationRevision((value) => value + 1),

        refreshDashboards: () =>
            setDiscoveryRevision((value) => value + 1),
    };
}

export default useDashboardRuntime;