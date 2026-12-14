import api from "./api";

import type {
    WelfareResponse,
    WelfarePaginatedData,
    WelfareWorkflow,
    WelfareWorkflowFilters,
    CreateWelfareWorkflowDto,
    UpdateWelfareWorkflowDto,
} from "../types/WelfareWorkflowType";

const BASE_PATH = "/workflows";

export const welfareWorkflowService = {
    async create(
        payload: CreateWelfareWorkflowDto,
    ): Promise<WelfareResponse<WelfareWorkflow>> {
        const response = await api.post(BASE_PATH, payload);

        return response.data;
    },

    async getAll(
        filters: WelfareWorkflowFilters = {},
    ): Promise<
        WelfareResponse<WelfarePaginatedData<WelfareWorkflow>>
    > {
        const response = await api.get(BASE_PATH, {
            params: filters,
        });

        return response.data;
    },

    async getById(
        workflowId: string,
    ): Promise<WelfareResponse<WelfareWorkflow>> {
        const response = await api.get(
            `${BASE_PATH}/${workflowId}`,
        );

        return response.data;
    },

    async getByCode(
        code: string,
    ): Promise<WelfareResponse<WelfareWorkflow>> {
        const response = await api.get(
            `${BASE_PATH}/code/${encodeURIComponent(code)}`,
        );

        return response.data;
    },

    async update(
        workflowId: string,
        payload: UpdateWelfareWorkflowDto,
    ): Promise<WelfareResponse<WelfareWorkflow>> {
        const response = await api.patch(
            `${BASE_PATH}/${workflowId}`,
            payload,
        );

        return response.data;
    },

    async activate(
        workflowId: string,
    ): Promise<WelfareResponse<WelfareWorkflow>> {
        const response = await api.patch(
            `${BASE_PATH}/${workflowId}/activate`,
        );

        return response.data;
    },

    async deactivate(
        workflowId: string,
    ): Promise<WelfareResponse<WelfareWorkflow>> {
        const response = await api.patch(
            `${BASE_PATH}/${workflowId}/deactivate`,
        );

        return response.data;
    },
};

export default welfareWorkflowService;