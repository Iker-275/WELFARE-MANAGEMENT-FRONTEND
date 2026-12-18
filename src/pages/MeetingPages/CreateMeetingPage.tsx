import {
    useEffect,
} from "react";

import {
    useNavigate,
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

import type {
    CreateMeetingDto,
} from "../../types/MeetingType";

export default function CreateMeetingPage() {
    const navigate = useNavigate();

    const {
        createMeeting,
        submitting,
        error,
        clearMessage,
    } = useMeeting();

    useEffect(() => {
        clearMessage();
    }, [clearMessage]);

    async function handleSubmit(
        payload: CreateMeetingDto,
    ) {
        const meeting =
            await createMeeting(payload);

        if (meeting) {
            navigate(
                `/meetings/${meeting.id}`,
                {
                    replace: true,
                },
            );
        }
    }

    return (
        <>
            <PageMeta
                title="Create Meeting"
                description="Create an association meeting"
            />

            <PageBreadcrumb
                pageTitle="Create Meeting"
            />

            <div className="space-y-5">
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

                <ComponentCard title="Meeting Information">
                    <p className="
                        mb-5 text-sm text-gray-500
                    ">
                        New meetings are created as
                        drafts. You can review and
                        schedule the meeting after
                        saving it.
                    </p>

                    <MeetingForm
                        submitting={submitting}
                        onSubmit={handleSubmit}
                    />
                </ComponentCard>
            </div>
        </>
    );
}