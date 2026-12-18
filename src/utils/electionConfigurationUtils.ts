import type {
    ElectionStatus,
} from "../types/ElectionType";

import type {
    CreateElectionPositionDto,
} from "../types/ElectionConfigurationType";

export function canConfigureElection(
    status: ElectionStatus,
): boolean {
    return status === "DRAFT";
}

export function validateElectionPosition(
    payload: CreateElectionPositionDto,
): string | null {
    if (!payload.title.trim()) {
        return "Position title is required.";
    }

    if (
        payload.contestType === "POSITION" &&
        !payload.organizationPositionId
    ) {
        return "Select an organizational position.";
    }

    if (
        !Number.isInteger(payload.seatCount) ||
        payload.seatCount < 1
    ) {
        return "Seat count must be a positive integer.";
    }

    if (
        !Number.isInteger(payload.maxSelections) ||
        payload.maxSelections < 1
    ) {
        return "Maximum selections must be a positive integer.";
    }

    return null;
}

export function normalizeReferendumOptions(
    labels: string[],
): string[] {
    return labels
        .map((label) => label.trim())
        .filter(Boolean);
}

export function validateReferendumOptions(
    labels: string[],
): string | null {
    const normalized =
        normalizeReferendumOptions(labels);

    if (
        normalized.length < 2 ||
        normalized.length > 20
    ) {
        return "Provide between 2 and 20 referendum options.";
    }

    if (
        normalized.some(
            (label) => label.length > 255,
        )
    ) {
        return "Option labels cannot exceed 255 characters.";
    }

    const unique = new Set(
        normalized.map(
            (label) => label.toLowerCase(),
        ),
    );

    if (unique.size !== normalized.length) {
        return "Referendum options must be unique.";
    }

    return null;
}