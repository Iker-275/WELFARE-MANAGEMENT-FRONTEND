import type {
    ElectionStatus,
    ElectionContestType,
    ElectionResultStatus,
} from "./ElectionType";

export interface ElectionResultTurnout {
    eligible: number;
    voted: number;
    ballots: number;
    notVoted: number;
    turnoutPercentage: number;
}

export interface ElectionResultCandidate {
    id: string;
    displayName: string;
}

export interface ElectionOptionResult {
    optionId: string;
    label: string;

    candidate: ElectionResultCandidate | null;

    voteCount: number | null;
    rank: number | null;

    status: ElectionResultStatus | null;

    votePercentage: number;
}

export interface ElectionContestResult {
    positionId: string;
    title: string;

    contestType: ElectionContestType;

    seatCount: number;
    maxSelections: number;

    totalSelections: number;
    participatingBallots: number;
    abstentions: number;

    electedCount: number;
    unfilledSeats: number;

    hasTie: boolean;
    calculated: boolean;

    results: ElectionOptionResult[];
}

export interface ElectionResults {
    electionId: string;
    electionNumber: string;
    title: string;

    status: ElectionStatus;

    resultsPublishedAt: string | null;

    turnout: ElectionResultTurnout;

    positions: ElectionContestResult[];
}

export interface ElectionCalculationResponse {
    electionId: string;
    calculatedAt: string;

    integrity: ElectionResultTurnout;

    contests: number;
    results: number;

    tiedOptions: number;
    electedOptions: number;
}