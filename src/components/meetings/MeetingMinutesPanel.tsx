import {
    useCallback,
    useEffect,
    useState,
} from "react";

import type {
    FormEvent,
} from "react";

import axios from "axios";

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
    MeetingMinutesVisibility,
} from "../../types/MeetingType";

import type {
    MeetingMinutes,
} from "../../types/MeetingOperationsType";

import MeetingMinutesDocumentsPanel
    from "./MeetingMinutesDocumentsPanel";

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
    canManageMinutes: boolean;
    canPublishMinutes: boolean;
}

const visibilityOptions = [
    {
        value: "ALL_MEMBERS",
        label: "All Members",
        description:
            "Published minutes are available to all eligible members.",
    },
    {
        value: "MEETING_AUDIENCE",
        label: "Meeting Audience",
        description:
            "Published minutes are available to eligible meeting participants.",
    },
    {
        value: "ADMIN_ONLY",
        label: "Administrators Only",
        description:
            "Minutes are restricted to authorized administrators.",
    },
] as const;

export default function MeetingMinutesPanel({
    meeting,
    canManageMinutes,
    canPublishMinutes,
}: Props) {
    const loader = useCallback(
        async () => {
            try {
                return await meetingOperationsService.getMinutes(
                    meeting.id,
                );
            } catch (error) {
                if (
                    axios.isAxiosError(error) &&
                    error.response?.status === 404 &&
                    error.response?.data?.code ===
                        "MEETING_MINUTES_NOT_FOUND"
                ) {
                    return {
                        success: true,
                        data: null,
                    };
                }

                throw error;
            }
        },
        [meeting.id],
    );

    const resource =
        useMeetingResource<MeetingMinutes | null>(
            loader,
        );

    const minutes =
        resource.data;

    const [content, setContent] =
        useState("");

    const [visibility, setVisibility] =
        useState<MeetingMinutesVisibility>(
            "ALL_MEMBERS",
        );

    const [dirty, setDirty] =
        useState(false);

    useEffect(() => {
        setContent(minutes?.content ?? "");

        setVisibility(
            minutes?.visibility ??
            "ALL_MEMBERS",
        );

        setDirty(false);
    }, [
        minutes?.id,
        minutes?.content,
        minutes?.visibility,
    ]);

    const meetingAllowsMinutes =
        [
            "IN_PROGRESS",
            "COMPLETED",
        ].includes(meeting.status);

    const editable =
        canManageMinutes &&
        meetingAllowsMinutes &&
        minutes?.status !== "PUBLISHED";

    const canPublish =
        canPublishMinutes &&
        meeting.status === "COMPLETED" &&
        minutes?.status === "DRAFT";

    async function save(
        event: FormEvent<HTMLFormElement>,
    ) {
        event.preventDefault();

        if (!editable) {
            return;
        }

        const success =
            await resource.mutate(() =>
                meetingOperationsService.saveMinutes(
                    meeting.id,
                    {
                        content:
                            content.trim() || null,

                        visibility,
                    },
                ),
            );

        if (success) {
            setDirty(false);
        }
    }

    async function publish() {
        if (!canPublish) {
            return;
        }

        if (dirty) {
            resource.setError(
                "Save your minutes before publication.",
            );

            return;
        }

        const hasWrittenMinutes =
            Boolean(minutes?.content?.trim());

        const hasOfficialDocument =
            minutes?.documents?.some(
                (document) =>
                    document.isCurrent &&
                    !document.removedAt &&
                    [
                        "OFFICIAL_MINUTES",
                        "SIGNED_MINUTES",
                    ].includes(
                        document.documentType,
                    ),
            );

        if (
            !hasWrittenMinutes &&
            !hasOfficialDocument
        ) {
            resource.setError(
                "Add written minutes or an official minutes document before publication.",
            );

            return;
        }

        if (
            !window.confirm(
                "Publish these minutes using the selected visibility? Written minutes will no longer be directly editable.",
            )
        ) {
            return;
        }

        await resource.mutate(() =>
            meetingOperationsService.publishMinutes(
                meeting.id,
            ),
        );
    }

    async function updateVisibility() {
        if (
            !minutes ||
            !canManageMinutes
        ) {
            return;
        }

        if (
            !window.confirm(
                "Change who can access these minutes?",
            )
        ) {
            return;
        }

        await resource.mutate(() =>
            meetingOperationsService.updateMinutesVisibility(
                meeting.id,
                visibility,
            ),
        );
    }

    if (resource.loading && !minutes) {
        return (
            <OperationEmpty>
                Loading minutes...
            </OperationEmpty>
        );
    }

    return (
        <div className="space-y-6">
            <OperationFeedback
                error={resource.error}
                message={resource.message}
            />

            {!meetingAllowsMinutes && !minutes ? (
                <OperationEmpty>
                    Minutes can be prepared once the
                    meeting has started.
                </OperationEmpty>
            ) : (
                <>
                    <div className="
                        flex flex-wrap items-center
                        justify-between gap-3
                    ">
                        <div>
                            <h3 className="
                                font-semibold
                                text-gray-800
                                dark:text-white/90
                            ">
                                Meeting Minutes
                            </h3>

                            {minutes?.publishedAt && (
                                <p className="
                                    mt-1 text-xs
                                    text-gray-500
                                ">
                                    Published:
                                    {" "}
                                    {formatMeetingDate(
                                        minutes.publishedAt,
                                        meeting.timezone,
                                    )}
                                </p>
                            )}
                        </div>

                        <span className={`
                            rounded-full px-3 py-1
                            text-xs font-medium
                            ${
                                minutes?.status === "PUBLISHED"
                                    ? "bg-green-50 text-green-600"
                                    : "bg-gray-100 text-gray-600"
                            }
                        `}>
                            {minutes?.status ?? "NOT PREPARED"}
                        </span>
                    </div>

                    <form
                        onSubmit={save}
                        className="space-y-4"
                    >
                        <OperationField label="Minutes Content">
                            <textarea
                                rows={14}
                                maxLength={200000}
                                className={meetingTextareaClass}
                                value={content}
                                readOnly={!editable}
                                disabled={resource.submitting}
                                placeholder={
                                    editable
                                        ? "Record discussions, decisions and meeting proceedings..."
                                        : "No written minutes available."
                                }
                                onChange={(event) => {
                                    setContent(
                                        event.target.value,
                                    );

                                    setDirty(true);
                                }}
                            />
                        </OperationField>

                        <OperationField label="Minutes Visibility">
                            <select
                                className={meetingInputClass}
                                value={visibility}
                                disabled={
                                    resource.submitting ||
                                    !canManageMinutes
                                }
                                onChange={(event) => {
                                    setVisibility(
                                        event.target.value as
                                            MeetingMinutesVisibility,
                                    );

                                    setDirty(true);
                                }}
                            >
                                {visibilityOptions.map(
                                    (option) => (
                                        <option
                                            key={option.value}
                                            value={option.value}
                                        >
                                            {option.label}
                                        </option>
                                    ),
                                )}
                            </select>
                        </OperationField>

                        <p className="
                            text-xs text-gray-500
                        ">
                            {
                                visibilityOptions.find(
                                    (option) =>
                                        option.value === visibility,
                                )?.description
                            }
                        </p>

                        <div className="
                            flex flex-wrap gap-3
                        ">
                            {editable && (
                                <OperationButton
                                    type="submit"
                                    disabled={resource.submitting}
                                >
                                    {minutes
                                        ? "Save Draft"
                                        : "Prepare Minutes"}
                                </OperationButton>
                            )}

                            {canPublish && (
                                <OperationButton
                                    disabled={
                                        resource.submitting ||
                                        dirty
                                    }
                                    onClick={() =>
                                        void publish()
                                    }
                                >
                                    Publish Minutes
                                </OperationButton>
                            )}

                            {minutes?.status === "PUBLISHED" &&
                                canManageMinutes && (
                                <OperationButton
                                    variant="secondary"
                                    disabled={
                                        resource.submitting ||
                                        visibility ===
                                            minutes.visibility
                                    }
                                    onClick={() =>
                                        void updateVisibility()
                                    }
                                >
                                    Update Visibility
                                </OperationButton>
                            )}
                        </div>
                    </form>

                    {minutes ? (
                        <MeetingMinutesDocumentsPanel
                            key={minutes.id}
                            meeting={meeting}
                            minutes={minutes}
                            canManageMinutes={
                                canManageMinutes
                            }
                            canPublishMinutes={
                                canPublishMinutes
                            }
                            onChanged={resource.refresh}
                        />
                    ) : (
                        <p className="
                            text-sm text-gray-500
                        ">
                            Prepare a minutes draft before
                            uploading official documents.
                            Written content is optional
                            when publishing an official
                            minutes document.
                        </p>
                    )}
                </>
            )}
        </div>
    );
}