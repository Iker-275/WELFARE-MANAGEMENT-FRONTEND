import api from "./api";

import type {
    ElectionApiResponse,
} from "../types/ElectionType";

import type {
    ElectionPositionDetails,
    CreateElectionPositionDto,
    UpdateElectionPositionDto,
    ReplaceReferendumOptionsDto,
} from "../types/ElectionConfigurationType";

const baseUrl = (electionId: string) =>
    `/elections/${encodeURIComponent(electionId)}/positions`;

const positionUrl = (
    electionId: string,
    positionId: string,
) =>
    `${baseUrl(electionId)}/${encodeURIComponent(positionId)}`;

export const electionConfigurationService = {

    async getPositions(electionId: string) {
        const response = await api.get<
            ElectionApiResponse<ElectionPositionDetails[]>
        >(baseUrl(electionId));

        return response.data;
    },

    async createPosition(
        electionId: string,
        payload: CreateElectionPositionDto,
    ) {
        const response = await api.post<
            ElectionApiResponse<ElectionPositionDetails>
        >(
            baseUrl(electionId),
            payload,
        );

        return response.data;
    },

    async updatePosition(
        electionId: string,
        positionId: string,
        payload: UpdateElectionPositionDto,
    ) {
        const response = await api.patch<
            ElectionApiResponse<ElectionPositionDetails>
        >(
            positionUrl(electionId, positionId),
            payload,
        );

        return response.data;
    },

    async removePosition(
        electionId: string,
        positionId: string,
    ) {
        const response = await api.delete<
            ElectionApiResponse<unknown>
        >(
            positionUrl(electionId, positionId),
        );

        return response.data;
    },

    async reorderPositions(
        electionId: string,
        positionIds: string[],
    ) {
        const response = await api.post<
            ElectionApiResponse<unknown>
        >(
            `${baseUrl(electionId)}/reorder`,
            { positionIds },
        );

        return response.data;
    },

    async replaceReferendumOptions(
        electionId: string,
        positionId: string,
        payload: ReplaceReferendumOptionsDto,
    ) {
        const response = await api.put<
            ElectionApiResponse<unknown>
        >(
            `${positionUrl(electionId, positionId)}/options`,
            payload,
        );

        return response.data;
    },
};

export default electionConfigurationService;