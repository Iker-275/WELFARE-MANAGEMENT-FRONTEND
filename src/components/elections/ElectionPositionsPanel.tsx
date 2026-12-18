import {
    useRef,
    useState,
} from "react";

import ElectionPositionForm
    from "./ElectionPositionForm";

import ElectionReferendumOptions
    from "./ElectionReferendumOptions";

import electionConfigurationService
    from "../../api/ElectionConfigurationApi";

import {
    useElectionPositions,
} from "../../hooks/useElectionPositions";

import {
    canConfigureElection,
} from "../../utils/electionConfigurationUtils";

import {
    getApiError,
} from "../../utils/apiError";

import type {
    Election,
} from "../../types/ElectionType";

import type {
    CreateElectionPositionDto,
    ElectionOrganizationPosition,
    ElectionPositionDetails,
} from "../../types/ElectionConfigurationType";

interface Props {
    election: Election;

    organizationPositions:
        ElectionOrganizationPosition[];

    canManage?: boolean;

    onChanged?: () => void | Promise<unknown>;
}

type EditorState =
    | { mode: "CREATE" }
    | {
        mode: "EDIT";
        position: ElectionPositionDetails;
    }
    | null;

const primaryButton =
    "rounded-lg bg-brand-500 px-4 py-2.5 " +
    "text-sm font-medium text-white " +
    "hover:bg-brand-600 disabled:opacity-50";

const secondaryButton =
    "rounded-lg border border-gray-300 px-3 py-2 " +
    "text-sm font-medium text-gray-700 " +
    "dark:border-gray-700 dark:text-gray-300 " +
    "disabled:opacity-40";

const cellClass =
    "px-4 py-4 text-sm text-gray-700 " +
    "dark:text-gray-300";

export default function ElectionPositionsPanel({
    election,
    organizationPositions,
    canManage = false,
    onChanged,
}: Props) {

    const {
        positions,
        loading,
        error: fetchError,
        refresh,
    } = useElectionPositions(election.id);

    const [editor, setEditor] =
        useState<EditorState>(null);

    const [expandedPositionId, setExpandedPositionId] =
        useState<string | null>(null);

    const [submitting, setSubmitting] =
        useState(false);

    const [error, setError] = useState("");

    const [message, setMessage] = useState("");

    const mutationLock = useRef(false);

    const editable =
        canManage &&
        canConfigureElection(election.status);

    const sortedPositions =
        [...positions].sort(
            (first, second) =>
                first.displayOrder -
                second.displayOrder,
        );

    async function executeMutation(
        action: () => Promise<{
            success: boolean;
            message?: string;
        }>,
        successMessage: string,
    ): Promise<void> {

        if (!editable || mutationLock.current) {
            throw new Error(
                "This election cannot currently be modified.",
            );
        }

        mutationLock.current = true;

        setSubmitting(true);
        setError("");
        setMessage("");

        try {
            const response = await action();

            if (!response.success) {
                throw new Error(
                    response.message ||
                    "Unable to complete operation.",
                );
            }

            setMessage(
                response.message || successMessage,
            );

            const refreshed = await refresh();

            if (!refreshed) {
                setError(
                    "Changes were saved, but the positions " +
                    "could not be refreshed. Please reload.",
                );
            }

            if (onChanged) {
                try {
                    await onChanged();
                } catch {
                    setError(
                        "Changes were saved, but election " +
                        "details could not be refreshed.",
                    );
                }
            }

        } catch (err) {
            setError(getApiError(err).message);
            throw err;

        } finally {
            mutationLock.current = false;
            setSubmitting(false);
        }
    }

    async function handleSave(
        payload: CreateElectionPositionDto,
    ) {
        if (!editor) return;

        if (editor.mode === "CREATE") {
            await executeMutation(
                () =>
                    electionConfigurationService.createPosition(
                        election.id,
                        payload,
                    ),
                "Election position created successfully.",
            );
        } else {
            const positionId = editor.position.id;

            await executeMutation(
                () =>
                    electionConfigurationService.updatePosition(
                        election.id,
                        positionId,
                        payload,
                    ),
                "Election position updated successfully.",
            );
        }

        setEditor(null);
    }

    async function handleRemove(
        position: ElectionPositionDetails,
    ) {
        if (!editable || submitting) return;

        if (
            !window.confirm(
                `Remove "${position.title}" from this election?`,
            )
        ) {
            return;
        }

        try {
            await executeMutation(
                () =>
                    electionConfigurationService.removePosition(
                        election.id,
                        position.id,
                    ),
                "Election position removed successfully.",
            );

            if (expandedPositionId === position.id) {
                setExpandedPositionId(null);
            }

            setEditor(null);

        } catch {
            // Mutation error is displayed by the panel.
        }
    }

    async function handleReorder(
        index: number,
        direction: -1 | 1,
    ) {
        if (!editable || submitting) return;

        const targetIndex = index + direction;

        if (
            targetIndex < 0 ||
            targetIndex >= sortedPositions.length
        ) {
            return;
        }

        const ordered = [...sortedPositions];

        [
            ordered[index],
            ordered[targetIndex],
        ] = [
            ordered[targetIndex],
            ordered[index],
        ];

        try {
            await executeMutation(
                () =>
                    electionConfigurationService.reorderPositions(
                        election.id,
                        ordered.map(
                            (position) => position.id,
                        ),
                    ),
                "Election positions reordered successfully.",
            );

        } catch {
            // Mutation error is displayed by the panel.
        }
    }

    async function handleSaveOptions(
        positionId: string,
        labels: string[],
    ) {
        await executeMutation(
            () =>
                electionConfigurationService.replaceReferendumOptions(
                    election.id,
                    positionId,
                    { labels },
                ),
            "Referendum options saved successfully.",
        );
    }

    const expandedPosition =
        sortedPositions.find(
            (position) =>
                position.id === expandedPositionId,
        );

    return (
        <section className="space-y-5">

            <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h2 className="text-lg font-semibold text-gray-800 dark:text-white">
                        Election Positions
                    </h2>

                    <p className="mt-1 text-sm text-gray-500">
                        Manage election contests, positions
                        and referendum options.
                    </p>
                </div>

                <div className="flex items-center gap-2">
                    <button
                        type="button"
                        disabled={loading || submitting}
                        className={secondaryButton}
                        onClick={() => void refresh()}
                    >
                        Refresh
                    </button>

                    {editable && (
                        <button
                            type="button"
                            disabled={submitting}
                            className={primaryButton}
                            onClick={() => {
                                setEditor({
                                    mode: "CREATE",
                                });

                                setExpandedPositionId(null);
                                setError("");
                                setMessage("");
                            }}
                        >
                            + Add Position
                        </button>
                    )}
                </div>
            </div>

            {!editable && (
                <div className="rounded-lg bg-gray-50 p-3 text-sm text-gray-600 dark:bg-gray-800 dark:text-gray-300">
                    Positions are read-only. Configuration
                    requires a draft election and management
                    permission.
                </div>
            )}

            {(error || fetchError) && (
                <div
                    role="alert"
                    className="rounded-lg bg-red-50 p-3 text-sm text-red-600 dark:bg-red-500/10 dark:text-red-400"
                >
                    {error || fetchError}
                </div>
            )}

            {message && (
                <div
                    role="status"
                    className="rounded-lg bg-green-50 p-3 text-sm text-green-700 dark:bg-green-500/10 dark:text-green-400"
                >
                    {message}
                </div>
            )}

            {editor && editable && (
                <div className="rounded-xl border border-gray-200 p-5 dark:border-gray-800">

                    <h3 className="mb-5 font-semibold text-gray-800 dark:text-white">
                        {editor.mode === "CREATE"
                            ? "Create Election Position"
                            : "Update Election Position"}
                    </h3>

                    <ElectionPositionForm
                        key={
                            editor.mode === "CREATE"
                                ? "create"
                                : editor.position.id
                        }
                        position={
                            editor.mode === "EDIT"
                                ? editor.position
                                : undefined
                        }
                        organizationPositions={
                            organizationPositions
                        }
                        submitting={submitting}
                        onSubmit={handleSave}
                        onCancel={() => setEditor(null)}
                    />
                </div>
            )}

            <div className="overflow-hidden rounded-xl border border-gray-200 dark:border-gray-800">
                <div className="overflow-x-auto">

                    <table className="w-full min-w-[850px] text-left">

                        <thead className="border-b border-gray-200 bg-gray-50 dark:border-gray-800 dark:bg-gray-900">
                            <tr>
                                {[
                                    "Order",
                                    "Position",
                                    "Seats",
                                    "Selections",
                                    "Candidates / Options",
                                    "Actions",
                                ].map((label) => (
                                    <th
                                        key={label}
                                        className="px-4 py-3 text-xs font-medium text-gray-500 dark:text-gray-400"
                                    >
                                        {label}
                                    </th>
                                ))}
                            </tr>
                        </thead>

                        <tbody className="divide-y divide-gray-100 dark:divide-gray-800">

                            {loading ? (
                                <tr>
                                    <td
                                        colSpan={6}
                                        className="py-10 text-center text-sm text-gray-500"
                                    >
                                        Loading positions...
                                    </td>
                                </tr>
                            ) : sortedPositions.length === 0 ? (
                                <tr>
                                    <td
                                        colSpan={6}
                                        className="py-10 text-center text-sm text-gray-500"
                                    >
                                        No election positions configured.
                                    </td>
                                </tr>
                            ) : (
                                sortedPositions.map(
                                    (position, index) => (
                                        <tr key={position.id}>

                                            <td className={cellClass}>
                                                <div className="flex items-center gap-2">
                                                    <span>
                                                        {index + 1}
                                                    </span>

                                                    {editable && (
                                                        <div className="flex flex-col">
                                                            <button
                                                                type="button"
                                                                aria-label={`Move ${position.title} up`}
                                                                disabled={
                                                                    submitting ||
                                                                    index === 0
                                                                }
                                                                onClick={() =>
                                                                    void handleReorder(
                                                                        index,
                                                                        -1,
                                                                    )
                                                                }
                                                                className="disabled:opacity-30"
                                                            >
                                                                ↑
                                                            </button>

                                                            <button
                                                                type="button"
                                                                aria-label={`Move ${position.title} down`}
                                                                disabled={
                                                                    submitting ||
                                                                    index === sortedPositions.length - 1
                                                                }
                                                                onClick={() =>
                                                                    void handleReorder(
                                                                        index,
                                                                        1,
                                                                    )
                                                                }
                                                                className="disabled:opacity-30"
                                                            >
                                                                ↓
                                                            </button>
                                                        </div>
                                                    )}
                                                </div>
                                            </td>

                                            <td className={cellClass}>
                                                <p className="font-medium text-gray-800 dark:text-white">
                                                    {position.title}
                                                </p>

                                                <p className="mt-1 text-xs text-gray-500">
                                                    {position.contestType === "REFERENDUM"
                                                        ? "Referendum"
                                                        : position.organizationPosition?.name ||
                                                          "Position contest"}
                                                </p>
                                            </td>

                                            <td className={cellClass}>
                                                {position.seatCount}
                                            </td>

                                            <td className={cellClass}>
                                                {position.maxSelections}
                                            </td>

                                            <td className={cellClass}>
                                                {position.contestType === "REFERENDUM"
                                                    ? position.options?.length ??
                                                      position._count?.options ??
                                                      0
                                                    : position._count?.candidates ??
                                                      0}
                                            </td>

                                            <td className={cellClass}>
                                                <div className="flex flex-wrap items-center gap-3">

                                                    {position.contestType === "REFERENDUM" && (
                                                        <button
                                                            type="button"
                                                            disabled={submitting}
                                                            className="font-medium text-brand-500"
                                                            onClick={() => {
                                                                setEditor(null);

                                                                setExpandedPositionId(
                                                                    expandedPositionId === position.id
                                                                        ? null
                                                                        : position.id,
                                                                );
                                                            }}
                                                        >
                                                            {editable
                                                                ? "Options"
                                                                : "View Options"}
                                                        </button>
                                                    )}

                                                    {editable && (
                                                        <>
                                                            <button
                                                                type="button"
                                                                disabled={submitting}
                                                                className="font-medium text-brand-500"
                                                                onClick={() => {
                                                                    setExpandedPositionId(null);

                                                                    setEditor({
                                                                        mode: "EDIT",
                                                                        position,
                                                                    });
                                                                }}
                                                            >
                                                                Edit
                                                            </button>

                                                            <button
                                                                type="button"
                                                                disabled={
                                                                    submitting ||
                                                                    (position._count?.candidates ?? 0) > 0
                                                                }
                                                                className="font-medium text-red-500 disabled:opacity-40"
                                                                onClick={() =>
                                                                    void handleRemove(position)
                                                                }
                                                            >
                                                                Delete
                                                            </button>
                                                        </>
                                                    )}

                                                    {!editable &&
                                                        position.contestType !== "REFERENDUM" && (
                                                            <span className="text-gray-400">
                                                                —
                                                            </span>
                                                        )}
                                                </div>
                                            </td>

                                        </tr>
                                    ),
                                )
                            )}

                        </tbody>
                    </table>
                </div>
            </div>

            {expandedPosition &&
                expandedPosition.contestType === "REFERENDUM" && (

                <div className="rounded-xl border border-gray-200 p-5 dark:border-gray-800">

                    <div className="mb-5 flex items-center justify-between gap-3">
                        <h3 className="font-semibold text-gray-800 dark:text-white">
                            {expandedPosition.title}
                        </h3>

                        <button
                            type="button"
                            disabled={submitting}
                            className={secondaryButton}
                            onClick={() =>
                                setExpandedPositionId(null)
                            }
                        >
                            Close
                        </button>
                    </div>

                    <ElectionReferendumOptions
                        key={
                            expandedPosition.id +
                            JSON.stringify(
                                expandedPosition.options ?? [],
                            )
                        }
                        options={
                            expandedPosition.options ?? []
                        }
                        editable={editable}
                        submitting={submitting}
                        onSave={(labels) =>
                            handleSaveOptions(
                                expandedPosition.id,
                                labels,
                            )
                        }
                    />

                </div>
            )}

        </section>
    );
}