import {
    useEffect,
} from "react";

import {
    Link,
    useNavigate,
    useParams,
} from "react-router-dom";

import PageMeta
    from "../../components/common/PageMeta";

import PageBreadcrumb
    from "../../components/common/PageBreadCrumb";

import ComponentCard
    from "../../components/common/ComponentCard";

import MeetingForm
    from "../../components/meetings/MeetingForm";

import {
    useMeeting,
} from "../../hooks/useMeeting";

import {
    meetingToUpdateDto,
} from "../../utils/meetingUtils";

import type {
    CreateMeetingDto,
} from "../../types/MeetingType";

export default function UpdateMeetingPage() {
    const { meetingId } = useParams();

    const navigate = useNavigate();

    const {
        selectedMeeting,
        detailsLoading,
        submitting,
        error,

        fetchMeeting,
        updateMeeting,
        clearSelectedMeeting,
        clearMessage,
    } = useMeeting();

    useEffect(() => {
        clearMessage();

        if (meetingId) {
            void fetchMeeting(meetingId);
        }

        return clearSelectedMeeting;
    }, [
        meetingId,
        fetchMeeting,
        clearSelectedMeeting,
        clearMessage,
    ]);

    async function handleSubmit(
        payload: CreateMeetingDto,
    ) {
        if (!meetingId) {
            return;
        }

        const result =
            await updateMeeting(
                meetingId,
                payload,
            );

        if (result) {
            navigate(
                `/meetings/${result.id}`,
                {
                    replace: true,
                },
            );
        }
    }

    return (
        <>
            <PageMeta
                title="Update Meeting"
                description="Update a draft meeting"
            />

            <PageBreadcrumb
                pageTitle="Update Meeting"
            />

            {error && (
                <p
                    role="alert"
                    className="
                        mb-4 rounded-lg bg-red-50
                        p-4 text-sm text-red-600
                    "
                >
                    {error}
                </p>
            )}

            {detailsLoading ? (
                <p className="
                    py-10 text-center
                    text-sm text-gray-500
                ">
                    Loading meeting...
                </p>
            ) : !selectedMeeting ||
                selectedMeeting.id !== meetingId ? (
                <p className="text-sm text-gray-500">
                    Meeting not found.
                </p>
            ) : selectedMeeting.status !== "DRAFT" ? (
                <ComponentCard title="Meeting Cannot Be Edited">
                    <p className="text-sm text-gray-500">
                        Only draft meetings can be
                        edited directly. Scheduled
                        meetings must be rescheduled.
                    </p>

                    <Link
                        to={`/meetings/${meetingId}`}
                        className="
                            mt-4 inline-block
                            text-sm text-brand-500
                        "
                    >
                        Return to meeting
                    </Link>
                </ComponentCard>
            ) : (
                <ComponentCard title="Meeting Information">
                    <MeetingForm
                        key={selectedMeeting.id}
                        initialValue={
                            meetingToUpdateDto(
                                selectedMeeting,
                            )
                        }
                        submitting={submitting}
                        submitLabel="Save Changes"
                        onSubmit={handleSubmit}
                    />
                </ComponentCard>
            )}
        </>
    );
}