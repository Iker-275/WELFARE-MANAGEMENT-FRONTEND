import api from "./api";

import type {
    Election,
    ElectionFilters,
    ElectionApiResponse,
    ElectionPaginatedResponse,
    ElectionStatusHistory,
    CreateElectionDto,
    UpdateElectionDto,
} from "../types/ElectionType";

const BASE_URL = "/elections";

const electionUrl = (electionId: string) =>
    `${BASE_URL}/${encodeURIComponent(electionId)}`;

export const electionService = {
    async getElections(
        filters: ElectionFilters = {},
    ) {
        const response = await api.get<
            ElectionApiResponse<
                ElectionPaginatedResponse<Election>
            >
        >(BASE_URL, {
            params: filters,
        });

        return response.data;
    },

    async getElection(electionId: string) {
        const response = await api.get<
            ElectionApiResponse<Election>
        >(electionUrl(electionId));

        return response.data;
    },

    async createElection(
        payload: CreateElectionDto,
    ) {
        const response = await api.post<
            ElectionApiResponse<Election>
        >(BASE_URL, payload);

        return response.data;
    },

    async updateElection(
        electionId: string,
        payload: UpdateElectionDto,
    ) {
        const response = await api.patch<
            ElectionApiResponse<Election>
        >(
            electionUrl(electionId),
            payload,
        );

        return response.data;
    },

    async publishElection(
        electionId: string,
    ) {
        const response = await api.post<
            ElectionApiResponse<Election>
        >(
            `${electionUrl(electionId)}/publish`,
        );

        return response.data;
    },

    async cancelElection(
        electionId: string,
        reason: string,
    ) {
        const response = await api.post<
            ElectionApiResponse<Election>
        >(
            `${electionUrl(electionId)}/cancel`,
            { reason },
        );

        return response.data;
    },

    async getElectionHistory(
        electionId: string,
    ) {
        const response = await api.get<
            ElectionApiResponse<
                ElectionStatusHistory[]
            >
        >(
            `${electionUrl(electionId)}/history`,
        );

        return response.data;
    },

    async openNominations(
        electionId: string,
    ) {
        const response = await api.post<
            ElectionApiResponse<Election>
        >(
            `${electionUrl(electionId)}/nominations/open`,
        );

        return response.data;
    },

    async closeNominations(
        electionId: string,
    ) {
        const response = await api.post<
            ElectionApiResponse<Election>
        >(
            `${electionUrl(electionId)}/nominations/close`,
        );

        return response.data;
    },

    async openVoting(
        electionId: string,
    ) {
        const response = await api.post<
            ElectionApiResponse<Election>
        >(
            `${electionUrl(electionId)}/voting/open`,
        );

        return response.data;
    },

    async closeVoting(
        electionId: string,
    ) {
        const response = await api.post<
            ElectionApiResponse<Election>
        >(
            `${electionUrl(electionId)}/voting/close`,
        );

        return response.data;
    },

    async publishResults(
        electionId: string,
    ) {
        const response = await api.post<
            ElectionApiResponse<Election>
        >(
            `${electionUrl(electionId)}/results/publish`,
        );

        return response.data;
    },

    async completeElection(
        electionId: string,
    ) {
        const response = await api.post<
            ElectionApiResponse<Election>
        >(
            `${electionUrl(electionId)}/complete`,
        );

        return response.data;
    },
};

export default electionService;