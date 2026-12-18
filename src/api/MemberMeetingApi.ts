import api from "./api";

import type {
    MeetingFilters,
    MeetingResponse,
    MeetingInvitationResponseDto,
} from "../types/MeetingType";

import type {
    MemberMeetingList,
    MemberMeetingParticipation,
    MemberMeetingMinutes,
    MemberMinutesList,
} from "../types/MemberMeetingType";

const BASE_URL = "/meetings/me";

export const memberMeetingService = {
    async getMyMeetings(
        filters: MeetingFilters = {},
    ) {
        const response = await api.get<
            MeetingResponse<MemberMeetingList>
        >(BASE_URL, {
            params: filters,
        });

        return response.data;
    },

    async getMyMeeting(meetingId: string) {
        const response = await api.get<
            MeetingResponse<MemberMeetingParticipation>
        >(`${BASE_URL}/${meetingId}`);

        return response.data;
    },

    async respondToInvitation(
        meetingId: string,
        payload: MeetingInvitationResponseDto,
    ) {
        const response = await api.post<
            MeetingResponse<unknown>
        >(
            `${BASE_URL}/${meetingId}/respond`,
            payload,
        );

        return response.data;
    },

    async getPublishedMinutes(
        filters: MeetingFilters = {},
    ) {
        const response = await api.get<
            MeetingResponse<MemberMinutesList>
        >(`${BASE_URL}/minutes`, {
            params: filters,
        });

        return response.data;
    },

    async getMeetingMinutes(meetingId: string) {
        const response = await api.get<
            MeetingResponse<MemberMeetingMinutes>
        >(`${BASE_URL}/${meetingId}/minutes`);

        return response.data;
    },

    async getDocumentBlob(
        meetingId: string,
        documentId: string,
        download = false,
    ): Promise<Blob> {
        const action =
            download ? "download" : "view";

        const response = await api.get<Blob>(
            `${BASE_URL}/${meetingId}/minutes/documents/${documentId}/${action}`,
            {
                responseType: "blob",
            },
        );

        return response.data;
    },
};

export default memberMeetingService;