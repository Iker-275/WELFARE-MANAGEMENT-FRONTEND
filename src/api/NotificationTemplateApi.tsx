import api from "./api";

import type {
    TemplateResponse,
    TemplatePaginatedData,
    TemplatePaginationFilters,

    NotificationTemplate,
    NotificationTemplateFilters,
    CreateNotificationTemplateDto,
    UpdateNotificationTemplateDto,

    NotificationTemplateVersion,
    CreateTemplateVersionDto,
    UpdateTemplateVersionDto,
    CloneTemplateVersionDto,

    TemplateChannel,
    NotificationTemplateChannel,
    ConfigureTemplateChannelDto,

    NotificationTemplateVariable,
    ConfigureTemplateVariableDto,

    NotificationTemplateHistory,

    PreviewTemplateDto,
    NotificationTemplatePreview,
} from "../types/NotificationTemplateType";

const BASE_URL = "/notification-config/templates";

const PREVIEW_BASE_URL = "/notification/templates";

function templatePath(templateId: string) {
    return `${BASE_URL}/${encodeURIComponent(templateId)}`;
}

function versionPath(
    templateId: string,
    versionId: string,
) {
    return `${templatePath(templateId)}/versions/${encodeURIComponent(versionId)}`;
}

export const notificationTemplateService = {
    // ==================================================
    // TEMPLATE MANAGEMENT
    // ==================================================

    async createTemplate(
        payload: CreateNotificationTemplateDto,
    ): Promise<TemplateResponse<NotificationTemplate>> {
        const response = await api.post(
            BASE_URL,
            payload,
        );

        return response.data;
    },

    async getTemplates(
        filters: NotificationTemplateFilters = {},
    ): Promise<
        TemplateResponse<
            TemplatePaginatedData<NotificationTemplate>
        >
    > {
        const response = await api.get(BASE_URL, {
            params: filters,
        });

        return response.data;
    },

    async getTemplate(
        templateId: string,
    ): Promise<TemplateResponse<NotificationTemplate>> {
        const response = await api.get(
            templatePath(templateId),
        );

        return response.data;
    },

    async updateTemplate(
        templateId: string,
        payload: UpdateNotificationTemplateDto,
    ): Promise<TemplateResponse<NotificationTemplate>> {
        const response = await api.patch(
            templatePath(templateId),
            payload,
        );

        return response.data;
    },

    async activateTemplate(
        templateId: string,
    ): Promise<TemplateResponse<NotificationTemplate>> {
        const response = await api.post(
            `${templatePath(templateId)}/activate`,
            {},
        );

        return response.data;
    },

    async deactivateTemplate(
        templateId: string,
    ): Promise<TemplateResponse<NotificationTemplate>> {
        const response = await api.post(
            `${templatePath(templateId)}/deactivate`,
            {},
        );

        return response.data;
    },

    async getTemplateHistory(
        templateId: string,
        filters: TemplatePaginationFilters = {},
    ): Promise<
        TemplateResponse<
            TemplatePaginatedData<NotificationTemplateHistory>
        >
    > {
        const response = await api.get(
            `${templatePath(templateId)}/history`,
            {
                params: filters,
            },
        );

        return response.data;
    },

    // ==================================================
    // VERSION MANAGEMENT
    // ==================================================

    async createVersion(
        templateId: string,
        payload: CreateTemplateVersionDto,
    ): Promise<
        TemplateResponse<NotificationTemplateVersion>
    > {
        const response = await api.post(
            `${templatePath(templateId)}/versions`,
            payload,
        );

        return response.data;
    },

    async getVersions(
        templateId: string,
    ): Promise<
        TemplateResponse<NotificationTemplateVersion[]>
    > {
        const response = await api.get(
            `${templatePath(templateId)}/versions`,
        );

        return response.data;
    },

    async getVersion(
        templateId: string,
        versionId: string,
    ): Promise<
        TemplateResponse<NotificationTemplateVersion>
    > {
        const response = await api.get(
            versionPath(templateId, versionId),
        );

        return response.data;
    },

    async updateVersion(
        templateId: string,
        versionId: string,
        payload: UpdateTemplateVersionDto,
    ): Promise<
        TemplateResponse<NotificationTemplateVersion>
    > {
        const response = await api.patch(
            versionPath(templateId, versionId),
            payload,
        );

        return response.data;
    },

    async cloneVersion(
        templateId: string,
        versionId: string,
        payload: CloneTemplateVersionDto = {},
    ): Promise<
        TemplateResponse<NotificationTemplateVersion>
    > {
        const response = await api.post(
            `${versionPath(templateId, versionId)}/clone`,
            payload,
        );

        return response.data;
    },

    async publishVersion(
        templateId: string,
        versionId: string,
    ): Promise<
        TemplateResponse<NotificationTemplateVersion>
    > {
        const response = await api.post(
            `${versionPath(templateId, versionId)}/publish`,
            {},
        );

        return response.data;
    },

    async retireVersion(
        templateId: string,
        versionId: string,
    ): Promise<
        TemplateResponse<NotificationTemplateVersion>
    > {
        const response = await api.post(
            `${versionPath(templateId, versionId)}/retire`,
            {},
        );

        return response.data;
    },

    // ==================================================
    // CHANNEL CONFIGURATION
    // ==================================================

    async configureChannel(
        templateId: string,
        versionId: string,
        channel: TemplateChannel,
        payload: ConfigureTemplateChannelDto,
    ): Promise<
        TemplateResponse<NotificationTemplateChannel>
    > {
        const response = await api.put(
            `${versionPath(templateId, versionId)}/channels/${channel}`,
            payload,
        );

        return response.data;
    },

    async removeChannel(
        templateId: string,
        versionId: string,
        channel: TemplateChannel,
    ): Promise<TemplateResponse<unknown>> {
        const response = await api.delete(
            `${versionPath(templateId, versionId)}/channels/${channel}`,
        );

        return response.data;
    },

    // ==================================================
    // VARIABLE CONFIGURATION
    // ==================================================

    async configureVariable(
        templateId: string,
        versionId: string,
        key: string,
        payload: ConfigureTemplateVariableDto,
    ): Promise<
        TemplateResponse<NotificationTemplateVariable>
    > {
        const response = await api.put(
            `${versionPath(templateId, versionId)}/variables/${encodeURIComponent(key)}`,
            payload,
        );

        return response.data;
    },

    async removeVariable(
        templateId: string,
        versionId: string,
        key: string,
    ): Promise<TemplateResponse<unknown>> {
        const response = await api.delete(
            `${versionPath(templateId, versionId)}/variables/${encodeURIComponent(key)}`,
        );

        return response.data;
    },

    // ==================================================
    // RENDERING PREVIEW
    // ==================================================

    async previewTemplate(
        templateId: string,
        versionId: string,
        payload: PreviewTemplateDto,
    ): Promise<
        TemplateResponse<NotificationTemplatePreview>
    > {
        const response = await api.post(
            `${PREVIEW_BASE_URL}/${encodeURIComponent(templateId)}/versions/${encodeURIComponent(versionId)}/preview`,
            payload,
        );

        return response.data;
    },
};

export default notificationTemplateService;