import api from "./api";

import type {
    Meeting,
    MeetingResponse,
    MeetingListData,
    MeetingFilters,
    CreateMeetingDto,
    UpdateMeetingDto,
    RescheduleMeetingDto,
    CancelMeetingDto,
    MeetingStatusHistory,
    MeetingParticipantFilters,
    MeetingParticipantListData,
    MeetingAttendanceDto,
    MeetingInvitationResponseDto,
} from "../types/MeetingType";

const BASE_URL = "/meetings";

export const meetingService = {
    async getAll(filters: MeetingFilters = {}) {
        const response = await api.get<
            MeetingResponse<MeetingListData>
        >(BASE_URL, {
            params: filters,
        });

        return response.data;
    },

    async getById(id: string) {
        const response = await api.get<
            MeetingResponse<Meeting>
        >(`${BASE_URL}/${id}`);

        return response.data;
    },

    async create(payload: CreateMeetingDto) {
        const response = await api.post<
            MeetingResponse<Meeting>
        >(BASE_URL, payload);

        return response.data;
    },

    async update(
        id: string,
        payload: UpdateMeetingDto,
    ) {
        const response = await api.patch<
            MeetingResponse<Meeting>
        >(`${BASE_URL}/${id}`, payload);

        return response.data;
    },

    async schedule(id: string) {
        const response = await api.post<
            MeetingResponse<Meeting>
        >(`${BASE_URL}/${id}/schedule`, {});

        return response.data;
    },

    async reschedule(
        id: string,
        payload: RescheduleMeetingDto,
    ) {
        const response = await api.post<
            MeetingResponse<Meeting>
        >(`${BASE_URL}/${id}/reschedule`, payload);

        return response.data;
    },

    async cancel(
        id: string,
        payload: CancelMeetingDto,
    ) {
        const response = await api.post<
            MeetingResponse<Meeting>
        >(`${BASE_URL}/${id}/cancel`, payload);

        return response.data;
    },

    async start(id: string) {
        const response = await api.post<
            MeetingResponse<Meeting>
        >(`${BASE_URL}/${id}/start`, {});

        return response.data;
    },

    async complete(id: string) {
        const response = await api.post<
            MeetingResponse<Meeting>
        >(`${BASE_URL}/${id}/complete`, {});

        return response.data;
    },

    async getHistory(id: string) {
        const response = await api.get<
            MeetingResponse<MeetingStatusHistory[]>
        >(`${BASE_URL}/${id}/history`);

        return response.data;
    },

    async getQuorum(id: string) {
        const response = await api.get(
            `${BASE_URL}/${id}/quorum`,
        );

        return response.data;
    },

    async getParticipants(
        id: string,
        filters: MeetingParticipantFilters = {},
    ) {
        const response = await api.get<
            MeetingResponse<MeetingParticipantListData>
        >(`${BASE_URL}/${id}/participants`, {
            params: filters,
        });

        return response.data;
    },

    async recordAttendance(
        id: string,
        payload: MeetingAttendanceDto,
    ) {
        const response = await api.post(
            `${BASE_URL}/${id}/attendance`,
            payload,
        );

        return response.data;
    },

    async recordBulkAttendance(
        id: string,
        records: MeetingAttendanceDto[],
    ) {
        const response = await api.post(
            `${BASE_URL}/${id}/attendance/bulk`,
            { records },
        );

        return response.data;
    },

    async markRemainingAbsent(id: string) {
        const response = await api.post(
            `${BASE_URL}/${id}/attendance/mark-remaining-absent`,
            {},
        );

        return response.data;
    },

    async checkout(
        id: string,
        memberId: string,
    ) {
        const response = await api.post(
            `${BASE_URL}/${id}/attendance/${memberId}/checkout`,
            {},
        );

        return response.data;
    },

    async getMyMeetings(
        filters: MeetingFilters = {},
    ) {
        const response = await api.get(
            `${BASE_URL}/me`,
            {
                params: filters,
            },
        );

        return response.data;
    },

    async getMyMeeting(id: string) {
        const response = await api.get(
            `${BASE_URL}/me/${id}`,
        );

        return response.data;
    },

    async respondToInvitation(
        id: string,
        payload: MeetingInvitationResponseDto,
    ) {
        const response = await api.post(
            `${BASE_URL}/me/${id}/respond`,
            payload,
        );

        return response.data;
    },
};

export default meetingService;