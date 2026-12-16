import api from "./api";

import type {
    NotificationResponse,
} from "../types/NotificationType";

import type {
    NotificationEvent,
    NotificationEventFilters,
    NotificationEventList,
    NotificationTriggerExecution,
    NotificationExecutionFilters,
    NotificationExecutionList,
    NotificationMonitoringMetadata,
} from "../types/NotificationMonitoringType";

const BASE_URL = "/notification";

const eventUrl = (id: string) =>
    `${BASE_URL}/events/${encodeURIComponent(id)}`;

const triggerUrl = (id: string) =>
    `${BASE_URL}/triggers/${encodeURIComponent(id)}`;

export const notificationMonitoringService = {
    async getEvents(
        filters: NotificationEventFilters = {},
    ) {
        const response = await api.get<
            NotificationResponse<NotificationEventList>
        >(`${BASE_URL}/events`, {
            params: filters,
        });

        return response.data;
    },

    async getEvent(eventId: string) {
        const response = await api.get<
            NotificationResponse<NotificationEvent>
        >(eventUrl(eventId));

        return response.data;
    },

    async getEventExecutions(
        eventId: string,
        filters: NotificationExecutionFilters = {},
    ) {
        const response = await api.get<
            NotificationResponse<NotificationExecutionList>
        >(`${eventUrl(eventId)}/executions`, {
            params: filters,
        });

        return response.data;
    },

    async getTriggerExecutions(
        triggerId: string,
        filters: NotificationExecutionFilters = {},
    ) {
        const response = await api.get<
            NotificationResponse<NotificationExecutionList>
        >(`${triggerUrl(triggerId)}/executions`, {
            params: filters,
        });

        return response.data;
    },

    async getTriggerExecution(
        triggerId: string,
        executionId: string,
    ) {
        const response = await api.get<
            NotificationResponse<NotificationTriggerExecution>
        >(
            `${triggerUrl(triggerId)}/executions/${encodeURIComponent(executionId)}`,
        );

        return response.data;
    },

    async getMetadata() {
        const response = await api.get<
            NotificationResponse<NotificationMonitoringMetadata>
        >(`${BASE_URL}/configuration/meta`);

        return response.data;
    },
};

export default notificationMonitoringService;