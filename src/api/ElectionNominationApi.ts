import api from "./api";

import type {
    Election,
    ElectionApiResponse,
} from "../types/ElectionType";

import type {
    ElectionCandidate,
    ElectionCandidateFilters,
    ElectionCandidatesResponse,
    NominateElectionCandidateDto,
    ReviewElectionCandidateDto,
    ElectionEligibilityDto,
    ElectionEligibilityRule,
    ElectionVoterFilters,
    ElectionVotersResponse,
    ElectionVoterRegisterSummary,
} from "../types/ElectionNominationType";

const electionUrl = (electionId: string) =>
    `/elections/${encodeURIComponent(electionId)}`;

export const electionNominationService = {

    async getCandidates(
        electionId: string,
        filters: ElectionCandidateFilters = {},
    ) {
        const { data } = await api.get<
            ElectionApiResponse<ElectionCandidatesResponse>
        >(
            `${electionUrl(electionId)}/candidates`,
            { params: filters },
        );

        return data;
    },

    async nominateCandidate(
        electionId: string,
        positionId: string,
        payload: NominateElectionCandidateDto,
    ) {
        const { data } = await api.post<
            ElectionApiResponse<ElectionCandidate>
        >(
            `${electionUrl(electionId)}/positions/` +
            `${encodeURIComponent(positionId)}/nominate`,
            payload,
        );

        return data;
    },

    async reviewCandidate(
        electionId: string,
        candidateId: string,
        payload: ReviewElectionCandidateDto,
    ) {
        const { data } = await api.post<
            ElectionApiResponse<ElectionCandidate>
        >(
            `${electionUrl(electionId)}/candidates/` +
            `${encodeURIComponent(candidateId)}/review`,
            payload,
        );

        return data;
    },

    async openNominations(electionId: string) {
        const { data } = await api.post<
            ElectionApiResponse<Election>
        >(
            `${electionUrl(electionId)}/nominations/open`,
        );

        return data;
    },

    async closeNominations(electionId: string) {
        const { data } = await api.post<
            ElectionApiResponse<Election>
        >(
            `${electionUrl(electionId)}/nominations/close`,
        );

        return data;
    },

    async getEligibilityRule(electionId: string) {
        const { data } = await api.get<
            ElectionApiResponse<
                Election & {
                    eligibilityRule:
                        ElectionEligibilityRule | null;
                }
            >
        >(electionUrl(electionId));

        return {
            success: data.success,
            message: data.message,
            data: data.data.eligibilityRule,
        };
    },

    async updateEligibility(
        electionId: string,
        payload: ElectionEligibilityDto,
    ) {
        const { data } = await api.put<
            ElectionApiResponse<ElectionEligibilityRule>
        >(
            `${electionUrl(electionId)}/eligibility`,
            payload,
        );

        return data;
    },

    async getVoters(
        electionId: string,
        filters: ElectionVoterFilters = {},
    ) {
        const { data } = await api.get<
            ElectionApiResponse<ElectionVotersResponse>
        >(
            `${electionUrl(electionId)}/voters`,
            { params: filters },
        );

        return data;
    },

    async getVoterRegisterSummary(
        electionId: string,
    ) {
        const { data } = await api.get<
            ElectionApiResponse<
                ElectionVoterRegisterSummary
            >
        >(
            `${electionUrl(electionId)}/voters/summary`,
        );

        return data;
    },

    async generateVoterRegister(
        electionId: string,
    ) {
        const { data } = await api.post<
            ElectionApiResponse<unknown>
        >(
            `${electionUrl(electionId)}/voters/generate`,
        );

        return data;
    },
};

export default electionNominationService;