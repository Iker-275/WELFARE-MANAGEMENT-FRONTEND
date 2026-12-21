import api from "./api";

import type {
    DashboardApiResponse,
    DashboardDataScope,
    DashboardFilterKey,
} from "../types/DashboardRuntimeType";

export interface DashboardWidgetFilterOption {
    value: string;
    label: string;
}

export interface DashboardWidgetFilterOptionsQuery {
    providerCode: string;

    dataScope: DashboardDataScope;

    filter: DashboardFilterKey;

    search?: string;

    page?: number;

    limit?: number;
}

export interface DashboardWidgetFilterOptionsPage {
    items: DashboardWidgetFilterOption[];

    page: number;

    limit: number;

    hasNext: boolean;

    hasPrevious: boolean;

    available: boolean;
}

export const dashboardWidgetFilterOptionsService = {
    async list(
        query: DashboardWidgetFilterOptionsQuery,

        signal?: AbortSignal,
    ): Promise<DashboardWidgetFilterOptionsPage> {
        const response =
            await api.get<
                DashboardApiResponse<
                    DashboardWidgetFilterOptionsPage
                >
            >(
                "/dashboards/widget-filter-options",

                {
                    params: query,

                    signal,
                },
            );

        return response.data.data;
    },
};

export default dashboardWidgetFilterOptionsService;