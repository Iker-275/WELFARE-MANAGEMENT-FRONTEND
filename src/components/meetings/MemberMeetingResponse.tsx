import {
    useEffect,
    useState,
} from "react";

import type {
    MemberMeetingParticipation,
} from "../../types/MemberMeetingType";

import type {
    MeetingInvitationResponseDto,
} from "../../types/MeetingType";

import {
    MemberMeetingPanel,
    MemberMeetingBadge,
    formatMemberMeetingDate,
    memberInputClass,
    memberPrimaryButtonClass,
    memberButtonClass,
} from "./MemberMeetingUI";

interface Props {
    participation: MemberMeetingParticipation;

    submitting: boolean;

    onRespond: (
        payload: MeetingInvitationResponseDto,
    ) => Promise<boolean>;
}

export default function MemberMeetingResponse({
    participation,
    submitting,
    onRespond,
}: Props) {
    const [comment, setComment] = useState(
        participation.responseComment ?? "",
    );

    useEffect(() => {
        setComment(
            participation.responseComment ?? "",
        );
    }, [
        participation.id,
        participation.responseComment,
    ]);

    const { meeting } = participation;

    const canRespond =
        meeting.status === "SCHEDULED" &&
        Date.now() <
            new Date(
                meeting.scheduledStartAt,
            ).getTime();

    const respond = async (
        invitationStatus: "ACCEPTED" | "DECLINED",
    ) => {
        if (!canRespond || submitting) {
            return;
        }

        await onRespond({
            invitationStatus,
            comment: comment.trim() || null,
        });
    };

    return (
        <MemberMeetingPanel title="Your invitation">
            <div className="space-y-4">
                <MemberMeetingBadge
                    value={participation.invitationStatus}
                />

                {participation.respondedAt && (
                    <p className="text-sm text-gray-500">
                        Responded on{" "}
                        {formatMemberMeetingDate(
                            participation.respondedAt,
                            meeting.timezone,
                        )}
                    </p>
                )}

                {canRespond ? (
                    <>
                        <label className="
                            block text-sm font-medium
                            text-gray-700 dark:text-gray-300
                        ">
                            Response comment (optional)

                            <textarea
                                value={comment}
                                maxLength={1000}
                                rows={3}
                                disabled={submitting}
                                className={`
                                    ${memberInputClass}
                                    mt-2
                                `}
                                placeholder="Add a comment..."
                                onChange={(event) =>
                                    setComment(
                                        event.target.value,
                                    )
                                }
                            />
                        </label>

                        <div className="flex flex-wrap gap-3">
                            <button
                                type="button"
                                disabled={submitting}
                                className={memberPrimaryButtonClass}
                                onClick={() =>
                                    void respond("ACCEPTED")
                                }
                            >
                                Accept invitation
                            </button>

                            <button
                                type="button"
                                disabled={submitting}
                                className={memberButtonClass}
                                onClick={() =>
                                    void respond("DECLINED")
                                }
                            >
                                Decline invitation
                            </button>
                        </div>
                    </>
                ) : (
                    <div className="space-y-2">
                        <p className="text-sm text-gray-500">
                            Invitation responses are closed.
                        </p>

                        {participation.responseComment && (
                            <p className="
                                whitespace-pre-wrap text-sm
                                text-gray-700 dark:text-gray-300
                            ">
                                {participation.responseComment}
                            </p>
                        )}
                    </div>
                )}
            </div>
        </MemberMeetingPanel>
    );
}