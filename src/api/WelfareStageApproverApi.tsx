import api from "./api";

import type {
    WelfareResponse,
    WelfarePaginatedData,
    WelfareStageApprover,
    WelfareStageApproverFilters,
    CreateWelfareStageApproverDto,
    UpdateWelfareStageApproverDto,
} from "../types/WelfareWorkflowType";

const STAGE_PATH = "/workflow-stages";
const APPROVER_PATH = "/workflow-approvers";

export const welfareStageApproverService = {
    async create(
        stageId: string,
        payload: CreateWelfareStageApproverDto,
    ): Promise<WelfareResponse<WelfareStageApprover>> {
        const response = await api.post(
            `${STAGE_PATH}/${stageId}/approvers`,
            payload,
        );

        return response.data;
    },

    async getAll(
        stageId: string,
        filters: WelfareStageApproverFilters = {},
    ): Promise<
        WelfareResponse<
            WelfarePaginatedData<WelfareStageApprover>
        >
    > {
        const response = await api.get(
            `${STAGE_PATH}/${stageId}/approvers`,
            {
                params: filters,
            },
        );

        return response.data;
    },

    async getById(
        approverId: string,
    ): Promise<WelfareResponse<WelfareStageApprover>> {
        const response = await api.get(
            `${APPROVER_PATH}/${approverId}`,
        );

        return response.data;
    },

    async update(
        approverId: string,
        payload: UpdateWelfareStageApproverDto,
    ): Promise<WelfareResponse<WelfareStageApprover>> {
        const response = await api.patch(
            `${APPROVER_PATH}/${approverId}`,
            payload,
        );

        return response.data;
    },

    async activate(
        approverId: string,
    ): Promise<WelfareResponse<WelfareStageApprover>> {
        const response = await api.patch(
            `${APPROVER_PATH}/${approverId}/activate`,
        );

        return response.data;
    },

    async deactivate(
        approverId: string,
    ): Promise<WelfareResponse<WelfareStageApprover>> {
        const response = await api.patch(
            `${APPROVER_PATH}/${approverId}/deactivate`,
        );

        return response.data;
    },

    async remove(
        approverId: string,
    ): Promise<WelfareResponse<unknown>> {
        const response = await api.delete(
            `${APPROVER_PATH}/${approverId}`,
        );

        return response.data;
    },
};

export default welfareStageApproverService;