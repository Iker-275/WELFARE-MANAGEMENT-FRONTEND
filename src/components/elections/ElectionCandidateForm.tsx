import {
    useState,
} from "react";

import type {
    FormEvent,
} from "react";

import {
    useMemberLookup,
} from "../../hooks/useMemberLookup";

import {
    getApiError,
} from "../../utils/apiError";

import type {
    Election,
} from "../../types/ElectionType";

import type {
    ElectionPositionDetails,
} from "../../types/ElectionConfigurationType";

import type {
    NominateElectionCandidateDto,
} from "../../types/ElectionNominationType";

interface Props {
    election: Election;

    positions: ElectionPositionDetails[];

    submitting?: boolean;

    onSubmit: (
        positionId: string,
        payload: NominateElectionCandidateDto,
    ) => Promise<void>;

    onCancel: () => void;
}

const inputClass =
    "w-full rounded-lg border border-gray-300 " +
    "bg-transparent px-3 py-2.5 text-sm " +
    "dark:border-gray-700 dark:text-white";

export default function ElectionCandidateForm({
    election,
    positions,
    submitting = false,
    onSubmit,
    onCancel,
}: Props) {

    const [positionId, setPositionId] =
        useState("");

    const [memberId, setMemberId] =
        useState("");

    const [manifesto, setManifesto] =
        useState("");

    const [error, setError] =
        useState("");

    const memberLookup = useMemberLookup({
        status: "ACTIVE",

        regionId:
            election.scopeType === "REGION"
                ? election.regionId ?? undefined
                : undefined,

        branchId:
            election.scopeType === "BRANCH"
                ? election.branchId ?? undefined
                : undefined,

        chapterId:
            election.scopeType === "CHAPTER"
                ? election.chapterId ?? undefined
                : undefined,

        groupId:
            election.scopeType === "GROUP"
                ? election.groupId ?? undefined
                : undefined,
    });

    const availablePositions =
        positions.filter(
            (position) =>
                position.contestType === "POSITION",
        );

    const selectedMember =
        memberLookup.members.find(
            (member) => member.id === memberId,
        );

    async function handleSubmit(
        event: FormEvent<HTMLFormElement>,
    ) {
        event.preventDefault();

        if (submitting) return;

        setError("");

        if (
            !availablePositions.some(
                (position) => position.id === positionId,
            )
        ) {
            setError("Select an election position.");
            return;
        }

        if (!selectedMember) {
            setError("Select a valid member.");
            return;
        }

        try {
            await onSubmit(positionId, {
                memberId,
                manifesto: manifesto.trim() || null,
            });
        } catch (err) {
            setError(getApiError(err).message);
        }
    }

    return (
        <form
            onSubmit={handleSubmit}
            className="space-y-5"
        >
            {error && (
                <p
                    role="alert"
                    className="rounded-lg bg-red-50 p-3 text-sm text-red-600"
                >
                    {error}
                </p>
            )}

            <div>
                <label
                    htmlFor="nomination-position"
                    className="mb-2 block text-sm font-medium dark:text-gray-300"
                >
                    Election Position
                </label>

                <select
                    id="nomination-position"
                    value={positionId}
                    required
                    disabled={submitting}
                    className={inputClass}
                    onChange={(event) =>
                        setPositionId(event.target.value)
                    }
                >
                    <option value="">
                        Select position
                    </option>

                    {availablePositions.map((position) => (
                        <option
                            key={position.id}
                            value={position.id}
                        >
                            {position.title}
                        </option>
                    ))}
                </select>
            </div>

            <div>
                <label
                    htmlFor="nomination-member-search"
                    className="mb-2 block text-sm font-medium dark:text-gray-300"
                >
                    Search Member
                </label>

                <input
                    id="nomination-member-search"
                    value={memberLookup.search}
                    placeholder="Name or membership number"
                    disabled={submitting}
                    className={inputClass}
                    onChange={(event) =>
                        memberLookup.setSearch(
                            event.target.value,
                        )
                    }
                />

                {memberLookup.error && (
                    <div className="mt-2 text-sm text-red-500">
                        {memberLookup.error}

                        <button
                            type="button"
                            className="ml-2 underline"
                            onClick={memberLookup.refresh}
                        >
                            Retry
                        </button>
                    </div>
                )}

                <select
                    aria-label="Select candidate member"
                    value={memberId}
                    required
                    disabled={
                        submitting ||
                        memberLookup.loading
                    }
                    className={`${inputClass} mt-3`}
                    onChange={(event) =>
                        setMemberId(event.target.value)
                    }
                >
                    <option value="">
                        {memberLookup.loading
                            ? "Loading members..."
                            : "Select member"}
                    </option>

                    {selectedMember &&
                        !memberLookup.filteredMembers.some(
                            (member) =>
                                member.id === selectedMember.id,
                        ) && (
                            <option value={selectedMember.id}>
                                {selectedMember.fullName}
                                {" — "}
                                {selectedMember.membershipNumber}
                            </option>
                        )}

                    {memberLookup.filteredMembers.map(
                        (member) => (
                            <option
                                key={member.id}
                                value={member.id}
                            >
                                {member.fullName}
                                {" — "}
                                {member.membershipNumber}
                            </option>
                        ),
                    )}
                </select>

                <p className="mt-2 text-xs text-gray-500">
                    {memberLookup.filteredTotal} matching members.
                    Candidate eligibility is verified by the server.
                </p>
            </div>

            <div>
                <label
                    htmlFor="candidate-manifesto"
                    className="mb-2 block text-sm font-medium dark:text-gray-300"
                >
                    Manifesto (Optional)
                </label>

                <textarea
                    id="candidate-manifesto"
                    value={manifesto}
                    maxLength={10000}
                    rows={5}
                    disabled={submitting}
                    className={inputClass}
                    onChange={(event) =>
                        setManifesto(event.target.value)
                    }
                />

                <p className="mt-1 text-right text-xs text-gray-500">
                    {manifesto.length}/10000
                </p>
            </div>

            <div className="flex justify-end gap-3">

                <button
                    type="button"
                    disabled={submitting}
                    onClick={onCancel}
                    className="rounded-lg border px-4 py-2.5 text-sm dark:border-gray-700 dark:text-gray-300"
                >
                    Cancel
                </button>

                <button
                    type="submit"
                    disabled={
                        submitting ||
                        memberLookup.loading ||
                        !positionId ||
                        !selectedMember
                    }
                    className="rounded-lg bg-brand-500 px-4 py-2.5 text-sm font-medium text-white disabled:opacity-50"
                >
                    {submitting
                        ? "Submitting..."
                        : "Nominate Candidate"}
                </button>

            </div>
        </form>
    );
}