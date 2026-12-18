export type ElectionStatus =
    | "DRAFT"
    | "PUBLISHED"
    | "NOMINATIONS_OPEN"
    | "NOMINATIONS_CLOSED"
    | "VOTING_OPEN"
    | "VOTING_CLOSED"
    | "RESULTS_PUBLISHED"
    | "COMPLETED"
    | "CANCELLED";

export type ElectionType =
    | "GENERAL"
    | "BY_ELECTION"
    | "COMMITTEE"
    | "REFERENDUM"
    | "OTHER";

export type ElectionScopeType =
    | "GLOBAL"
    | "REGION"
    | "BRANCH"
    | "CHAPTER"
    | "GROUP";

export type ElectionNominationMode =
    | "SELF"
    | "ADMIN"
    | "BOTH";

export type ElectionContestType =
    | "POSITION"
    | "REFERENDUM";

export type ElectionCandidateStatus =
    | "PENDING"
    | "APPROVED"
    | "REJECTED"
    | "WITHDRAWN"
    | "DISQUALIFIED";

export type ElectionResultStatus =
    | "ELECTED"
    | "NOT_ELECTED"
    | "TIED";

export interface ElectionNamedEntity {
    id: string;
    name: string;
}

export interface ElectionPosition {
    id: string;
    electionId: string;

    title: string;
    description: string | null;

    contestType: ElectionContestType;

    organizationPositionId: string | null;

    organizationPosition?: ElectionNamedEntity | null;

    displayOrder: number;

    seatCount: number;
    maxSelections: number;

    allowAbstention: boolean;

    _count?: {
        candidates: number;
        options: number;
    };
}

export interface Election {
    id: string;
    electionNumber: string;

    title: string;
    description: string | null;

    type: ElectionType;
    status: ElectionStatus;

    scopeType: ElectionScopeType;

    regionId: string | null;
    branchId: string | null;
    chapterId: string | null;
    groupId: string | null;

    region?: ElectionNamedEntity | null;
    branch?: ElectionNamedEntity | null;
    chapter?: ElectionNamedEntity | null;
    group?: ElectionNamedEntity | null;

    timezone: string;

    nominationMode: ElectionNominationMode;

    nominationsOpenAt: string | null;
    nominationsCloseAt: string | null;

    votingOpenAt: string;
    votingCloseAt: string;

    autoOpenVoting: boolean;
    autoCloseVoting: boolean;

    publishedAt: string | null;
    voterRegisterAt: string | null;
    resultsPublishedAt: string | null;
    completedAt: string | null;
    cancelledAt: string | null;

    cancellationReason: string | null;

    createdAt: string;
    updatedAt: string;

    positions?: ElectionPosition[];

    _count?: {
        voters: number;
    };
}

export interface CreateElectionDto {
    title: string;
    description?: string | null;

    type: ElectionType;

    scopeType: ElectionScopeType;

    regionId?: string | null;
    branchId?: string | null;
    chapterId?: string | null;
    groupId?: string | null;

    timezone: string;

    nominationMode: ElectionNominationMode;

    nominationsOpenAt?: string | null;
    nominationsCloseAt?: string | null;

    votingOpenAt: string;
    votingCloseAt: string;

    autoOpenVoting?: boolean;
    autoCloseVoting?: boolean;
}

export type UpdateElectionDto =
    Partial<CreateElectionDto>;

export interface ElectionFilters {
    page?: number;
    limit?: number;

    search?: string;

    status?: ElectionStatus;
    type?: ElectionType;
    scopeType?: ElectionScopeType;
}

export interface ElectionPaginatedResponse<T> {
    items: T[];

    total: number;
    page: number;
    limit: number;
    totalPages: number;

    hasNext: boolean;
    hasPrevious: boolean;
}

export interface ElectionApiResponse<T> {
    success: boolean;
    message?: string;
    data: T;
}

export interface ElectionStatusHistory {
    id: string;
    electionId: string;

    previousStatus: ElectionStatus | null;
    newStatus: ElectionStatus;

    changedById: string | null;

    reason: string | null;
}