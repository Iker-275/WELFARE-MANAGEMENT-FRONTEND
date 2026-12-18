import type {
    Election,
    ElectionCandidateStatus,
} from "../types/ElectionType";

import type {
    ElectionCandidateReviewDecision,
    ElectionEligibilityDto,
} from "../types/ElectionNominationType";

export const ELECTION_CANDIDATE_STATUSES:
    ElectionCandidateStatus[] = [
        "PENDING",
        "APPROVED",
        "REJECTED",
        "WITHDRAWN",
        "DISQUALIFIED",
    ];

export function canNominateElectionCandidate(
    election: Election,
    now = Date.now(),
): boolean {

    if (election.nominationMode === "SELF") {
        return false;
    }

    if (
        election.status === "DRAFT" &&
        !election.nominationsOpenAt
    ) {
        return true;
    }

    if (
        election.status !== "NOMINATIONS_OPEN" ||
        !election.nominationsOpenAt ||
        !election.nominationsCloseAt
    ) {
        return false;
    }

    return (
        now >= Date.parse(
            election.nominationsOpenAt,
        ) &&
        now < Date.parse(
            election.nominationsCloseAt,
        )
    );
}

export function canReviewElectionCandidates(
    election: Election,
): boolean {

    return [
        "DRAFT",
        "NOMINATIONS_OPEN",
        "NOMINATIONS_CLOSED",
    ].includes(election.status);
}

export function getCandidateReviewDecisions(
    status: ElectionCandidateStatus,
): ElectionCandidateReviewDecision[] {

    switch (status) {

        case "PENDING":
            return [
                "APPROVED",
                "REJECTED",
            ];

        case "APPROVED":
            return [
                "DISQUALIFIED",
            ];

        default:
            return [];
    }
}

export function canUpdateElectionEligibility(
    election: Election,
    candidateCount: number,
): boolean {

    return (
        election.status === "DRAFT" &&
        candidateCount === 0
    );
}

export function canGenerateElectionVoterRegister(
    election: Election,
    now = Date.now(),
): boolean {

    const allowedStatus =
        election.status === "NOMINATIONS_CLOSED" ||
        (
            election.status === "PUBLISHED" &&
            !election.nominationsOpenAt
        );

    const votingOpenAt =
        Date.parse(election.votingOpenAt);

    return (
        allowedStatus &&
        Number.isFinite(votingOpenAt) &&
        now < votingOpenAt
    );
}

export function validateElectionEligibility(
    payload: ElectionEligibilityDto,
): string | null {

    const fields = [
        {
            label: "Minimum membership days",
            value: payload.minimumMembershipDays,
        },
        {
            label: "Candidate minimum membership days",
            value: payload.candidateMinimumMembershipDays,
        },
    ];

    for (const field of fields) {

        if (
            !Number.isInteger(field.value) ||
            field.value < 0 ||
            field.value > 36500
        ) {

            return (
                `${field.label} must be an integer ` +
                "between 0 and 36500."
            );
        }
    }

    return null;
}

export function formatElectionEnum(
    value: string | null | undefined,
): string {

    if (!value) return "—";

    return value
        .toLowerCase()
        .split("_")
        .map(
            (word) =>
                word.charAt(0).toUpperCase() +
                word.slice(1),
        )
        .join(" ");
}