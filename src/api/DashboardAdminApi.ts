import api from "./api";

import type {
    DashboardApiResponse,
} from "../types/DashboardRuntimeType";

import type {
    AdminDashboard,
    AdminDashboardVersion,
    AdminDashboardWidget,
    AdminDashboardAssignment,
    DashboardDefinition,
    DashboardPage,
    DashboardListQuery,
    DashboardDefinitionQuery,
    CreateDashboardPayload,
    CreateDashboardDraftPayload,
    DashboardVersionPayload,
    DashboardWidgetPayload,
    DashboardAssignmentPayload,
} from "../types/DashboardAdminType";

const BASE = "/dashboards";

const encode = encodeURIComponent;

const dashboardUrl = (dashboardId: string) =>
    `${BASE}/${encode(dashboardId)}`;

const versionUrl = (
    dashboardId: string,
    versionId: string,
) =>
    `${dashboardUrl(dashboardId)}/versions/${encode(versionId)}`;

const widgetsUrl = (
    dashboardId: string,
    versionId: string,
) =>
    `${versionUrl(dashboardId, versionId)}/widgets`;

const assignmentsUrl = (dashboardId: string) =>
    `${dashboardUrl(dashboardId)}/assignments`;

export const dashboardAdminService = {

    // ==================================================
    // DASHBOARDS
    // ==================================================

    async list(
        params: DashboardListQuery = {},
        signal?: AbortSignal,
    ) {
        const response = await api.get<
            DashboardApiResponse<DashboardPage<AdminDashboard>>
        >(BASE, { params, signal });

        return response.data.data;
    },

    async getById(dashboardId: string) {
        const response = await api.get<
            DashboardApiResponse<AdminDashboard>
        >(dashboardUrl(dashboardId));

        return response.data.data;
    },

    async create(payload: CreateDashboardPayload) {
        const response = await api.post<
            DashboardApiResponse<unknown>
        >(BASE, payload);

        return response.data.data;
    },

    async update(
        dashboardId: string,
        payload: {
            name?: string;
            description?: string;
        },
    ) {
        const response = await api.patch<
            DashboardApiResponse<AdminDashboard>
        >(dashboardUrl(dashboardId), payload);

        return response.data.data;
    },

    async duplicate(
        dashboardId: string,
        payload: {
            code: string;
            name: string;
            description?: string;
            sourceVersionId?: string;
        },
    ) {
        const response = await api.post<
            DashboardApiResponse<unknown>
        >(
            `${dashboardUrl(dashboardId)}/duplicate`,
            payload,
        );

        return response.data.data;
    },

    async activate(dashboardId: string) {
        const response = await api.post<
            DashboardApiResponse<AdminDashboard>
        >(`${dashboardUrl(dashboardId)}/activate`);

        return response.data.data;
    },

    async deactivate(dashboardId: string) {
        const response = await api.post<
            DashboardApiResponse<AdminDashboard>
        >(`${dashboardUrl(dashboardId)}/deactivate`);

        return response.data.data;
    },

    async archive(dashboardId: string) {
        const response = await api.post<
            DashboardApiResponse<AdminDashboard>
        >(`${dashboardUrl(dashboardId)}/archive`);

        return response.data.data;
    },

    // ==================================================
    // DEFINITIONS
    // ==================================================

    async listDefinitions(
        params: DashboardDefinitionQuery = {},
    ) {
        const response = await api.get<
            DashboardApiResponse<
                DashboardPage<DashboardDefinition>
            >
        >(`${BASE}/definitions`, { params });

        return response.data.data;
    },

    async getDefinition(providerCode: string) {
        const response = await api.get<
            DashboardApiResponse<DashboardDefinition>
        >(`${BASE}/definitions/${encode(providerCode)}`);

        return response.data.data;
    },

    async getExecutableDefinitions() {
        const items: DashboardDefinition[] = [];

        let page = 1;

        while (true) {
            const result = await this.listDefinitions({
                page,
                limit: 100,
                executableOnly: true,
            });

            items.push(...result.items);

            if (!result.hasNext) {
                return items;
            }

            page++;
        }
    },

    // ==================================================
    // VERSIONS
    // ==================================================

    async listVersions(dashboardId: string) {
        const response = await api.get<
            DashboardApiResponse<AdminDashboardVersion[]>
        >(`${dashboardUrl(dashboardId)}/versions`);

        return response.data.data;
    },

    async getVersion(
        dashboardId: string,
        versionId: string,
    ) {
        const response = await api.get<
            DashboardApiResponse<AdminDashboardVersion>
        >(versionUrl(dashboardId, versionId));

        return response.data.data;
    },

    async createDraft(
        dashboardId: string,
        payload: CreateDashboardDraftPayload = {},
    ) {
        const response = await api.post<
            DashboardApiResponse<AdminDashboardVersion>
        >(
            `${dashboardUrl(dashboardId)}/versions`,
            payload,
        );

        return response.data.data;
    },

    async updateDraft(
        dashboardId: string,
        versionId: string,
        payload: DashboardVersionPayload,
    ) {
        const response = await api.patch<
            DashboardApiResponse<AdminDashboardVersion>
        >(
            versionUrl(dashboardId, versionId),
            payload,
        );

        return response.data.data;
    },

    async removeDraft(
        dashboardId: string,
        versionId: string,
    ) {
        const response = await api.delete<
            DashboardApiResponse<unknown>
        >(versionUrl(dashboardId, versionId));

        return response.data.data;
    },

    async publish(
        dashboardId: string,
        versionId: string,
    ) {
        const response = await api.post<
            DashboardApiResponse<AdminDashboardVersion>
        >(
            `${versionUrl(dashboardId, versionId)}/publish`,
        );

        return response.data.data;
    },

    // ==================================================
    // WIDGETS
    // ==================================================

    async listWidgets(
        dashboardId: string,
        versionId: string,
    ) {
        const response = await api.get<
            DashboardApiResponse<AdminDashboardWidget[]>
        >(widgetsUrl(dashboardId, versionId));

        return response.data.data;
    },

    async createWidget(
        dashboardId: string,
        versionId: string,
        payload: DashboardWidgetPayload,
    ) {
        const response = await api.post<
            DashboardApiResponse<AdminDashboardWidget>
        >(
            widgetsUrl(dashboardId, versionId),
            payload,
        );

        return response.data.data;
    },

    async updateWidget(
        dashboardId: string,
        versionId: string,
        widgetId: string,
        payload: Partial<DashboardWidgetPayload>,
    ) {
        const response = await api.patch<
            DashboardApiResponse<AdminDashboardWidget>
        >(
            `${widgetsUrl(dashboardId, versionId)}/${encode(widgetId)}`,
            payload,
        );

        return response.data.data;
    },

    async removeWidget(
        dashboardId: string,
        versionId: string,
        widgetId: string,
    ) {
        const response = await api.delete<
            DashboardApiResponse<unknown>
        >(
            `${widgetsUrl(dashboardId, versionId)}/${encode(widgetId)}`,
        );

        return response.data.data;
    },

    async replaceWidgets(
        dashboardId: string,
        versionId: string,
        widgets: DashboardWidgetPayload[],
        expectedUpdatedAt?: string,
    ) {
        const response = await api.put<
            DashboardApiResponse<AdminDashboardWidget[]>
        >(
            widgetsUrl(dashboardId, versionId),
            {
                widgets,
                ...(expectedUpdatedAt
                    ? { expectedUpdatedAt }
                    : {}),
            },
        );

        return response.data.data;
    },

    async reorderWidgets(
        dashboardId: string,
        versionId: string,
        payload: Record<string, unknown>,
    ) {
        const response = await api.post<
            DashboardApiResponse<AdminDashboardWidget[]>
        >(
            `${widgetsUrl(dashboardId, versionId)}/reorder`,
            payload,
        );

        return response.data.data;
    },

    // ==================================================
    // ASSIGNMENTS
    // ==================================================

    async listAssignments(
        dashboardId: string,
        params: {
            page?: number;
            limit?: number;
        } = {},
    ) {
        const response = await api.get<
            DashboardApiResponse<
                DashboardPage<AdminDashboardAssignment>
            >
        >(
            assignmentsUrl(dashboardId),
            { params },
        );

        return response.data.data;
    },

    async createAssignment(
        dashboardId: string,
        payload: DashboardAssignmentPayload,
    ) {
        const response = await api.post<
            DashboardApiResponse<AdminDashboardAssignment>
        >(
            assignmentsUrl(dashboardId),
            payload,
        );

        return response.data.data;
    },

    async updateAssignment(
        dashboardId: string,
        assignmentId: string,
        payload: Partial<DashboardAssignmentPayload>,
    ) {
        const response = await api.patch<
            DashboardApiResponse<AdminDashboardAssignment>
        >(
            `${assignmentsUrl(dashboardId)}/${encode(assignmentId)}`,
            payload,
        );

        return response.data.data;
    },

    async removeAssignment(
        dashboardId: string,
        assignmentId: string,
    ) {
        const response = await api.delete<
            DashboardApiResponse<unknown>
        >(
            `${assignmentsUrl(dashboardId)}/${encode(assignmentId)}`,
        );

        return response.data.data;
    },
};

export default dashboardAdminService;