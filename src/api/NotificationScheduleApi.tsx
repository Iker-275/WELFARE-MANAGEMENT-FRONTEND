import api from "./api";

import type {
    NotificationResponse,
    NotificationSchedule,
    NotificationScheduleVersion,
    NotificationScheduleExecution,
    NotificationScheduleList,
    NotificationScheduleVersionList,
    NotificationScheduleExecutionList,
    NotificationScheduleHistoryList,
    NotificationSchedulePreview,
    NotificationScheduleStatistics,
    CreateNotificationScheduleDto,
    UpdateNotificationScheduleDto,
    NotificationScheduleFilters,
    NotificationScheduleVersionConfiguration,
    UpdateNotificationScheduleVersionDto,
    NotificationScheduleVersionFilters,
    NotificationScheduleExecutionFilters,
    NotificationScheduleHistoryFilters,
    NotificationSchedulePreviewFilters,
    CancelNotificationScheduleDto,
} from "../types/NotificationScheduleType";

const BASE_URL = "/notification/schedule";

const scheduleUrl = (id: string) =>
    `${BASE_URL}/${encodeURIComponent(id)}`;

const versionUrl = (
    scheduleId: string,
    versionId: string,
) =>
    `${scheduleUrl(scheduleId)}/versions/${encodeURIComponent(versionId)}`;

export const notificationScheduleService = {
    async create(payload: CreateNotificationScheduleDto) {
        const response = await api.post<
            NotificationResponse<unknown>
        >(BASE_URL, payload);

        return response.data;
    },

    async getAll(filters: NotificationScheduleFilters = {}) {
        const response = await api.get<
            NotificationResponse<NotificationScheduleList>
        >(BASE_URL, { params: filters });

        return response.data;
    },

    async getById(scheduleId: string) {
        const response = await api.get<
            NotificationResponse<NotificationSchedule>
        >(scheduleUrl(scheduleId));

        return response.data;
    },

    async update(
        scheduleId: string,
        payload: UpdateNotificationScheduleDto,
    ) {
        const response = await api.patch<
            NotificationResponse<unknown>
        >(scheduleUrl(scheduleId), payload);

        return response.data;
    },

    async createVersion(
        scheduleId: string,
        payload: NotificationScheduleVersionConfiguration,
    ) {
        const response = await api.post<
            NotificationResponse<unknown>
        >(`${scheduleUrl(scheduleId)}/versions`, payload);

        return response.data;
    },

    async getVersions(
        scheduleId: string,
        filters: NotificationScheduleVersionFilters = {},
    ) {
        const response = await api.get<
            NotificationResponse<NotificationScheduleVersionList>
        >(`${scheduleUrl(scheduleId)}/versions`, {
            params: filters,
        });

        return response.data;
    },

    async getVersion(
        scheduleId: string,
        versionId: string,
    ) {
        const response = await api.get<
            NotificationResponse<NotificationScheduleVersion>
        >(versionUrl(scheduleId, versionId));

        return response.data;
    },

    async updateVersion(
        scheduleId: string,
        versionId: string,
        payload: UpdateNotificationScheduleVersionDto,
    ) {
        const response = await api.patch<
            NotificationResponse<unknown>
        >(versionUrl(scheduleId, versionId), payload);

        return response.data;
    },

    async cloneVersion(
        scheduleId: string,
        versionId: string,
        payload: UpdateNotificationScheduleVersionDto = {},
    ) {
        const response = await api.post<
            NotificationResponse<unknown>
        >(`${versionUrl(scheduleId, versionId)}/clone`, payload);

        return response.data;
    },

    async publishVersion(
        scheduleId: string,
        versionId: string,
    ) {
        const response = await api.post<
            NotificationResponse<unknown>
        >(`${versionUrl(scheduleId, versionId)}/publish`, {});

        return response.data;
    },

    async activate(scheduleId: string) {
        const response = await api.post<
            NotificationResponse<unknown>
        >(`${scheduleUrl(scheduleId)}/activate`, {});

        return response.data;
    },

    async pause(scheduleId: string) {
        const response = await api.post<
            NotificationResponse<unknown>
        >(`${scheduleUrl(scheduleId)}/pause`, {});

        return response.data;
    },

    async resume(scheduleId: string) {
        const response = await api.post<
            NotificationResponse<unknown>
        >(`${scheduleUrl(scheduleId)}/resume`, {});

        return response.data;
    },

    async cancel(
        scheduleId: string,
        payload: CancelNotificationScheduleDto,
    ) {
        const response = await api.post<
            NotificationResponse<unknown>
        >(`${scheduleUrl(scheduleId)}/cancel`, payload);

        return response.data;
    },

    async archive(scheduleId: string) {
        const response = await api.post<
            NotificationResponse<unknown>
        >(`${scheduleUrl(scheduleId)}/archive`, {});

        return response.data;
    },

    async getExecutions(
        scheduleId: string,
        filters: NotificationScheduleExecutionFilters = {},
    ) {
        const response = await api.get<
            NotificationResponse<NotificationScheduleExecutionList>
        >(`${scheduleUrl(scheduleId)}/executions`, {
            params: filters,
        });

        return response.data;
    },

    async getExecution(
        scheduleId: string,
        executionId: string,
    ) {
        const response = await api.get<
            NotificationResponse<NotificationScheduleExecution>
        >(
            `${scheduleUrl(scheduleId)}/executions/${encodeURIComponent(executionId)}`,
        );

        return response.data;
    },

    async getHistory(
        scheduleId: string,
        filters: NotificationScheduleHistoryFilters = {},
    ) {
        const response = await api.get<
            NotificationResponse<NotificationScheduleHistoryList>
        >(`${scheduleUrl(scheduleId)}/history`, {
            params: filters,
        });

        return response.data;
    },

    async preview(
        scheduleId: string,
        filters: NotificationSchedulePreviewFilters = {},
    ) {
        const response = await api.get<
            NotificationResponse<NotificationSchedulePreview>
        >(`${scheduleUrl(scheduleId)}/preview`, {
            params: filters,
        });

        return response.data;
    },

    async getStatistics(scheduleId: string) {
        const response = await api.get<
            NotificationResponse<NotificationScheduleStatistics>
        >(`${scheduleUrl(scheduleId)}/statistics`);

        return response.data;
    },
};

export default notificationScheduleService;