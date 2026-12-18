import api from "./api";

import type {
    ElectionApiResponse,
} from "../types/ElectionType";

import type {
    ElectionResults,
} from "../types/ElectionResultType";

import type {
    MemberElectionDetails,
    MemberElectionFilters,
    MemberElectionsResponse,
    MemberElectionBallot,
    MemberSelfNominationDto,
    SubmitElectionVoteDto,
    SubmitElectionVoteResponse,
} from "../types/MemberElectionType";

const baseUrl = "/elections/me";

const electionUrl = (electionId: string) =>
    `${baseUrl}/${encodeURIComponent(electionId)}`;

export const memberElectionService = {

    async getElections(
        filters: MemberElectionFilters = {},
    ) {
        const response = await api.get<
            ElectionApiResponse<MemberElectionsResponse>
        >(
            baseUrl,
            {
                params: filters,
            },
        );

        return response.data;
    },

    async getElection(
        electionId: string,
    ) {
        const response = await api.get<
            ElectionApiResponse<MemberElectionDetails>
        >(
            electionUrl(electionId),
        );

        return response.data;
    },

    async getEligibility(
        electionId: string,
    ) {
        const response = await api.get<
            ElectionApiResponse<unknown>
        >(
            `${electionUrl(electionId)}/eligibility`,
        );

        return response.data;
    },

    async nominate(
        electionId: string,
        positionId: string,
        payload: MemberSelfNominationDto,
    ) {
        const response = await api.post<
            ElectionApiResponse<unknown>
        >(
            `${electionUrl(electionId)}/positions/` +
            `${encodeURIComponent(positionId)}/nominate`,
            payload,
        );

        return response.data;
    },

    async withdrawNomination(
        electionId: string,
        candidateId: string,
    ) {
        const response = await api.post<
            ElectionApiResponse<unknown>
        >(
            `${electionUrl(electionId)}/candidates/` +
            `${encodeURIComponent(candidateId)}/withdraw`,
        );

        return response.data;
    },

    async getBallot(
        electionId: string,
    ) {
        const response = await api.get<
            ElectionApiResponse<MemberElectionBallot>
        >(
            `${electionUrl(electionId)}/ballot`,
        );

        return response.data;
    },

    async submitVote(
        electionId: string,
        payload: SubmitElectionVoteDto,
    ) {
        const response = await api.post<
            ElectionApiResponse<SubmitElectionVoteResponse>
        >(
            `${electionUrl(electionId)}/vote`,
            payload,
        );

        return response.data;
    },

    async getResults(
        electionId: string,
    ) {
        const response = await api.get<
            ElectionApiResponse<ElectionResults>
        >(
            `${electionUrl(electionId)}/results`,
        );

        return response.data;
    },
};

export default memberElectionService;