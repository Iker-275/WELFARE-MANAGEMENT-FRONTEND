import {
    useEffect,
} from "react";

import {
    Link,
    useParams,
} from "react-router-dom";

import PageMeta
    from "../../components/common/PageMeta";
import MeetingWorkspace
    from "../../components/meetings/MeetingWorkspace";
import PageBreadcrumb
    from "../../components/common/PageBreadCrumb";

import ComponentCard
    from "../../components/common/ComponentCard";

import MeetingStatusBadge
    from "../../components/meetings/MeetingStatusBadge";

import MeetingLifecycleActions
    from "../../components/meetings/MeetingLifecycleActions";

import {
    useMeeting,
} from "../../hooks/useMeeting";

import {
    formatMeetingDate,
    getMeetingAudienceLabel,
    getMeetingModeLabel,
    getMeetingTypeLabel,
    getMeetingStatusLabel,
} from "../../utils/meetingUtils";
import { useAuth } from "../../hooks/useAuth";
import { usePermissions } from "../../hooks/usePermission";
import useAuthorization from "../../hooks/useAuthorization";

function Detail({
    label,
    value,
}: {
    label: string;
    value?: string | number | null;
}) {
    return (
        <div>
            <p className="
                text-xs font-medium
                text-gray-500
            ">
                {label}
            </p>

            <p className="
                mt-1 break-words text-sm
                font-medium text-gray-800
                dark:text-white/90
            ">
                {value ?? "—"}
            </p>
        </div>
    );
}

export default function MeetingDetailsPage() {
    const { meetingId } = useParams();
    const {
        hasPermission,
        loading: permissionsLoading,
        error: permissionsError,
        refreshPermissions,
    } = useAuthorization();


    const {
        selectedMeeting: meeting,

        history,

        detailsLoading,
        historyLoading,

        error,
        message,

        fetchMeeting,
        fetchHistory,
        clearSelectedMeeting,
    } = useMeeting();

    useEffect(() => {
        if (meetingId) {
            void fetchMeeting(meetingId);

            void fetchHistory(meetingId);
        }

        return clearSelectedMeeting;
    }, [
        meetingId,
        fetchMeeting,
        fetchHistory,
        clearSelectedMeeting,
    ]);

    if (detailsLoading) {
        return (
            <p className="
                py-10 text-center
                text-sm text-gray-500
            ">
                Loading meeting...
            </p>
        );
    }

    if (
        !meeting ||
        meeting.id !== meetingId
    ) {
        return (
            <div className="space-y-4">
                <p className="text-sm text-gray-500">
                    {error || "Meeting not found."}
                </p>

                <Link
                    to="/meetings"
                    className="text-sm text-brand-500"
                >
                    Return to meetings
                </Link>
            </div>
        );
    }

    return (
        <>
            <PageMeta
                title={meeting.title}
                description="Meeting details and management"
            />

            <PageBreadcrumb
                pageTitle="Meeting Details"
            />

            <div className="space-y-6">
                <Link
                    to="/meetings"
                    className="
                        text-sm font-medium
                        text-brand-500
                    "
                >
                    ← Back to Meetings
                </Link>

                {error && (
                    <div
                        role="alert"
                        className="
                            rounded-lg bg-red-50
                            p-4 text-sm text-red-600
                            dark:bg-red-500/10
                        "
                    >
                        {error}
                    </div>
                )}

                {message && (
                    <div
                        role="status"
                        className="
                            rounded-lg bg-green-50
                            p-4 text-sm text-green-700
                            dark:bg-green-500/10
                        "
                    >
                        {message}
                    </div>
                )}

                <ComponentCard title="Meeting Overview">
                    <div className="
                        flex flex-wrap items-start
                        justify-between gap-4
                    ">
                        <div>
                            <h2 className="
                                text-xl font-semibold
                                text-gray-800
                                dark:text-white/90
                            ">
                                {meeting.title}
                            </h2>

                            <p className="
                                mt-1 text-sm
                                text-gray-500
                            ">
                                {meeting.meetingNumber}
                            </p>
                        </div>

                        <MeetingStatusBadge
                            status={meeting.status}
                        />
                    </div>

                    {meeting.description && (
                        <p className="
                            mt-4 whitespace-pre-wrap
                            text-sm text-gray-600
                            dark:text-gray-300
                        ">
                            {meeting.description}
                        </p>
                    )}

                    <div className="
                        mt-6 grid gap-5
                        sm:grid-cols-2
                        xl:grid-cols-3
                    ">
                        <Detail
                            label="Meeting Type"
                            value={getMeetingTypeLabel(
                                meeting.type,
                            )}
                        />

                        <Detail
                            label="Meeting Mode"
                            value={getMeetingModeLabel(
                                meeting.mode,
                            )}
                        />

                        <Detail
                            label="Timezone"
                            value={meeting.timezone}
                        />

                        <Detail
                            label="Scheduled Start"
                            value={formatMeetingDate(
                                meeting.scheduledStartAt,
                                meeting.timezone,
                            )}
                        />

                        <Detail
                            label="Scheduled End"
                            value={formatMeetingDate(
                                meeting.scheduledEndAt,
                                meeting.timezone,
                            )}
                        />

                        <Detail
                            label="Venue"
                            value={meeting.venue}
                        />

                        <Detail
                            label="Actual Start"
                            value={formatMeetingDate(
                                meeting.actualStartAt,
                                meeting.timezone,
                            )}
                        />

                        <Detail
                            label="Actual End"
                            value={formatMeetingDate(
                                meeting.actualEndAt,
                                meeting.timezone,
                            )}
                        />

                        <Detail
                            label="Created By"
                            value={
                                meeting.createdBy
                                    ? [
                                        meeting.createdBy.firstName,
                                        meeting.createdBy.lastName,
                                    ]
                                        .filter(Boolean)
                                        .join(" ")
                                    : "—"
                            }
                        />
                    </div>

                    {meeting.virtualMeetingUrl &&
                        meeting.virtualMeetingUrl
                            .startsWith("https://") && (
                            <a
                                href={meeting.virtualMeetingUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="
                                mt-5 inline-block
                                text-sm font-medium
                                text-brand-500
                            "
                            >
                                Open Virtual Meeting
                            </a>
                        )}

                    {meeting.status === "CANCELLED" && (
                        <div className="
                            mt-5 rounded-lg
                            bg-red-50 p-4
                            dark:bg-red-500/10
                        ">
                            <Detail
                                label="Cancellation Reason"
                                value={
                                    meeting.cancellationReason
                                }
                            />

                            <div className="mt-3">
                                <Detail
                                    label="Cancelled At"
                                    value={formatMeetingDate(
                                        meeting.cancelledAt,
                                        meeting.timezone,
                                    )}
                                />
                            </div>
                        </div>
                    )}
                </ComponentCard>

                <ComponentCard title="Meeting Actions">
                    <MeetingLifecycleActions
                        key={meeting.id}
                        meeting={meeting}
                    />
                </ComponentCard>

                <ComponentCard title="Audience and Quorum">
                    <div className="
                        grid gap-4
                        sm:grid-cols-2
                        xl:grid-cols-3
                    ">
                        <Detail
                            label="Eligible Members"
                            value={
                                meeting.eligibleMemberCount
                            }
                        />

                        <Detail
                            label="Required Quorum"
                            value={
                                meeting.requiredQuorumCount
                            }
                        />

                        <Detail
                            label="Participants"
                            value={
                                meeting._count?.participants
                            }
                        />
                    </div>

                    <div className="
                        mt-5 flex flex-wrap gap-2
                    ">
                        {(meeting.audiences ?? []).map(
                            (audience) => (
                                <span
                                    key={audience.id}
                                    className="
                                        rounded-lg
                                        bg-gray-100
                                        px-3 py-2
                                        text-sm
                                        text-gray-700
                                        dark:bg-gray-800
                                        dark:text-gray-300
                                    "
                                >
                                    {getMeetingAudienceLabel(
                                        audience,
                                    )}
                                </span>
                            ),
                        )}
                    </div>
                </ComponentCard>

                <ComponentCard title="Meeting Operations">
                    {permissionsLoading ? (
                        <p className="text-sm text-gray-500">
                            Loading meeting permissions...
                        </p>
                    ) : permissionsError ? (
                        <div className="space-y-3">
                            <p className="text-sm text-red-600">
                                {permissionsError}
                            </p>

                            <button
                                type="button"
                                onClick={refreshPermissions}
                                className="
                    rounded-lg border
                    border-gray-300 px-4 py-2
                    text-sm font-medium
                    dark:border-gray-700
                    dark:text-gray-300
                "
                            >
                                Retry
                            </button>
                        </div>
                    ) : (
                        <MeetingWorkspace
                            key={meeting.id}
                            meeting={meeting}
                            hasPermission={hasPermission}
                        />
                    )}
                </ComponentCard>

                <ComponentCard title="Meeting History">
                    {historyLoading ? (
                        <p className="text-sm text-gray-500">
                            Loading history...
                        </p>
                    ) : history.length === 0 ? (
                        <p className="text-sm text-gray-500">
                            No history available.
                        </p>
                    ) : (
                        <div className="space-y-4">
                            {history.map((item) => (
                                <div
                                    key={item.id}
                                    className="
                                        border-l-2
                                        border-gray-200
                                        pl-4
                                        dark:border-gray-700
                                    "
                                >
                                    <p className="
                                        text-sm font-medium
                                        text-gray-800
                                        dark:text-white/90
                                    ">
                                        {item.previousStatus
                                            ? `${getMeetingStatusLabel(
                                                item.previousStatus,
                                            )} → `
                                            : ""}

                                        {getMeetingStatusLabel(
                                            item.newStatus,
                                        )}
                                    </p>

                                    <p className="
                                        mt-1 text-xs
                                        text-gray-500
                                    ">
                                        {formatMeetingDate(
                                            item.createdAt,
                                            meeting.timezone,
                                        )}
                                    </p>

                                    {item.reason && (
                                        <p className="
                                            mt-2 text-sm
                                            text-gray-600
                                            dark:text-gray-300
                                        ">
                                            {item.reason}
                                        </p>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}
                </ComponentCard>
            </div>
        </>
    );
}