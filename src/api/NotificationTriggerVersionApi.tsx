import api from "./api";

import type {
    NotificationResponse,
} from "../types/NotificationType";

import type {
    ConfigurationList,
    NotificationTriggerVersion,
    TriggerVersionFilters,
    CreateTriggerVersionDto,
    UpdateTriggerVersionDto,
} from "../types/NotificationTriggerType";

const BASE_URL =
    "/notification-config/triggers";

function versionPath(
    triggerId: string,
    versionId?: string,
) {
    const parent =
        `${BASE_URL}/${triggerId}/versions`;

    return versionId
        ? `${parent}/${versionId}`
        : parent;
}

export const notificationTriggerVersionService = {
    async getAll(
        triggerId: string,
        filters: TriggerVersionFilters = {},
    ) {
        const response = await api.get<
            NotificationResponse<
                ConfigurationList<NotificationTriggerVersion>
            >
        >(versionPath(triggerId), {
            params: filters,
        });

        return response.data;
    },

    async getById(
        triggerId: string,
        versionId: string,
    ) {
        const response = await api.get<
            NotificationResponse<NotificationTriggerVersion>
        >(versionPath(triggerId, versionId));

        return response.data;
    },

    async create(
        triggerId: string,
        payload: CreateTriggerVersionDto,
    ) {
        const response = await api.post<
            NotificationResponse<NotificationTriggerVersion>
        >(versionPath(triggerId), payload);

        return response.data;
    },

    async update(
        triggerId: string,
        versionId: string,
        payload: UpdateTriggerVersionDto,
    ) {
        const response = await api.patch<
            NotificationResponse<NotificationTriggerVersion>
        >(versionPath(triggerId, versionId), payload);

        return response.data;
    },

    async clone(
        triggerId: string,
        versionId: string,
        overrides: UpdateTriggerVersionDto = {},
    ) {
        const response = await api.post<
            NotificationResponse<NotificationTriggerVersion>
        >(
            `${versionPath(triggerId, versionId)}/clone`,
            overrides,
        );

        return response.data;
    },

    async publish(
        triggerId: string,
        versionId: string,
    ) {
        const response = await api.post<
            NotificationResponse<NotificationTriggerVersion>
        >(
            `${versionPath(triggerId, versionId)}/publish`,
            {},
        );

        return response.data;
    },

    async retire(
        triggerId: string,
        versionId: string,
    ) {
        const response = await api.post<
            NotificationResponse<NotificationTriggerVersion>
        >(
            `${versionPath(triggerId, versionId)}/retire`,
            {},
        );

        return response.data;
    },
};

export default notificationTriggerVersionService;