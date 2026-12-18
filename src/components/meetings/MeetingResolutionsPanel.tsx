import {
    useCallback,
    useState,
} from "react";

import type {
    FormEvent,
} from "react";

import meetingOperationsService
    from "../../api/MeetingOperationsApi";

import {
    useMeetingResource,
} from "../../hooks/useMeetingResource";

import {
    formatMeetingDate,
} from "../../utils/meetingUtils";

import type {
    Meeting,
} from "../../types/MeetingType";

import type {
    MeetingResolution,
    MeetingResolutionDecision,
} from "../../types/MeetingOperationsType";

import {
    OperationButton,
    OperationFeedback,
    OperationField,
    OperationEmpty,
    meetingInputClass,
    meetingTextareaClass,
} from "./MeetingOperationUI";

interface Props {
    meeting: Meeting;
    canManageResolutions: boolean;
}

const decisionLabels = {
    ADOPTED: "Adopt",
    REJECTED: "Reject",
    DEFERRED: "Defer",
} as const;

const statusClasses = {
    PROPOSED:
        "bg-blue-50 text-blue-600",

    ADOPTED:
        "bg-green-50 text-green-600",

    REJECTED:
        "bg-red-50 text-red-600",

    DEFERRED:
        "bg-amber-50 text-amber-600",
};

export default function MeetingResolutionsPanel({
    meeting,
    canManageResolutions,
}: Props) {
    const loadResolutions = useCallback(
        () =>
            meetingOperationsService.getResolutions(
                meeting.id,
            ),
        [meeting.id],
    );

    const loadAgenda = useCallback(
        () =>
            meetingOperationsService.getAgenda(
                meeting.id,
            ),
        [meeting.id],
    );

    const resource =
        useMeetingResource(loadResolutions);

    const agenda =
        useMeetingResource(loadAgenda);

    const [formOpen, setFormOpen] =
        useState(false);

    const [editingId, setEditingId] =
        useState<string | null>(null);

    const [title, setTitle] =
        useState("");

    const [description, setDescription] =
        useState("");

    const [agendaItemId, setAgendaItemId] =
        useState("");

    const editable =
        canManageResolutions &&
        [
            "DRAFT",
            "SCHEDULED",
            "IN_PROGRESS",
        ].includes(meeting.status);

    const deletable =
        canManageResolutions &&
        [
            "DRAFT",
            "SCHEDULED",
        ].includes(meeting.status);

    const canDecide =
        canManageResolutions &&
        meeting.status === "IN_PROGRESS";

    function openForm(
        resolution?: MeetingResolution,
    ) {
        setEditingId(
            resolution?.id ?? null,
        );

        setTitle(
            resolution?.title ?? "",
        );

        setDescription(
            resolution?.description ?? "",
        );

        setAgendaItemId(
            resolution?.agendaItemId ?? "",
        );

        setFormOpen(true);
    }

    async function save(
        event: FormEvent<HTMLFormElement>,
    ) {
        event.preventDefault();

        if (!editable) {
            return;
        }

        if (
            !title.trim() ||
            !description.trim()
        ) {
            resource.setError(
                "Title and description are required.",
            );

            return;
        }

        const payload = {
            title: title.trim(),
            description: description.trim(),

            agendaItemId:
                agendaItemId || null,
        };

        const success =
            await resource.mutate(() =>
                editingId
                    ? meetingOperationsService.updateResolution(
                        meeting.id,
                        editingId,
                        payload,
                    )
                    : meetingOperationsService.createResolution(
                        meeting.id,
                        payload,
                    ),
            );

        if (success) {
            setFormOpen(false);
        }
    }

    async function decide(
        resolution: MeetingResolution,
        status: MeetingResolutionDecision,
    ) {
        if (
            !window.confirm(
                `${decisionLabels[status]} resolution "${resolution.title}"?`,
            )
        ) {
            return;
        }

        await resource.mutate(() =>
            meetingOperationsService.decideResolution(
                meeting.id,
                resolution.id,
                status,
            ),
        );
    }

    async function remove(
        resolution: MeetingResolution,
    ) {
        if (
            !window.confirm(
                `Delete resolution "${resolution.title}"?`,
            )
        ) {
            return;
        }

        await resource.mutate(() =>
            meetingOperationsService.deleteResolution(
                meeting.id,
                resolution.id,
            ),
        );
    }

    return (
        <div className="space-y-5">
            <OperationFeedback
                error={
                    resource.error ||
                    agenda.error
                }
                message={resource.message}
            />

            {editable && (
                <OperationButton
                    disabled={resource.submitting}
                    onClick={() => openForm()}
                >
                    + Propose Resolution
                </OperationButton>
            )}

            {formOpen && editable && (
                <form
                    onSubmit={save}
                    className="
                        space-y-4 rounded-xl
                        border border-gray-200 p-4
                        dark:border-gray-800
                    "
                >
                    <fieldset
                        disabled={resource.submitting}
                        className="space-y-4"
                    >
                        <OperationField label="Resolution Title *">
                            <input
                                required
                                maxLength={255}
                                className={meetingInputClass}
                                value={title}
                                onChange={(event) =>
                                    setTitle(
                                        event.target.value,
                                    )
                                }
                            />
                        </OperationField>

                        <OperationField label="Resolution Description *">
                            <textarea
                                required
                                rows={5}
                                className={meetingTextareaClass}
                                value={description}
                                onChange={(event) =>
                                    setDescription(
                                        event.target.value,
                                    )
                                }
                            />
                        </OperationField>

                        <OperationField label="Related Agenda Item">
                            <select
                                className={meetingInputClass}
                                value={agendaItemId}
                                disabled={agenda.loading}
                                onChange={(event) =>
                                    setAgendaItemId(
                                        event.target.value,
                                    )
                                }
                            >
                                <option value="">
                                    No Related Agenda Item
                                </option>

                                {(agenda.data ?? []).map(
                                    (item) => (
                                        <option
                                            key={item.id}
                                            value={item.id}
                                        >
                                            {item.itemOrder}.
                                            {" "}
                                            {item.title}
                                        </option>
                                    ),
                                )}
                            </select>
                        </OperationField>
                    </fieldset>

                    <div className="
                        flex justify-end gap-3
                    ">
                        <OperationButton
                            variant="secondary"
                            disabled={resource.submitting}
                            onClick={() =>
                                setFormOpen(false)
                            }
                        >
                            Cancel
                        </OperationButton>

                        <OperationButton
                            type="submit"
                            disabled={resource.submitting}
                        >
                            Save Resolution
                        </OperationButton>
                    </div>
                </form>
            )}

            {resource.loading ? (
                <OperationEmpty>
                    Loading resolutions...
                </OperationEmpty>
            ) : !resource.data?.length ? (
                <OperationEmpty>
                    No resolutions have been proposed.
                </OperationEmpty>
            ) : (
                resource.data.map((resolution) => (
                    <div
                        key={resolution.id}
                        className="
                            space-y-4 rounded-xl
                            border border-gray-200 p-5
                            dark:border-gray-800
                        "
                    >
                        <div className="
                            flex items-start
                            justify-between gap-3
                        ">
                            <h3 className="
                                font-semibold
                                text-gray-800
                                dark:text-white/90
                            ">
                                {resolution.title}
                            </h3>

                            <span className={`
                                rounded-full px-3 py-1
                                text-xs font-medium
                                ${statusClasses[
                                    resolution.status
                                ]}
                            `}>
                                {resolution.status}
                            </span>
                        </div>

                        <p className="
                            whitespace-pre-wrap
                            text-sm text-gray-600
                            dark:text-gray-300
                        ">
                            {resolution.description}
                        </p>

                        {resolution.agendaItem && (
                            <p className="
                                text-xs text-gray-500
                            ">
                                Agenda:
                                {" "}
                                {resolution.agendaItem.title}
                            </p>
                        )}

                        {resolution.decidedAt && (
                            <p className="
                                text-xs text-gray-500
                            ">
                                Decision recorded:
                                {" "}
                                {formatMeetingDate(
                                    resolution.decidedAt,
                                    meeting.timezone,
                                )}
                            </p>
                        )}

                        {resolution.status === "PROPOSED" && (
                            <div className="
                                flex flex-wrap gap-2
                            ">
                                {editable && (
                                    <OperationButton
                                        variant="secondary"
                                        disabled={resource.submitting}
                                        onClick={() =>
                                            openForm(resolution)
                                        }
                                    >
                                        Edit
                                    </OperationButton>
                                )}

                                {deletable && (
                                    <OperationButton
                                        variant="danger"
                                        disabled={resource.submitting}
                                        onClick={() =>
                                            void remove(resolution)
                                        }
                                    >
                                        Delete
                                    </OperationButton>
                                )}

                                {canDecide &&
                                    (
                                        Object.keys(
                                            decisionLabels,
                                        ) as MeetingResolutionDecision[]
                                    ).map((decision) => (
                                        <OperationButton
                                            key={decision}
                                            variant={
                                                decision === "REJECTED"
                                                    ? "danger"
                                                    : decision === "DEFERRED"
                                                        ? "secondary"
                                                        : "primary"
                                            }
                                            disabled={resource.submitting}
                                            onClick={() =>
                                                void decide(
                                                    resolution,
                                                    decision,
                                                )
                                            }
                                        >
                                            {decisionLabels[decision]}
                                        </OperationButton>
                                    ))}
                            </div>
                        )}
                    </div>
                ))
            )}
        </div>
    );
}