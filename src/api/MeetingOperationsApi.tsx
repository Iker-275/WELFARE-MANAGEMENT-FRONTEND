import api from "./api";

import type {
    MeetingAgendaItem,
    MeetingResponse,
    MeetingMinutesVisibility,
} from "../types/MeetingType";

import type {
    MeetingQuorum,
    MeetingAgendaDto,
    MeetingResolution,
    MeetingResolutionDto,
    MeetingResolutionDecision,
    MeetingMinutes,
    MeetingMinutesDto,
    MeetingMinutesDocument,
    MeetingMinutesDocumentDto,
    MeetingMinutesDocumentList,
    MeetingDocumentFilters,
} from "../types/MeetingOperationsType";

const BASE = "/meetings";

function meetingPath(meetingId: string) {
    return `${BASE}/${meetingId}`;
}

function buildDocumentFormData(
    payload: MeetingMinutesDocumentDto,
) {
    const data = new FormData();

    data.append("file", payload.file);
    data.append("title", payload.title);

    if (payload.description != null) {
        data.append(
            "description",
            payload.description,
        );
    }

    if (payload.documentType) {
        data.append(
            "documentType",
            payload.documentType,
        );
    }

    return data;
}

export const meetingOperationsService = {
    // ============================================
    // QUORUM
    // ============================================

    async getQuorum(meetingId: string) {
        const response = await api.get<
            MeetingResponse<MeetingQuorum>
        >(`${meetingPath(meetingId)}/quorum`);

        return response.data;
    },

    // ============================================
    // AGENDA
    // ============================================

    async getAgenda(meetingId: string) {
        const response = await api.get<
            MeetingResponse<MeetingAgendaItem[]>
        >(`${meetingPath(meetingId)}/agenda`);

        return response.data;
    },

    async createAgendaItem(
        meetingId: string,
        payload: MeetingAgendaDto,
    ) {
        const response = await api.post<
            MeetingResponse<MeetingAgendaItem>
        >(
            `${meetingPath(meetingId)}/agenda`,
            payload,
        );

        return response.data;
    },

    async updateAgendaItem(
        meetingId: string,
        itemId: string,
        payload: MeetingAgendaDto,
    ) {
        const response = await api.patch<
            MeetingResponse<MeetingAgendaItem>
        >(
            `${meetingPath(meetingId)}/agenda/${itemId}`,
            payload,
        );

        return response.data;
    },

    async reorderAgenda(
        meetingId: string,
        itemIds: string[],
    ) {
        const response = await api.post(
            `${meetingPath(meetingId)}/agenda/reorder`,
            { itemIds },
        );

        return response.data;
    },

    async deleteAgendaItem(
        meetingId: string,
        itemId: string,
    ) {
        const response = await api.delete(
            `${meetingPath(meetingId)}/agenda/${itemId}`,
        );

        return response.data;
    },

    // ============================================
    // RESOLUTIONS
    // ============================================

    async getResolutions(meetingId: string) {
        const response = await api.get<
            MeetingResponse<MeetingResolution[]>
        >(
            `${meetingPath(meetingId)}/resolutions`,
        );

        return response.data;
    },

    async createResolution(
        meetingId: string,
        payload: MeetingResolutionDto,
    ) {
        const response = await api.post<
            MeetingResponse<MeetingResolution>
        >(
            `${meetingPath(meetingId)}/resolutions`,
            payload,
        );

        return response.data;
    },

    async updateResolution(
        meetingId: string,
        resolutionId: string,
        payload: MeetingResolutionDto,
    ) {
        const response = await api.patch<
            MeetingResponse<MeetingResolution>
        >(
            `${meetingPath(meetingId)}/resolutions/${resolutionId}`,
            payload,
        );

        return response.data;
    },

    async decideResolution(
        meetingId: string,
        resolutionId: string,
        status: MeetingResolutionDecision,
    ) {
        const response = await api.post<
            MeetingResponse<MeetingResolution>
        >(
            `${meetingPath(meetingId)}/resolutions/${resolutionId}/decide`,
            { status },
        );

        return response.data;
    },

    async deleteResolution(
        meetingId: string,
        resolutionId: string,
    ) {
        const response = await api.delete(
            `${meetingPath(meetingId)}/resolutions/${resolutionId}`,
        );

        return response.data;
    },

    // ============================================
    // MINUTES
    // ============================================

    async getMinutes(meetingId: string) {
        const response = await api.get<
            MeetingResponse<MeetingMinutes>
        >(`${meetingPath(meetingId)}/minutes`);

        return response.data;
    },

    async saveMinutes(
        meetingId: string,
        payload: MeetingMinutesDto,
    ) {
        const response = await api.put<
            MeetingResponse<MeetingMinutes>
        >(
            `${meetingPath(meetingId)}/minutes`,
            payload,
        );

        return response.data;
    },

    async publishMinutes(meetingId: string) {
        const response = await api.post<
            MeetingResponse<MeetingMinutes>
        >(
            `${meetingPath(meetingId)}/minutes/publish`,
            {},
        );

        return response.data;
    },

    async updateMinutesVisibility(
        meetingId: string,
        visibility: MeetingMinutesVisibility,
    ) {
        const response = await api.patch<
            MeetingResponse<MeetingMinutes>
        >(
            `${meetingPath(meetingId)}/minutes/visibility`,
            { visibility },
        );

        return response.data;
    },

    // ============================================
    // MINUTES DOCUMENTS
    // ============================================

    async getDocuments(
        meetingId: string,
        filters: MeetingDocumentFilters = {},
    ) {
        const response = await api.get<
            MeetingResponse<MeetingMinutesDocumentList>
        >(
            `${meetingPath(meetingId)}/minutes/documents`,
            { params: filters },
        );

        return response.data;
    },

    async uploadDocument(
        meetingId: string,
        payload: MeetingMinutesDocumentDto,
    ) {
        const response = await api.post<
            MeetingResponse<MeetingMinutesDocument>
        >(
            `${meetingPath(meetingId)}/minutes/documents`,
            buildDocumentFormData(payload),
        );

        return response.data;
    },

    async replaceDocument(
        meetingId: string,
        documentId: string,
        payload: MeetingMinutesDocumentDto,
    ) {
        const response = await api.post<
            MeetingResponse<MeetingMinutesDocument>
        >(
            `${meetingPath(meetingId)}/minutes/documents/${documentId}/replace`,
            buildDocumentFormData(payload),
        );

        return response.data;
    },

    async removeDocument(
        meetingId: string,
        documentId: string,
    ) {
        const response = await api.delete(
            `${meetingPath(meetingId)}/minutes/documents/${documentId}`,
        );

        return response.data;
    },

    async getDocumentBlob(
        meetingId: string,
        documentId: string,
        download = false,
        memberAccess = false,
    ): Promise<Blob> {
        const prefix = memberAccess
            ? `${BASE}/me/${meetingId}`
            : meetingPath(meetingId);

        const action = download
            ? "download"
            : "view";

        const response = await api.get<Blob>(
            `${prefix}/minutes/documents/${documentId}/${action}`,
            {
                responseType: "blob",
            },
        );

        return response.data;
    },
};

export default meetingOperationsService;