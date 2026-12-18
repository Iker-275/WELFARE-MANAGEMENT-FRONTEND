export type MeetingStatus =
    | "DRAFT"
    | "SCHEDULED"
    | "IN_PROGRESS"
    | "COMPLETED"
    | "CANCELLED";

export type MeetingType =
    | "ANNUAL_GENERAL"
    | "SPECIAL_GENERAL"
    | "COMMITTEE"
    | "ORDINARY"
    | "OTHER";

export type MeetingMode =
    | "PHYSICAL"
    | "VIRTUAL"
    | "HYBRID";

export type MeetingAudienceType =
    | "GLOBAL"
    | "REGION"
    | "BRANCH"
    | "CHAPTER"
    | "GROUP"
    | "MEMBER";

export type MeetingQuorumType =
    | "NONE"
    | "FIXED_COUNT"
    | "PERCENTAGE";

export type MeetingInvitationStatus =
    | "PENDING"
    | "ACCEPTED"
    | "DECLINED";

export type MeetingAttendanceStatus =
    | "NOT_RECORDED"
    | "PRESENT"
    | "ABSENT"
    | "EXCUSED";

export type MeetingMinutesStatus =
    | "DRAFT"
    | "PUBLISHED";

export type MeetingMinutesVisibility =
    | "ALL_MEMBERS"
    | "MEETING_AUDIENCE"
    | "ADMIN_ONLY";

export type MeetingResolutionStatus =
    | "PROPOSED"
    | "ADOPTED"
    | "REJECTED"
    | "DEFERRED";

export interface MeetingNamedEntity {
    id: string;
    name: string;
}

export interface MeetingUser {
    id: string;
    firstName: string | null;
    lastName: string | null;
}

export interface MeetingMember {
    id: string;
    membershipNumber: string;
    status: string;

    firstName?: string | null;
    lastName?: string | null;
    fullName?: string | null;

    profile?: {
        firstName: string | null;
        lastName: string | null;
    } | null;

    user?: MeetingUser | null;

    region?: MeetingNamedEntity | null;
}

export interface MeetingAudienceInput {
    type: MeetingAudienceType;

    regionId?: string;
    branchId?: string;
    chapterId?: string;
    groupId?: string;
    memberId?: string;
}

export interface MeetingAudience
    extends MeetingAudienceInput {
    id: string;
    meetingId: string;

    scopeKey: string;

    region?: MeetingNamedEntity | null;
    branch?: MeetingNamedEntity | null;
    chapter?: MeetingNamedEntity | null;
    group?: MeetingNamedEntity | null;
    member?: MeetingMember | null;
}

export interface MeetingAgendaItem {
    id: string;
    meetingId: string;
    title: string;
    description: string | null;
    itemOrder: number;
    durationMinutes: number | null;
    createdAt: string;
    updatedAt: string;
}

export interface Meeting {
    id: string;
    meetingNumber: string;

    title: string;
    description: string | null;

    type: MeetingType;
    mode: MeetingMode;
    status: MeetingStatus;

    scheduledStartAt: string;
    scheduledEndAt: string | null;

    actualStartAt: string | null;
    actualEndAt: string | null;

    timezone: string;

    venue: string | null;
    virtualMeetingUrl: string | null;

    quorumType: MeetingQuorumType;
    quorumValue: number | null;

    eligibleMemberCount: number | null;
    requiredQuorumCount: number | null;

    cancelledAt: string | null;
    cancellationReason: string | null;

    createdById: string;
    updatedById: string | null;
    cancelledById: string | null;

    createdAt: string;
    updatedAt: string;

    createdBy?: MeetingUser | null;

    audiences?: MeetingAudience[];

    agendaItems?: MeetingAgendaItem[];

    _count?: {
        participants: number;
        attachments: number;
        resolutions: number;
    };
}

export interface CreateMeetingDto {
    title: string;

    description?: string | null;

    type: MeetingType;
    mode: MeetingMode;

    scheduledStartAt: string;
    scheduledEndAt?: string | null;

    timezone: string;

    venue?: string | null;
    virtualMeetingUrl?: string | null;

    quorumType: MeetingQuorumType;
    quorumValue?: number | null;

    audiences: MeetingAudienceInput[];
}

export type UpdateMeetingDto =
    Partial<CreateMeetingDto>;

export interface RescheduleMeetingDto {
    scheduledStartAt?: string;
    scheduledEndAt?: string | null;

    timezone?: string;
    mode?: MeetingMode;

    venue?: string | null;
    virtualMeetingUrl?: string | null;

    reason: string;
}

export interface CancelMeetingDto {
    reason: string;
}

export interface MeetingFilters {
    page?: number;
    limit?: number;

    search?: string;

    status?: MeetingStatus;
    type?: MeetingType;

    from?: string;
    to?: string;
}

export interface MeetingPagination {
    page: number;
    limit: number;
    total: number;
    totalPages: number;

    hasNext: boolean;
    hasPrevious: boolean;
}

export interface MeetingResponse<T> {
    success: boolean;
    message: string;
    data: T;
}



export interface MeetingStatusHistory {
    id: string;
    meetingId: string;

    previousStatus: MeetingStatus | null;
    newStatus: MeetingStatus;

    changedById: string;

    reason: string | null;

    createdAt: string;

    changedBy?: MeetingUser | null;
}

export interface MeetingParticipant {
    id: string;
    meetingId: string;
    memberId: string;

    invitationStatus: MeetingInvitationStatus;
    attendanceStatus: MeetingAttendanceStatus;

    invitedAt: string;
    respondedAt: string | null;

    responseComment: string | null;

    checkedInAt: string | null;
    checkedOutAt: string | null;

    attendanceMarkedAt: string | null;
    attendanceComment: string | null;

    member: MeetingMember;
}

export interface MeetingParticipantFilters {
    page?: number;
    limit?: number;

    invitationStatus?: MeetingInvitationStatus;
    attendanceStatus?: MeetingAttendanceStatus;
}

export interface MeetingPaginatedData<T>
    extends MeetingPagination {
    data: T[];
}

export type MeetingListData =
    MeetingPaginatedData<Meeting>;

export type MeetingParticipantListData =
    MeetingPaginatedData<MeetingParticipant>;

export interface MeetingAttendanceDto {
    memberId: string;

    attendanceStatus: MeetingAttendanceStatus;

    comment?: string | null;
}

export interface MeetingInvitationResponseDto {
    invitationStatus: "ACCEPTED" | "DECLINED";
    comment?: string | null;
}