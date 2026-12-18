import type {
    Election,
    ElectionCandidateStatus,
    ElectionContestType,
    ElectionNamedEntity,
    ElectionPaginatedResponse,
    ElectionStatus,
    ElectionType,
} from "./ElectionType";

export interface MemberElectionParticipation {
    registered: boolean;
    isEligible: boolean;
    exclusionReason: string | null;
    hasVoted: boolean;
    registeredAt: string | null;
}

export interface MemberElectionActions {
    canNominate: boolean;
    canViewBallot: boolean;
    canVote: boolean;
    canViewResults: boolean;
}

export interface MemberElectionCandidate {
    id: string;
    displayName: string;
    manifesto: string | null;
    status: ElectionCandidateStatus;
}

export interface MemberElectionOption {
    id: string;
    label: string;
    displayOrder: number;
}

export interface MemberElectionPosition {
    id: string;
    title: string;
    description: string | null;

    contestType: ElectionContestType;

    displayOrder: number;
    seatCount: number;
    maxSelections: number;
    allowAbstention: boolean;

    organizationPosition: ElectionNamedEntity | null;

    candidates: MemberElectionCandidate[];
    options: MemberElectionOption[];
}

export interface MemberElectionNomination {
    id: string;
    positionId: string;
    displayName: string;
    manifesto: string | null;
    status: ElectionCandidateStatus;

    reviewReason: string | null;
    reviewedAt: string | null;
    createdAt: string;

    position: {
        id: string;
        title: string;
    };
}

export type MemberElection = Omit<
    Election,
    | "regionId"
    | "branchId"
    | "chapterId"
    | "groupId"
    | "autoOpenVoting"
    | "autoCloseVoting"
    | "createdAt"
    | "updatedAt"
    | "positions"
    | "_count"
> & {
    participation: MemberElectionParticipation;
    actions: MemberElectionActions;

    _count: {
        positions: number;
    };
};

export interface MemberElectionDetails
    extends MemberElection {

    positions: MemberElectionPosition[];

    myNominations: MemberElectionNomination[];
}

export interface MemberElectionFilters {
    page?: number;
    limit?: number;
    search?: string;
    status?: ElectionStatus;
    type?: ElectionType;
}

export type MemberElectionsResponse =
    ElectionPaginatedResponse<MemberElection>;

export interface MemberElectionBallotOption {
    id: string;
    label: string;
    displayOrder: number;

    candidate?: {
        id: string;
        displayName: string;
        manifesto?: string | null;
    } | null;
}

export interface MemberElectionBallotPosition {
    id: string;
    title: string;
    description: string | null;

    contestType: ElectionContestType;

    seatCount: number;
    maxSelections: number;
    allowAbstention: boolean;

    options: MemberElectionBallotOption[];
}

export interface MemberElectionBallot {
    electionId: string;
    electionNumber: string;
    title: string;
    description: string | null;

    votingOpenAt: string;
    votingCloseAt: string;
    timezone: string;

    positions: MemberElectionBallotPosition[];
}

export interface MemberElectionBallotSelection {
    positionId: string;
    optionIds: string[];
}

export interface SubmitElectionVoteDto {
    selections: MemberElectionBallotSelection[];
}

export interface SubmitElectionVoteResponse {
    electionId: string;
    hasVoted: boolean;
    accepted: boolean;
    message: string;
}

export interface MemberSelfNominationDto {
    manifesto?: string | null;
}