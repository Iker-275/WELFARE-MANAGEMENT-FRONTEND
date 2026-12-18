import type {
    ElectionPosition,
    ElectionContestType,
    ElectionNamedEntity,
} from "./ElectionType";

export interface ElectionBallotOption {
    id: string;
    positionId: string;
    candidateId: string | null;
    label: string;
    displayOrder: number;
}

export interface ElectionPositionDetails
    extends ElectionPosition {
    options?: ElectionBallotOption[];
}

export interface CreateElectionPositionDto {
    title: string;
    description?: string | null;

    contestType: ElectionContestType;

    organizationPositionId?: string | null;

    seatCount: number;
    maxSelections: number;

    allowAbstention: boolean;
}

export type UpdateElectionPositionDto =
    Partial<CreateElectionPositionDto>;

export interface ReplaceReferendumOptionsDto {
    labels: string[];
}

export interface ElectionOrganizationPosition
    extends ElectionNamedEntity {
    isActive: boolean;
}