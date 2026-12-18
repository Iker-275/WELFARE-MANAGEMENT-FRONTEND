import type {
    Meeting,
    MeetingAgendaItem,
    MeetingAttendanceStatus,
    MeetingInvitationStatus,
    MeetingPaginatedData,
    MeetingMinutesVisibility,
} from "./MeetingType";

import type {
    MeetingMinutesDocument,
} from "./MeetingOperationsType";

export type MemberMeeting = Pick<
    Meeting,
    | "id"
    | "meetingNumber"
    | "title"
    | "description"
    | "type"
    | "mode"
    | "status"
    | "scheduledStartAt"
    | "scheduledEndAt"
    | "actualStartAt"
    | "actualEndAt"
    | "timezone"
    | "venue"
    | "virtualMeetingUrl"
    | "cancellationReason"
> & {
    agendaItems?: MeetingAgendaItem[];
};

export interface MemberMeetingParticipation {
    id: string;

    invitationStatus: MeetingInvitationStatus;
    attendanceStatus: MeetingAttendanceStatus;

    invitedAt: string;
    respondedAt: string | null;

    responseComment: string | null;

    checkedInAt: string | null;
    checkedOutAt: string | null;

    meeting: MemberMeeting;
}

export type MemberMeetingList =
    MeetingPaginatedData<MemberMeetingParticipation>;

export type MemberMinutesMeeting = Pick<
    MemberMeeting,
    | "id"
    | "meetingNumber"
    | "title"
    | "type"
    | "mode"
    | "status"
    | "scheduledStartAt"
    | "scheduledEndAt"
    | "actualStartAt"
    | "actualEndAt"
    | "timezone"
>;

export type MemberMinutesDocument = Pick<
    MeetingMinutesDocument,
    | "id"
    | "title"
    | "description"
    | "documentType"
    | "version"
    | "createdAt"
    | "file"
>;

export interface MemberMeetingMinutes {
    id: string;
    meetingId: string;

    content: string | null;

    status: "PUBLISHED";
    visibility: MeetingMinutesVisibility;

    publishedAt: string;
    updatedAt: string;

    meeting: MemberMinutesMeeting;
    documents: MemberMinutesDocument[];
}

export type MemberMinutesList =
    MeetingPaginatedData<MemberMeetingMinutes>;