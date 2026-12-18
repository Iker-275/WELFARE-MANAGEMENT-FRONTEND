import api from "./api";

import type {
    ElectionApiResponse,
} from "../types/ElectionType";

import type {
    ElectionResults,
    ElectionCalculationResponse,
} from "../types/ElectionResultType";

const resultsUrl = (electionId: string) =>
    `/elections/${encodeURIComponent(electionId)}/results`;

export const electionResultService = {

    async getResults(
        electionId: string,
    ) {
        const response = await api.get<
            ElectionApiResponse<ElectionResults>
        >(
            resultsUrl(electionId),
        );

        return response.data;
    },

    async calculateResults(
        electionId: string,
    ) {
        const response = await api.post<
            ElectionApiResponse<ElectionCalculationResponse>
        >(
            `${resultsUrl(electionId)}/calculate`,
        );

        return response.data;
    },
};

export default electionResultService;