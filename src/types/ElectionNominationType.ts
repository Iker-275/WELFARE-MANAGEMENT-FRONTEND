import type {
    ElectionCandidateStatus,
    ElectionPaginatedResponse,
} from "./ElectionType";

export interface ElectionCandidate {
    id: string;
    positionId: string;
    memberId: string;

    displayName: string;
    manifesto: string | null;

    status: ElectionCandidateStatus;

    nominatedById: string;
    reviewedById: string | null;

    reviewedAt: string | null;
    reviewReason: string | null;

    createdAt: string;
    updatedAt: string;

    position: {
        id: string;
        title: string;
        electionId: string;
    };

    member: {
        id: string;
        membershipNumber: string;
        status: string;

        user: {
            firstName: string;
            lastName: string;
        };
    };
}

export interface ElectionCandidateFilters {
    page?: number;
    limit?: number;
    positionId?: string;
    status?: ElectionCandidateStatus;
}

export interface NominateElectionCandidateDto {
    memberId: string;
    manifesto?: string | null;
}

export type ElectionCandidateReviewDecision =
    | "APPROVED"
    | "REJECTED"
    | "DISQUALIFIED";

export interface ReviewElectionCandidateDto {
    status: ElectionCandidateReviewDecision;
    reason?: string | null;
}

export interface ElectionEligibilityDto {
    minimumMembershipDays: number;

    requireVerifiedEmail: boolean;
    requireVerifiedPhone: boolean;

    requireContributionCompliance: boolean;
    requirePenaltyCompliance: boolean;

    candidateMinimumMembershipDays: number;

    candidateRequireContributionCompliance: boolean;
    candidateRequirePenaltyCompliance: boolean;
}

export interface ElectionEligibilityRule
    extends ElectionEligibilityDto {

    id: string;
    electionId: string;
    createdAt: string;
    updatedAt: string;
}

export interface ElectionVoter {
    id: string;
    electionId: string;
    memberId: string;

    membershipNumber: string;
    fullName: string;

    isEligible: boolean;
    exclusionReason: string | null;

    hasVoted: boolean;
    registeredAt: string;
}

export interface ElectionVoterFilters {
    page?: number;
    limit?: number;

    search?: string;
    isEligible?: boolean;
    hasVoted?: boolean;
}

export interface ElectionVoterRegisterSummary {
    electionId: string;
    registeredAt: string | null;

    total: number;
    eligible: number;
    ineligible: number;

    voted: number;
    notVoted: number;

    turnoutPercentage: number;

    exclusions: {
        reason: string | null;
        count: number;
    }[];
}

export type ElectionCandidatesResponse =
    ElectionPaginatedResponse<ElectionCandidate>;

export type ElectionVotersResponse =
    ElectionPaginatedResponse<ElectionVoter>;