import api from "./api";

import type {
    DashboardApiResponse,
    DashboardListResponse,
    DashboardConfiguration,
    DashboardFilterOptionsResponse,
    DashboardDataRequest,
    DashboardDataResponse,
    DashboardWidgetDataRequest,
    DashboardSingleWidgetResponse,
    SaveDashboardPreferencesDto,
} from "../types/DashboardRuntimeType";

const BASE_URL = "/dashboards/me";

const dashboardUrl = (dashboardId: string) =>
    `${BASE_URL}/${encodeURIComponent(dashboardId)}`;

export const dashboardRuntimeService = {

    async getDashboards(signal?: AbortSignal) {
        const response = await api.get<
            DashboardApiResponse<DashboardListResponse>
        >(BASE_URL, { signal });

        return response.data.data;
    },

    async getDefaultDashboard(signal?: AbortSignal) {
        const response = await api.get<
            DashboardApiResponse<unknown>
        >(`${BASE_URL}/default`, { signal });

        return response.data.data;
    },

    async getDashboard(
        dashboardId: string,
        signal?: AbortSignal,
    ) {
        const response = await api.get<
            DashboardApiResponse<DashboardConfiguration>
        >(
            dashboardUrl(dashboardId),
            { signal },
        );

        return response.data.data;
    },

    async getFilterOptions(
        dashboardId: string,
        signal?: AbortSignal,
    ) {
        const response = await api.get<
            DashboardApiResponse<DashboardFilterOptionsResponse>
        >(
            `${dashboardUrl(dashboardId)}/filters`,
            { signal },
        );

        return response.data.data;
    },

    async getDashboardData(
        dashboardId: string,
        payload: DashboardDataRequest,
        signal?: AbortSignal,
    ) {
        const response = await api.post<
            DashboardApiResponse<DashboardDataResponse>
        >(
            `${dashboardUrl(dashboardId)}/data`,
            payload,
            { signal },
        );

        return response.data.data;
    },

    async getWidgetData(
        dashboardId: string,
        widgetId: string,
        payload: DashboardWidgetDataRequest,
        signal?: AbortSignal,
    ) {
        const response = await api.post<
            DashboardApiResponse<DashboardSingleWidgetResponse>
        >(
            `${dashboardUrl(dashboardId)}/widgets/` +
            `${encodeURIComponent(widgetId)}/data`,
            payload,
            { signal },
        );

        return response.data.data;
    },

    async getPreferences(
        dashboardId: string,
        signal?: AbortSignal,
    ) {
        const response = await api.get<
            DashboardApiResponse<unknown>
        >(
            `${dashboardUrl(dashboardId)}/preferences`,
            { signal },
        );

        return response.data.data;
    },

    async savePreferences(
        dashboardId: string,
        payload: SaveDashboardPreferencesDto,
    ) {
        const response = await api.put<
            DashboardApiResponse<unknown>
        >(
            `${dashboardUrl(dashboardId)}/preferences`,
            payload,
        );

        return response.data.data;
    },

    async resetPreferences(dashboardId: string) {
        const response = await api.delete<
            DashboardApiResponse<unknown>
        >(
            `${dashboardUrl(dashboardId)}/preferences`,
        );

        return response.data.data;
    },
};

export default dashboardRuntimeService;