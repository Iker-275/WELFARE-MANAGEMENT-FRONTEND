import api from "./api";

import type {
    WelfareResponse,
    WelfarePaginatedData,
    WelfareWorkflowStage,
    WelfareWorkflowStageFilters,
    CreateWelfareWorkflowStageDto,
    UpdateWelfareWorkflowStageDto,
    MoveWelfareWorkflowStageDto,
    ReorderWelfareWorkflowStagesDto,
    DeleteWelfareWorkflowStageResult,
} from "../types/WelfareWorkflowType";

const VERSION_PATH = "/workflow-versions";
const STAGE_PATH = "/workflow-stages";

export const welfareWorkflowStageService = {
    async create(
        versionId: string,
        payload: CreateWelfareWorkflowStageDto,
    ): Promise<WelfareResponse<WelfareWorkflowStage>> {
        const response = await api.post(
            `${VERSION_PATH}/${versionId}/stages`,
            payload,
        );

        return response.data;
    },

    async getAll(
        versionId: string,
        filters: WelfareWorkflowStageFilters = {},
    ): Promise<
        WelfareResponse<
            WelfarePaginatedData<WelfareWorkflowStage>
        >
    > {
        const response = await api.get(
            `${VERSION_PATH}/${versionId}/stages`,
            {
                params: filters,
            },
        );

        return response.data;
    },

    async getById(
        stageId: string,
    ): Promise<WelfareResponse<WelfareWorkflowStage>> {
        const response = await api.get(
            `${STAGE_PATH}/${stageId}`,
        );

        return response.data;
    },

    async update(
        stageId: string,
        payload: UpdateWelfareWorkflowStageDto,
    ): Promise<WelfareResponse<WelfareWorkflowStage>> {
        const response = await api.patch(
            `${STAGE_PATH}/${stageId}`,
            payload,
        );

        return response.data;
    },

    async move(
        stageId: string,
        payload: MoveWelfareWorkflowStageDto,
    ): Promise<WelfareResponse<unknown>> {
        const response = await api.patch(
            `${STAGE_PATH}/${stageId}/move`,
            payload,
        );

        return response.data;
    },

    async reorder(
        versionId: string,
        payload: ReorderWelfareWorkflowStagesDto,
    ): Promise<WelfareResponse<unknown>> {
        const response = await api.put(
            `${VERSION_PATH}/${versionId}/stages/reorder`,
            payload,
        );

        return response.data;
    },

    async activate(
        stageId: string,
    ): Promise<WelfareResponse<WelfareWorkflowStage>> {
        const response = await api.patch(
            `${STAGE_PATH}/${stageId}/activate`,
        );

        return response.data;
    },

    async deactivate(
        stageId: string,
    ): Promise<WelfareResponse<WelfareWorkflowStage>> {
        const response = await api.patch(
            `${STAGE_PATH}/${stageId}/deactivate`,
        );

        return response.data;
    },

    async remove(
        stageId: string,
    ): Promise<
        WelfareResponse<DeleteWelfareWorkflowStageResult>
    > {
        const response = await api.delete(
            `${STAGE_PATH}/${stageId}`,
        );

        return response.data;
    },
};

export default welfareWorkflowStageService;