import type {
    MemberElectionDetails,
    MemberElectionNomination,
    MemberElectionBallot,
    SubmitElectionVoteDto,
} from "../types/MemberElectionType";

export type MemberBallotSelections =
    Record<string, string[]>;

export function canWithdrawMemberNomination(
    election: MemberElectionDetails,
    nomination: MemberElectionNomination,
    now = Date.now(),
): boolean {

    const allowedStatus = [
        "DRAFT",
        "PUBLISHED",
        "NOMINATIONS_OPEN",
        "NOMINATIONS_CLOSED",
    ].includes(election.status);

    const allowedCandidateStatus = [
        "PENDING",
        "APPROVED",
    ].includes(nomination.status);

    const votingOpenAt =
        Date.parse(election.votingOpenAt);

    return (
        allowedStatus &&
        allowedCandidateStatus &&
        Number.isFinite(votingOpenAt) &&
        now < votingOpenAt
    );
}

export function getMemberElectionScopeName(
    election: MemberElectionDetails,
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

export function isMemberBallotWindowActive(
    ballot: MemberElectionBallot,
    now = Date.now(),
): boolean {

    const opensAt =
        Date.parse(ballot.votingOpenAt);

    const closesAt =
        Date.parse(ballot.votingCloseAt);

    return (
        Number.isFinite(opensAt) &&
        Number.isFinite(closesAt) &&
        now >= opensAt &&
        now < closesAt
    );
}

export function validateMemberBallot(
    ballot: MemberElectionBallot,
    selections: MemberBallotSelections,
): string | null {

    if (!ballot.positions.length) {
        return "No ballot contests are configured.";
    }

    const positions = new Map(
        ballot.positions.map((position) => [
            position.id,
            position,
        ]),
    );

    for (const positionId of Object.keys(selections)) {

        if (!positions.has(positionId)) {
            return "An unknown ballot contest was selected.";
        }
    }

    for (const position of ballot.positions) {

        const selected =
            selections[position.id] ?? [];

        if (
            !position.allowAbstention &&
            selected.length === 0
        ) {
            return `Please select an option for ${position.title}.`;
        }

        if (
            selected.length >
            position.maxSelections
        ) {
            return (
                `You may select a maximum of ` +
                `${position.maxSelections} options for ` +
                `${position.title}.`
            );
        }

        if (
            new Set(selected).size !==
            selected.length
        ) {
            return `Duplicate selections for ${position.title}.`;
        }

        const validOptions = new Set(
            position.options.map(
                (option) => option.id,
            ),
        );

        if (
            selected.some(
                (id) => !validOptions.has(id),
            )
        ) {
            return `Invalid selection for ${position.title}.`;
        }
    }

    return null;
}

export function buildMemberVotePayload(
    ballot: MemberElectionBallot,
    selections: MemberBallotSelections,
): SubmitElectionVoteDto {

    return {
        selections: ballot.positions.map(
            (position) => ({
                positionId: position.id,

                optionIds: [
                    ...(selections[position.id] ?? []),
                ],
            }),
        ),
    };
}