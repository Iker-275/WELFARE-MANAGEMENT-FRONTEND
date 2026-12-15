
import api from "./api";

import type {
    Notification,
    NotificationResponse,
    NotificationFilters,
    NotificationList,
    InboxNotification,
    InboxNotificationFilters,
    InboxNotificationList,
    NotificationUnreadCount,
    MarkAllNotificationsReadResult,
    NotificationRecipientFilters,
    NotificationRecipientList,
    NotificationDeliveryFilters,
    NotificationDeliveryList,
    NotificationAudiencePreviewDto,
    NotificationAudiencePreview,
    NotificationStatistics,
    CreateNotificationDto,
    CancelNotificationDto,
} from "../types/NotificationType";

const BASE_URL = "/notification";

export const notificationService = {
    // ==================================================
    // PERSONAL INBOX
    // ==================================================

    async getMyNotifications(
        filters: InboxNotificationFilters = {},
    ): Promise<NotificationResponse<InboxNotificationList>> {
        const response = await api.get(`${BASE_URL}/me`, {
            params: filters,
        });

        return response.data;
    },

    async getMyNotification(
        notificationId: string,
    ): Promise<NotificationResponse<InboxNotification>> {
        const response = await api.get(
            `${BASE_URL}/me/${notificationId}`,
        );

        return response.data;
    },

    async getUnreadCount(): Promise<
        NotificationResponse<NotificationUnreadCount>
    > {
        const response = await api.get(
            `${BASE_URL}/me/unread-count`,
        );

        return response.data;
    },

    async markAsRead(
        notificationId: string,
    ): Promise<NotificationResponse<InboxNotification>> {
        const response = await api.patch(
            `${BASE_URL}/me/${notificationId}/read`,
        );

        return response.data;
    },

    async markAsUnread(
        notificationId: string,
    ): Promise<NotificationResponse<InboxNotification>> {
        const response = await api.patch(
            `${BASE_URL}/me/${notificationId}/unread`,
        );

        return response.data;
    },

    async markAllAsRead(): Promise<
        NotificationResponse<MarkAllNotificationsReadResult>
    > {
        const response = await api.patch(
            `${BASE_URL}/me/read-all`,
        );

        return response.data;
    },

    // ==================================================
    // ADMINISTRATIVE NOTIFICATIONS
    // ==================================================

    async create(
        payload: CreateNotificationDto,
    ): Promise<NotificationResponse<unknown>> {
        const response = await api.post(BASE_URL, payload);

        return response.data;
    },

    async createDraft(
        payload: CreateNotificationDto,
    ): Promise<NotificationResponse<unknown>> {
        const response = await api.post(
            `${BASE_URL}/draft`,
            payload,
        );

        return response.data;
    },

    async getAll(
        filters: NotificationFilters = {},
    ): Promise<NotificationResponse<NotificationList>> {
        const response = await api.get(BASE_URL, {
            params: filters,
        });

        return response.data;
    },

    async getById(
        notificationId: string,
    ): Promise<NotificationResponse<Notification>> {
        const response = await api.get(
            `${BASE_URL}/${notificationId}`,
        );

        return response.data;
    },

    // ==================================================
    // AUDIENCE PREVIEW
    // ==================================================

    async previewAudience(
        payload: NotificationAudiencePreviewDto,
    ): Promise<NotificationResponse<NotificationAudiencePreview>> {
        const response = await api.post(
            `${BASE_URL}/audience/preview`,
            payload,
        );

        return response.data;
    },

    // ==================================================
    // LIFECYCLE
    // ==================================================

    async queue(
        notificationId: string,
    ): Promise<NotificationResponse<unknown>> {
        const response = await api.post(
            `${BASE_URL}/${notificationId}/queue`,
            {},
        );

        return response.data;
    },

    async cancel(
        notificationId: string,
        payload: CancelNotificationDto,
    ): Promise<NotificationResponse<unknown>> {
        const response = await api.post(
            `${BASE_URL}/${notificationId}/cancel`,
            payload,
        );

        return response.data;
    },

    // ==================================================
    // RECIPIENTS
    // ==================================================

    async getRecipients(
        notificationId: string,
        filters: NotificationRecipientFilters = {},
    ): Promise<NotificationResponse<NotificationRecipientList>> {
        const response = await api.get(
            `${BASE_URL}/${notificationId}/recipients`,
            {
                params: filters,
            },
        );

        return response.data;
    },

    // ==================================================
    // DELIVERIES
    // ==================================================

    async getDeliveries(
        notificationId: string,
        filters: NotificationDeliveryFilters = {},
    ): Promise<NotificationResponse<NotificationDeliveryList>> {
        const response = await api.get(
            `${BASE_URL}/${notificationId}/deliveries`,
            {
                params: filters,
            },
        );

        return response.data;
    },

    // ==================================================
    // STATISTICS
    // ==================================================

    async getStatistics(): Promise<
        NotificationResponse<NotificationStatistics>
    > {
        const response = await api.get(
            `${BASE_URL}/statistics`,
        );

        return response.data;
    },
};

export default notificationService;
