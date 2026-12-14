import api from "./api";

import type {
    WelfareResponse,
    WelfarePaginatedData,
    WelfareWorkflowVersion,
    WelfareWorkflowVersionFilters,
    CreateWelfareWorkflowVersionDto,
    UpdateWelfareWorkflowVersionDto,
    WelfarePublicationPreview,
} from "../types/WelfareWorkflowType";

const WORKFLOW_PATH = "/workflows";
const VERSION_PATH = "/workflow-versions";

export const welfareWorkflowVersionService = {
    async createDraft(
        workflowId: string,
        payload: CreateWelfareWorkflowVersionDto = {},
    ): Promise<WelfareResponse<WelfareWorkflowVersion>> {
        const response = await api.post(
            `${WORKFLOW_PATH}/${workflowId}/versions`,
            payload,
        );

        return response.data;
    },

    async getAll(
        workflowId: string,
        filters: WelfareWorkflowVersionFilters = {},
    ): Promise<
        WelfareResponse<
            WelfarePaginatedData<WelfareWorkflowVersion>
        >
    > {
        const response = await api.get(
            `${WORKFLOW_PATH}/${workflowId}/versions`,
            {
                params: filters,
            },
        );

        return response.data;
    },

    async getById(
        versionId: string,
    ): Promise<WelfareResponse<WelfareWorkflowVersion>> {
        const response = await api.get(
            `${VERSION_PATH}/${versionId}`,
        );

        return response.data;
    },

    async getByNumber(
        workflowId: string,
        versionNumber: number,
    ): Promise<WelfareResponse<WelfareWorkflowVersion>> {
        const response = await api.get(
            `${WORKFLOW_PATH}/${workflowId}/versions/number/${versionNumber}`,
        );

        return response.data;
    },

    async updateDraft(
        versionId: string,
        payload: UpdateWelfareWorkflowVersionDto,
    ): Promise<WelfareResponse<WelfareWorkflowVersion>> {
        const response = await api.patch(
            `${VERSION_PATH}/${versionId}`,
            payload,
        );

        return response.data;
    },

    async previewPublication(
        versionId: string,
    ): Promise<WelfareResponse<WelfarePublicationPreview>> {
        const response = await api.get(
            `${VERSION_PATH}/${versionId}/publication-preview`,
        );

        return response.data;
    },

    async publish(
        versionId: string,
    ): Promise<WelfareResponse<WelfareWorkflowVersion>> {
        const response = await api.post(
            `${VERSION_PATH}/${versionId}/publish`,
        );

        return response.data;
    },

    async retire(
        versionId: string,
    ): Promise<WelfareResponse<WelfareWorkflowVersion>> {
        const response = await api.post(
            `${VERSION_PATH}/${versionId}/retire`,
        );

        return response.data;
    },
};

export default welfareWorkflowVersionService;