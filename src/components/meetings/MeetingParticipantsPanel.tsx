import {
    useCallback,
    useState,
} from "react";

import meetingService
    from "../../api/MeetingApi";

import meetingOperationsService
    from "../../api/MeetingOperationsApi";

import {
    useMeetingResource,
} from "../../hooks/useMeetingResource";

import {
    MEETING_ATTENDANCE_OPTIONS,
    MEETING_INVITATION_OPTIONS,
} from "../../constants/meetingConstants";

import {
    formatMeetingDate,
    getMeetingMemberName,
} from "../../utils/meetingUtils";

import type {
    Meeting,
    MeetingAttendanceStatus,
    MeetingInvitationStatus,
    MeetingParticipantFilters,
    MeetingAttendanceDto,
} from "../../types/MeetingType";

import MeetingQuorumCard
    from "./MeetingQuorumCard";

import {
    OperationButton,
    OperationFeedback,
    OperationEmpty,
    meetingInputClass,
    meetingTableHeaderClass,
    meetingTableCellClass,
} from "./MeetingOperationUI";

interface Props {
    meeting: Meeting;
    canManageAttendance: boolean;
}

export default function MeetingParticipantsPanel({
    meeting,
    canManageAttendance,
}: Props) {
    const [filters, setFilters] =
        useState<MeetingParticipantFilters>({
            page: 1,
            limit: 20,
        });

    const [changes, setChanges] =
        useState<Record<string, MeetingAttendanceDto>>(
            {},
        );

    const loadParticipants = useCallback(
        () =>
            meetingService.getParticipants(
                meeting.id,
                filters,
            ),
        [meeting.id, filters],
    );

    const loadQuorum = useCallback(
        () =>
            meetingOperationsService.getQuorum(
                meeting.id,
            ),
        [meeting.id],
    );

    const participants =
        useMeetingResource(loadParticipants);

    const quorum =
        useMeetingResource(loadQuorum);

    const editable =
        canManageAttendance &&
        meeting.status === "IN_PROGRESS";

    const rows =
        participants.data?.data ?? [];

    const pagination =
        participants.data;

    const pendingCount =
        Object.keys(changes).length;

    function updateFilters(
        value: Partial<MeetingParticipantFilters>,
    ) {
        if (
            pendingCount &&
            !window.confirm(
                "Discard unsaved attendance changes?",
            )
        ) {
            return;
        }

        setChanges({});

        setFilters((previous) => ({
            ...previous,
            page: 1,
            ...value,
        }));
    }

    function changeAttendance(
        memberId: string,
        status: MeetingAttendanceStatus,
        comment?: string | null,
    ) {
        setChanges((previous) => ({
            ...previous,

            [memberId]: {
                memberId,
                attendanceStatus: status,
                comment: comment ?? null,
            },
        }));
    }

    async function execute(
        operation: () => Promise<{
            success: boolean;
            message?: string;
        }>,
    ) {
        const success =
            await participants.mutate(
                operation,
            );

        if (success) {
            setChanges({});

            await quorum.refresh();
        }
    }

    async function saveAttendance() {
        const records =
            Object.values(changes);

        if (!records.length) {
            return;
        }

        if (records.length > 500) {
            participants.setError(
                "A maximum of 500 records can be saved at once.",
            );

            return;
        }

        await execute(() =>
            meetingService.recordBulkAttendance(
                meeting.id,
                records,
            ),
        );
    }

    async function markRemainingAbsent() {
        if (pendingCount) {
            participants.setError(
                "Save or discard attendance changes first.",
            );

            return;
        }

        if (
            !window.confirm(
                "Mark every remaining unrecorded participant absent?",
            )
        ) {
            return;
        }

        await execute(() =>
            meetingService.markRemainingAbsent(
                meeting.id,
            ),
        );
    }

    async function checkout(memberId: string) {
        if (pendingCount) {
            participants.setError(
                "Save attendance changes before checkout.",
            );

            return;
        }

        if (
            !window.confirm(
                "Record checkout for this participant?",
            )
        ) {
            return;
        }

        await execute(() =>
            meetingService.checkout(
                meeting.id,
                memberId,
            ),
        );
    }

    return (
        <div className="space-y-6">
            <OperationFeedback
                error={
                    participants.error ||
                    quorum.error
                }
                message={participants.message}
            />

            <MeetingQuorumCard
                quorum={quorum.data}
                loading={quorum.loading}
            />

            <div className="
                grid gap-3 md:grid-cols-2
            ">
                <select
                    aria-label="Invitation status"
                    className={meetingInputClass}
                    value={
                        filters.invitationStatus ?? ""
                    }
                    disabled={participants.submitting}
                    onChange={(event) =>
                        updateFilters({
                            invitationStatus:
                                (
                                    event.target.value as
                                        MeetingInvitationStatus
                                ) || undefined,
                        })
                    }
                >
                    <option value="">
                        All Invitation Statuses
                    </option>

                    {MEETING_INVITATION_OPTIONS.map(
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

                <select
                    aria-label="Attendance status"
                    className={meetingInputClass}
                    value={
                        filters.attendanceStatus ?? ""
                    }
                    disabled={participants.submitting}
                    onChange={(event) =>
                        updateFilters({
                            attendanceStatus:
                                (
                                    event.target.value as
                                        MeetingAttendanceStatus
                                ) || undefined,
                        })
                    }
                >
                    <option value="">
                        All Attendance Statuses
                    </option>

                    {MEETING_ATTENDANCE_OPTIONS.map(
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
            </div>

            {editable && (
                <div className="
                    flex flex-wrap items-center gap-3
                ">
                    <OperationButton
                        disabled={
                            participants.submitting ||
                            participants.loading ||
                            pendingCount === 0
                        }
                        onClick={() =>
                            void saveAttendance()
                        }
                    >
                        Save Attendance ({pendingCount})
                    </OperationButton>

                    <OperationButton
                        variant="secondary"
                        disabled={
                            participants.submitting ||
                            pendingCount === 0
                        }
                        onClick={() =>
                            setChanges({})
                        }
                    >
                        Discard Changes
                    </OperationButton>

                    <OperationButton
                        variant="danger"
                        disabled={
                            participants.submitting ||
                            participants.loading ||
                            quorum.data?.notRecordedCount === 0
                        }
                        onClick={() =>
                            void markRemainingAbsent()
                        }
                    >
                        Mark Remaining Absent
                    </OperationButton>
                </div>
            )}

            {participants.loading ? (
                <OperationEmpty>
                    Loading participants...
                </OperationEmpty>
            ) : !rows.length ? (
                <OperationEmpty>
                    No participants found.
                </OperationEmpty>
            ) : (
                <div className="
                    overflow-x-auto rounded-xl
                    border border-gray-200
                    dark:border-gray-800
                ">
                    <table className="w-full">
                        <thead className="
                            bg-gray-50 dark:bg-gray-900
                        ">
                            <tr>
                                {[
                                    "Member",
                                    "Invitation",
                                    "Attendance",
                                    "Check-in",
                                    "Checkout",
                                    "Comment",
                                    "Actions",
                                ].map((heading) => (
                                    <th
                                        key={heading}
                                        className={
                                            meetingTableHeaderClass
                                        }
                                    >
                                        {heading}
                                    </th>
                                ))}
                            </tr>
                        </thead>

                        <tbody className="
                            divide-y divide-gray-100
                            dark:divide-gray-800
                        ">
                            {rows.map((participant) => {
                                const change =
                                    changes[
                                        participant.memberId
                                    ];

                                const status =
                                    change?.attendanceStatus ??
                                    participant.attendanceStatus;

                                const comment =
                                    change
                                        ? change.comment ?? ""
                                        : participant.attendanceComment ?? "";

                                return (
                                    <tr key={participant.id}>
                                        <td className={
                                            meetingTableCellClass
                                        }>
                                            <p className="
                                                font-medium
                                            ">
                                                {getMeetingMemberName(
                                                    participant.member,
                                                )}
                                            </p>

                                            <p className="
                                                mt-1 text-xs
                                                text-gray-500
                                            ">
                                                {
                                                    participant.member
                                                        .membershipNumber
                                                }
                                            </p>
                                        </td>

                                        <td className={
                                            meetingTableCellClass
                                        }>
                                            {
                                                MEETING_INVITATION_OPTIONS.find(
                                                    (option) =>
                                                        option.value ===
                                                        participant.invitationStatus,
                                                )?.label ??
                                                participant.invitationStatus
                                            }
                                        </td>

                                        <td className={
                                            meetingTableCellClass
                                        }>
                                            {editable ? (
                                                <select
                                                    aria-label="Attendance"
                                                    className={
                                                        meetingInputClass
                                                    }
                                                    value={status}
                                                    disabled={
                                                        participants.submitting
                                                    }
                                                    onChange={(event) =>
                                                        changeAttendance(
                                                            participant.memberId,
                                                            event.target.value as
                                                                MeetingAttendanceStatus,
                                                            comment,
                                                        )
                                                    }
                                                >
                                                    {MEETING_ATTENDANCE_OPTIONS.map(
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
                                            ) : (
                                                MEETING_ATTENDANCE_OPTIONS.find(
                                                    (option) =>
                                                        option.value === status,
                                                )?.label ?? status
                                            )}
                                        </td>

                                        <td className={
                                            meetingTableCellClass
                                        }>
                                            {formatMeetingDate(
                                                participant.checkedInAt,
                                                meeting.timezone,
                                            )}
                                        </td>

                                        <td className={
                                            meetingTableCellClass
                                        }>
                                            {formatMeetingDate(
                                                participant.checkedOutAt,
                                                meeting.timezone,
                                            )}
                                        </td>

                                        <td className={
                                            meetingTableCellClass
                                        }>
                                            {editable ? (
                                                <input
                                                    aria-label="Attendance comment"
                                                    className={
                                                        meetingInputClass
                                                    }
                                                    value={comment}
                                                    disabled={
                                                        participants.submitting
                                                    }
                                                    placeholder="Optional comment"
                                                    onChange={(event) =>
                                                        changeAttendance(
                                                            participant.memberId,
                                                            status,
                                                            event.target.value,
                                                        )
                                                    }
                                                />
                                            ) : (
                                                comment || "—"
                                            )}
                                        </td>

                                        <td className={
                                            meetingTableCellClass
                                        }>
                                            {editable &&
                                                participant.attendanceStatus ===
                                                    "PRESENT" &&
                                                participant.checkedInAt &&
                                                !participant.checkedOutAt && (
                                                <OperationButton
                                                    variant="secondary"
                                                    disabled={
                                                        participants.submitting ||
                                                        pendingCount > 0
                                                    }
                                                    onClick={() =>
                                                        void checkout(
                                                            participant.memberId,
                                                        )
                                                    }
                                                >
                                                    Checkout
                                                </OperationButton>
                                            )}
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            )}

            {pagination && (
                <div className="
                    flex flex-wrap items-center
                    justify-between gap-3
                ">
                    <p className="
                        text-sm text-gray-500
                    ">
                        {pagination.total} participants
                    </p>

                    <div className="
                        flex items-center gap-3
                    ">
                        <OperationButton
                            variant="secondary"
                            disabled={
                                participants.loading ||
                                participants.submitting ||
                                !pagination.hasPrevious
                            }
                            onClick={() =>
                                updateFilters({
                                    page: pagination.page - 1,
                                })
                            }
                        >
                            Previous
                        </OperationButton>

                        <span className="
                            text-sm text-gray-500
                        ">
                            {pagination.page} / {
                                Math.max(
                                    pagination.totalPages,
                                    1,
                                )
                            }
                        </span>

                        <OperationButton
                            variant="secondary"
                            disabled={
                                participants.loading ||
                                participants.submitting ||
                                !pagination.hasNext
                            }
                            onClick={() =>
                                updateFilters({
                                    page: pagination.page + 1,
                                })
                            }
                        >
                            Next
                        </OperationButton>
                    </div>
                </div>
            )}
        </div>
    );
}