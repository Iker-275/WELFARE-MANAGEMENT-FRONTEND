import type {
    Election,
} from "../types/ElectionType";

// ======================================================
// FORMAT ELECTION DATE
// ======================================================

export function formatElectionDate(
    value?: string | null,
    timezone = "Africa/Nairobi",
): string {

    if (!value) {
        return "Not available";
    }

    const date = new Date(value);

    if (!Number.isFinite(date.getTime())) {
        return "Invalid date";
    }

    try {

        return new Intl.DateTimeFormat(
            "en-GB",
            {
                day: "2-digit",
                month: "short",
                year: "numeric",
                hour: "2-digit",
                minute: "2-digit",
                hour12: false,
                timeZone: timezone,
            },
        ).format(date);

    } catch {

        return date.toISOString();
    }
}

// ======================================================
// GET ELECTION SCOPE NAME
// ======================================================

export function getElectionScopeName(
    election: Election,
): string {

    switch (election.scopeType) {

        case "GLOBAL":
            return "All Members";

        case "REGION":
            return election.region?.name ?? "Region";

        case "BRANCH":
            return election.branch?.name ?? "Branch";

        case "CHAPTER":
            return election.chapter?.name ?? "Chapter";

        case "GROUP":
            return election.group?.name ?? "Group";

        default:
            return "Not available";
    }
}

// ======================================================
// CHECK WHETHER ELECTION IS EDITABLE
// ======================================================

export function isElectionEditable(
    election: Election,
): boolean {

    return election.status === "DRAFT";
}

// ======================================================
// CHECK TERMINAL ELECTION STATUS
// ======================================================

export function isElectionTerminal(
    election: Election,
): boolean {

    return (
        election.status === "COMPLETED" ||
        election.status === "CANCELLED"
    );
}

// ======================================================
// CHECK WHETHER ELECTION HAS A NOMINATION SCHEDULE
// ======================================================

export function hasElectionNominationSchedule(
    election: Election,
): boolean {

    return Boolean(
        election.nominationsOpenAt ||
        election.nominationsCloseAt,
    );
}

// ======================================================
// VALIDATE DATE WINDOW
// ======================================================

function isDateWindowActive(
    opensAt: string | null | undefined,
    closesAt: string | null | undefined,
    now: Date,
): boolean {

    if (!opensAt || !closesAt) {
        return false;
    }

    const openingTime = Date.parse(opensAt);

    const closingTime = Date.parse(closesAt);

    const currentTime = now.getTime();

    if (
        !Number.isFinite(openingTime) ||
        !Number.isFinite(closingTime) ||
        !Number.isFinite(currentTime) ||
        openingTime >= closingTime
    ) {
        return false;
    }

    return (
        currentTime >= openingTime &&
        currentTime < closingTime
    );
}

// ======================================================
// CHECK ACTIVE NOMINATION WINDOW
// ======================================================

export function isNominationWindowActive(
    election: Election,
    now = new Date(),
): boolean {

    if (election.status !== "NOMINATIONS_OPEN") {
        return false;
    }

    return isDateWindowActive(
        election.nominationsOpenAt,
        election.nominationsCloseAt,
        now,
    );
}

// ======================================================
// CHECK ACTIVE VOTING WINDOW
// ======================================================

export function isVotingWindowActive(
    election: Election,
    now = new Date(),
): boolean {

    if (election.status !== "VOTING_OPEN") {
        return false;
    }

    return isDateWindowActive(
        election.votingOpenAt,
        election.votingCloseAt,
        now,
    );
}

// ======================================================
// CHECK WHETHER RESULTS HAVE BEEN PUBLISHED
// ======================================================

export function isElectionResultsPublished(
    election: Election,
): boolean {

    return (
        election.status === "RESULTS_PUBLISHED" ||
        election.status === "COMPLETED"
    );
}

// ======================================================
// CHECK WHETHER NOMINATION DEADLINE HAS PASSED
// ======================================================

export function hasNominationDeadlinePassed(
    election: Election,
    now = new Date(),
): boolean {

    if (!election.nominationsCloseAt) {
        return false;
    }

    const deadline = Date.parse(
        election.nominationsCloseAt,
    );

    return (
        Number.isFinite(deadline) &&
        now.getTime() >= deadline
    );
}

// ======================================================
// CHECK WHETHER VOTING DEADLINE HAS PASSED
// ======================================================

export function hasVotingDeadlinePassed(
    election: Election,
    now = new Date(),
): boolean {

    const deadline = Date.parse(
        election.votingCloseAt,
    );

    return (
        Number.isFinite(deadline) &&
        now.getTime() >= deadline
    );
}