import type {
    MeetingAgendaItem,
    MeetingQuorumType,
    MeetingResolutionStatus,
    MeetingMinutesStatus,
    MeetingMinutesVisibility,
    MeetingPaginatedData,
    MeetingUser,
} from "./MeetingType";

export interface MeetingQuorum {
    meetingId: string;

    quorumType: MeetingQuorumType;
    quorumValue: number | null;

    eligibleMemberCount: number | null;
    requiredQuorumCount: number | null;

    presentCount: number;
    absentCount: number;
    excusedCount: number;
    notRecordedCount: number;

    attendancePercentage: number | null;

    quorumMet: boolean | null;

    additionalMembersRequired: number | null;
}

export interface MeetingAgendaDto {
    title: string;
    description?: string | null;
    durationMinutes?: number | null;
}

export interface MeetingResolution {
    id: string;
    meetingId: string;

    agendaItemId: string | null;

    title: string;
    description: string;

    status: MeetingResolutionStatus;

    decidedAt: string | null;

    createdAt: string;
    updatedAt: string;

    agendaItem?: MeetingAgendaItem | null;
}

export interface MeetingResolutionDto {
    title: string;
    description: string;
    agendaItemId?: string | null;
}

export type MeetingResolutionDecision =
    Exclude<MeetingResolutionStatus, "PROPOSED">;

export type MeetingMinutesDocumentType =
    | "OFFICIAL_MINUTES"
    | "SIGNED_MINUTES"
    | "SUPPORTING_DOCUMENT";

export interface MeetingDocumentFile {
    id: string;
    originalName: string;
    mimeType: string;
    size: number;
    type: string;
    createdAt: string;
}

export interface MeetingMinutesDocument {
    id: string;
    minutesId: string;
    fileId: string;

    title: string;
    description: string | null;

    documentType: MeetingMinutesDocumentType;

    version: number;
    isCurrent: boolean;

    removedAt: string | null;

    createdAt: string;
    updatedAt: string;

    file: MeetingDocumentFile;
}

export interface MeetingMinutes {
    id: string;
    meetingId: string;

    content: string | null;

    status: MeetingMinutesStatus;
    visibility: MeetingMinutesVisibility;

    preparedById: string;
    publishedById: string | null;

    publishedAt: string | null;

    createdAt: string;
    updatedAt: string;

    preparedBy?: MeetingUser | null;
    publishedBy?: MeetingUser | null;

    documents: MeetingMinutesDocument[];
}

export interface MeetingMinutesDto {
    content: string | null;
    visibility: MeetingMinutesVisibility;
}

export interface MeetingMinutesDocumentDto {
    file: File;
    title: string;
    description?: string | null;
    documentType?: MeetingMinutesDocumentType;
}

export type MeetingMinutesDocumentList =
    MeetingPaginatedData<MeetingMinutesDocument>;

export interface MeetingDocumentFilters {
    page?: number;
    limit?: number;
    includeHistory?: boolean;
}