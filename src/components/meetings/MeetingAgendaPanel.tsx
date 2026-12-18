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

import type {
    Meeting,
    MeetingAgendaItem,
} from "../../types/MeetingType";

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
    canManageAgenda: boolean;
}

export default function MeetingAgendaPanel({
    meeting,
    canManageAgenda,
}: Props) {
    const loader = useCallback(
        () =>
            meetingOperationsService.getAgenda(
                meeting.id,
            ),
        [meeting.id],
    );

    const resource =
        useMeetingResource(loader);

    const [formOpen, setFormOpen] =
        useState(false);

    const [editingId, setEditingId] =
        useState<string | null>(null);

    const [title, setTitle] =
        useState("");

    const [description, setDescription] =
        useState("");

    const [duration, setDuration] =
        useState("");

    const editable =
        canManageAgenda &&
        (
            meeting.status === "DRAFT" ||
            meeting.status === "SCHEDULED"
        );

    const items = resource.data ?? [];

    function openForm(
        item?: MeetingAgendaItem,
    ) {
        setEditingId(item?.id ?? null);
        setTitle(item?.title ?? "");
        setDescription(item?.description ?? "");

        setDuration(
            item?.durationMinutes != null
                ? String(item.durationMinutes)
                : "",
        );

        resource.setError("");
        setFormOpen(true);
    }

    async function save(
        event: FormEvent<HTMLFormElement>,
    ) {
        event.preventDefault();

        if (!editable) {
            return;
        }

        if (!title.trim()) {
            resource.setError(
                "Agenda title is required.",
            );

            return;
        }

        const payload = {
            title: title.trim(),

            description:
                description.trim() || null,

            durationMinutes:
                duration ? Number(duration) : null,
        };

        const success =
            await resource.mutate(() =>
                editingId
                    ? meetingOperationsService.updateAgendaItem(
                        meeting.id,
                        editingId,
                        payload,
                    )
                    : meetingOperationsService.createAgendaItem(
                        meeting.id,
                        payload,
                    ),
            );

        if (success) {
            setFormOpen(false);
        }
    }

    async function move(
        index: number,
        direction: -1 | 1,
    ) {
        const target = index + direction;

        if (
            target < 0 ||
            target >= items.length
        ) {
            return;
        }

        const itemIds =
            items.map((item) => item.id);

        [
            itemIds[index],
            itemIds[target],
        ] = [
            itemIds[target],
            itemIds[index],
        ];

        await resource.mutate(() =>
            meetingOperationsService.reorderAgenda(
                meeting.id,
                itemIds,
            ),
        );
    }

    async function remove(
        item: MeetingAgendaItem,
    ) {
        if (
            !window.confirm(
                `Delete agenda item "${item.title}"?`,
            )
        ) {
            return;
        }

        await resource.mutate(() =>
            meetingOperationsService.deleteAgendaItem(
                meeting.id,
                item.id,
            ),
        );
    }

    const totalDuration = items.reduce(
        (total, item) =>
            total + (item.durationMinutes ?? 0),
        0,
    );

    return (
        <div className="space-y-5">
            <OperationFeedback
                error={resource.error}
                message={resource.message}
            />

            <div className="
                flex flex-wrap items-center
                justify-between gap-3
            ">
                <p className="text-sm text-gray-500">
                    {items.length} agenda items
                    {" · "}
                    {totalDuration} planned minutes
                </p>

                {editable && (
                    <OperationButton
                        disabled={resource.submitting}
                        onClick={() => openForm()}
                    >
                        + Add Agenda Item
                    </OperationButton>
                )}
            </div>

            {formOpen && editable && (
                <form
                    onSubmit={save}
                    className="
                        space-y-4 rounded-xl
                        border border-gray-200 p-4
                        dark:border-gray-800
                    "
                >
                    <h3 className="
                        font-medium text-gray-800
                        dark:text-white/90
                    ">
                        {editingId
                            ? "Edit Agenda Item"
                            : "New Agenda Item"}
                    </h3>

                    <fieldset
                        disabled={resource.submitting}
                        className="space-y-4"
                    >
                        <OperationField label="Title *">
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

                        <OperationField label="Description">
                            <textarea
                                rows={3}
                                className={meetingTextareaClass}
                                value={description}
                                onChange={(event) =>
                                    setDescription(
                                        event.target.value,
                                    )
                                }
                            />
                        </OperationField>

                        <OperationField label="Duration in minutes">
                            <input
                                type="number"
                                min={1}
                                max={1440}
                                step={1}
                                className={meetingInputClass}
                                value={duration}
                                onChange={(event) =>
                                    setDuration(
                                        event.target.value,
                                    )
                                }
                            />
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
                            Save Agenda Item
                        </OperationButton>
                    </div>
                </form>
            )}

            {resource.loading ? (
                <OperationEmpty>
                    Loading agenda...
                </OperationEmpty>
            ) : !items.length ? (
                <OperationEmpty>
                    No agenda items have been added.
                </OperationEmpty>
            ) : (
                <div className="
                    divide-y divide-gray-100
                    dark:divide-gray-800
                ">
                    {items.map((item, index) => (
                        <div
                            key={item.id}
                            className="
                                flex flex-wrap items-start
                                gap-4 py-4
                            "
                        >
                            <div className="
                                flex h-9 w-9 items-center
                                justify-center rounded-lg
                                bg-gray-100 font-medium
                                dark:bg-gray-800
                                dark:text-gray-300
                            ">
                                {item.itemOrder}
                            </div>

                            <div className="
                                min-w-0 flex-1
                            ">
                                <h4 className="
                                    font-medium
                                    text-gray-800
                                    dark:text-white/90
                                ">
                                    {item.title}
                                </h4>

                                {item.description && (
                                    <p className="
                                        mt-2 whitespace-pre-wrap
                                        text-sm text-gray-500
                                    ">
                                        {item.description}
                                    </p>
                                )}

                                {item.durationMinutes != null && (
                                    <p className="
                                        mt-2 text-xs
                                        text-gray-500
                                    ">
                                        {item.durationMinutes} minutes
                                    </p>
                                )}
                            </div>

                            {editable && (
                                <div className="
                                    flex flex-wrap gap-2
                                ">
                                    <OperationButton
                                        variant="secondary"
                                        aria-label="Move agenda item up"
                                        disabled={
                                            resource.submitting ||
                                            index === 0
                                        }
                                        onClick={() =>
                                            void move(index, -1)
                                        }
                                    >
                                        ↑
                                    </OperationButton>

                                    <OperationButton
                                        variant="secondary"
                                        aria-label="Move agenda item down"
                                        disabled={
                                            resource.submitting ||
                                            index === items.length - 1
                                        }
                                        onClick={() =>
                                            void move(index, 1)
                                        }
                                    >
                                        ↓
                                    </OperationButton>

                                    <OperationButton
                                        variant="secondary"
                                        disabled={resource.submitting}
                                        onClick={() =>
                                            openForm(item)
                                        }
                                    >
                                        Edit
                                    </OperationButton>

                                    <OperationButton
                                        variant="danger"
                                        disabled={resource.submitting}
                                        onClick={() =>
                                            void remove(item)
                                        }
                                    >
                                        Delete
                                    </OperationButton>
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}