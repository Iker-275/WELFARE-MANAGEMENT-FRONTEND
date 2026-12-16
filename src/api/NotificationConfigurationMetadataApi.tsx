import api from "./api";

import type {
    NotificationResponse,
} from "../types/NotificationType";

import type {
    NotificationConfigurationMetadata,
    TriggerRecipientStrategy,
    TriggerConditionMetadata,
} from "../types/NotificationTriggerType";

const BASE_URL =
    "/notification/configuration";

export const notificationConfigurationMetadataService = {
    async getMetadata() {
        const response = await api.get<
            NotificationResponse<NotificationConfigurationMetadata>
        >(`${BASE_URL}/meta`);

        return response.data;
    },

    async getRecipientStrategies() {
        const response = await api.get<
            NotificationResponse<TriggerRecipientStrategy[]>
        >(`${BASE_URL}/recipient-strategies`);

        return response.data;
    },

    async getConditionOperators() {
        const response = await api.get<
            NotificationResponse<TriggerConditionMetadata>
        >(`${BASE_URL}/condition-operators`);

        return response.data;
    },
};

export default notificationConfigurationMetadataService;