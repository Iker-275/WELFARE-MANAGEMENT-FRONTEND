import api from "./api";

import type {
    ClaimResponse,
    ClaimPaginatedData,
    ClaimDetails,
    ClaimAttachment,
    ClaimAttachmentFilters,
    CreateWelfareClaimDto,
    UpdateWelfareClaimDto,
    WithdrawWelfareClaimDto,
    WelfareClaimFilters,
    AddClaimAttachmentDto,
    RemoveClaimAttachmentResult,
} from "../types/WelfareClaimApiType";

import type {
    WelfareClaim,
} from "../types/WelfareClaimType";

export const welfareClaimService = {
    // ==================================================
    // CREATE CLAIM
    // ==================================================

    async create(payload: CreateWelfareClaimDto) {
        const response = await api.post<
            ClaimResponse<WelfareClaim>
        >("/claims", payload);

        return response.data;
    },

    // ==================================================
    // MY CLAIMS
    // ==================================================

    async getMyClaims(
        filters: WelfareClaimFilters = {},
    ) {
        const response = await api.get<
            ClaimResponse<
                ClaimPaginatedData<ClaimDetails>
            >
        >("/claims/me", {
            params: filters,
        });

        return response.data;
    },

    async getMyClaim(claimId: string) {
        const response = await api.get<
            ClaimResponse<ClaimDetails>
        >(`/claims/me/${claimId}`);

        return response.data;
    },

    // ==================================================
    // ADMIN CLAIMS
    // ==================================================

    async getClaims(
        filters: WelfareClaimFilters = {},
    ) {
        const response = await api.get<
            ClaimResponse<
                ClaimPaginatedData<ClaimDetails>
            >
        >("/admin-claims", {
            params: filters,
        });

        return response.data;
    },

    async getClaimById(claimId: string) {
        const response = await api.get<
            ClaimResponse<ClaimDetails>
        >(`/admin-claims/${claimId}`);

        return response.data;
    },

    // ==================================================
    // UPDATE CLAIM
    // ==================================================

    async update(
        claimId: string,
        payload: UpdateWelfareClaimDto,
    ) {
        const response = await api.patch<
            ClaimResponse<WelfareClaim>
        >(`/claims/${claimId}`, payload);

        return response.data;
    },

    // ==================================================
    // SUBMIT CLAIM
    // ==================================================

    async submit(claimId: string) {
        const response = await api.post<
            ClaimResponse<WelfareClaim>
        >(`/claims/${claimId}/submit`);

        return response.data;
    },

    // ==================================================
    // WITHDRAW CLAIM
    // ==================================================

    async withdraw(
        claimId: string,
        payload: WithdrawWelfareClaimDto = {},
    ) {
        const response = await api.post<
            ClaimResponse<WelfareClaim>
        >(
            `/claims/${claimId}/withdraw`,
            payload,
        );

        return response.data;
    },

    // ==================================================
    // GET ATTACHMENTS
    // ==================================================

    async getMyAttachments(
        claimId: string,
        filters: ClaimAttachmentFilters = {},
    ) {
        const response = await api.get<
            ClaimResponse<
                ClaimPaginatedData<ClaimAttachment>
            >
        >(
            `/claims/me/${claimId}/attachments`,
            {
                params: filters,
            },
        );

        return response.data;
    },

    // ==================================================
    // UPLOAD ATTACHMENT
    // ==================================================

    async addAttachment(
        claimId: string,
        payload: AddClaimAttachmentDto,
    ) {
        const formData = new FormData();

        formData.append("file", payload.file);

        if (payload.documentType?.trim()) {
            formData.append(
                "documentType",
                payload.documentType.trim(),
            );
        }

        if (payload.description?.trim()) {
            formData.append(
                "description",
                payload.description.trim(),
            );
        }

        const response = await api.post<
            ClaimResponse<ClaimAttachment>
        >(
            `/claims/${claimId}/attachments`,
            formData,
            {
                headers: {
                    "Content-Type":
                        "multipart/form-data",
                },
            },
        );

        return response.data;
    },

    // ==================================================
    // REMOVE ATTACHMENT
    // ==================================================

    async removeAttachment(
        claimId: string,
        attachmentId: string,
    ) {
        const response = await api.delete<
            ClaimResponse<RemoveClaimAttachmentResult>
        >(
            `/claims/${claimId}/attachments/${attachmentId}`,
        );

        return response.data;
    },

    // ==================================================
    // VIEW ATTACHMENT
    // ==================================================

    async viewAttachment(
        claimId: string,
        attachmentId: string,
    ): Promise<Blob> {
        const response = await api.get<Blob>(
            `/claims/${claimId}/attachments/${attachmentId}/view`,
            {
                responseType: "blob",
            },
        );

        return response.data;
    },

    // ==================================================
    // DOWNLOAD ATTACHMENT
    // ==================================================

    async downloadAttachment(
        claimId: string,
        attachmentId: string,
    ): Promise<Blob> {
        const response = await api.get<Blob>(
            `/claims/${claimId}/attachments/${attachmentId}/download`,
            {
                responseType: "blob",
            },
        );

        return response.data;
    },
};

export default welfareClaimService;