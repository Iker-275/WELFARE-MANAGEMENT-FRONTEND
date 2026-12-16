import api from "./api";

import type {
    NotificationResponse,
    NotificationPaginationFilters,
} from "../types/NotificationType";

import type {
    ConfigurationList,
    NotificationTrigger,
    NotificationTriggerFilters,
    NotificationTriggerHistory,
    CreateNotificationTriggerDto,
    UpdateNotificationTriggerDto,
} from "../types/NotificationTriggerType";

const BASE_URL =
    "/notification-config/triggers";

export const notificationTriggerService = {
    async getAll(
        filters: NotificationTriggerFilters = {},
    ) {
        const response = await api.get<
            NotificationResponse<
                ConfigurationList<NotificationTrigger>
            >
        >(BASE_URL, {
            params: filters,
        });

        return response.data;
    },

    async getById(id: string) {
        const response = await api.get<
            NotificationResponse<NotificationTrigger>
        >(`${BASE_URL}/${id}`);

        return response.data;
    },

    async create(
        payload: CreateNotificationTriggerDto,
    ) {
        const response = await api.post<
            NotificationResponse<NotificationTrigger>
        >(BASE_URL, payload);

        return response.data;
    },

    async update(
        id: string,
        payload: UpdateNotificationTriggerDto,
    ) {
        const response = await api.patch<
            NotificationResponse<NotificationTrigger>
        >(`${BASE_URL}/${id}`, payload);

        return response.data;
    },

    async activate(id: string) {
        const response = await api.post<
            NotificationResponse<NotificationTrigger>
        >(`${BASE_URL}/${id}/activate`, {});

        return response.data;
    },

    async deactivate(id: string) {
        const response = await api.post<
            NotificationResponse<NotificationTrigger>
        >(`${BASE_URL}/${id}/deactivate`, {});

        return response.data;
    },

    async getHistory(
        id: string,
        filters: NotificationPaginationFilters = {},
    ) {
        const response = await api.get<
            NotificationResponse<
                ConfigurationList<NotificationTriggerHistory>
            >
        >(`${BASE_URL}/${id}/history`, {
            params: filters,
        });

        return response.data;
    },
};

export default notificationTriggerService;