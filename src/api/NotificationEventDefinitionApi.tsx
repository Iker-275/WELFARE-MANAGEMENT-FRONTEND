import api from "./api";

import type {
    NotificationResponse,
} from "../types/NotificationType";

import type {
    ConfigurationList,
    NotificationEventDefinition,
    EventDefinitionFilters,
    CreateEventDefinitionDto,
    UpdateEventDefinitionDto,
} from "../types/NotificationTriggerType";

const BASE_URL =
    "/notification-config/event-definitions";

export const notificationEventDefinitionService = {
    async getAll(
        filters: EventDefinitionFilters = {},
    ) {
        const response = await api.get<
            NotificationResponse<
                ConfigurationList<NotificationEventDefinition>
            >
        >(BASE_URL, {
            params: filters,
        });

        return response.data;
    },

    async getById(id: string) {
        const response = await api.get<
            NotificationResponse<NotificationEventDefinition>
        >(`${BASE_URL}/${id}`);

        return response.data;
    },

    async create(
        payload: CreateEventDefinitionDto,
    ) {
        const response = await api.post<
            NotificationResponse<NotificationEventDefinition>
        >(BASE_URL, payload);

        return response.data;
    },

    async update(
        id: string,
        payload: UpdateEventDefinitionDto,
    ) {
        const response = await api.patch<
            NotificationResponse<NotificationEventDefinition>
        >(`${BASE_URL}/${id}`, payload);

        return response.data;
    },

    async activate(id: string) {
        const response = await api.post<
            NotificationResponse<NotificationEventDefinition>
        >(`${BASE_URL}/${id}/activate`, {});

        return response.data;
    },

    async deactivate(id: string) {
        const response = await api.post<
            NotificationResponse<NotificationEventDefinition>
        >(`${BASE_URL}/${id}/deactivate`, {});

        return response.data;
    },
};

export default notificationEventDefinitionService;