import api from "./api";

import type {
    DisbursementResponse,
    PendingDisbursementFilters,
    ClaimDisbursementFilters,
    PendingDisbursementsResult,
    ClaimDisbursementsResult,
    WelfareDisbursementSummary,
    RecordWelfareDisbursementDto,
    RecordDisbursementResult,
    CloseWelfareClaimResult,
} from "../types/WelfareClaimDisbursementType";

const BASE_PATH = "/welfare-claims";

export const welfareClaimDisbursementService = {
    // ==================================================
    // GET PENDING DISBURSEMENTS
    // ==================================================

    async getPendingDisbursements(
        filters: PendingDisbursementFilters = {},
    ): Promise<
        DisbursementResponse<PendingDisbursementsResult>
    > {
        const response = await api.get(
            `${BASE_PATH}/disbursements/pending`,
            {
                params: filters,
            },
        );

        return response.data;
    },

    // ==================================================
    // GET SUMMARY
    // ==================================================

    async getDisbursementSummary(
        claimId: string,
    ): Promise<
        DisbursementResponse<WelfareDisbursementSummary>
    > {
        const response = await api.get(
            `${BASE_PATH}/${claimId}/disbursements/summary`,
        );

        return response.data;
    },

    // ==================================================
    // GET DISBURSEMENT HISTORY
    // ==================================================

    async getClaimDisbursements(
        claimId: string,
        filters: ClaimDisbursementFilters = {},
    ): Promise<
        DisbursementResponse<ClaimDisbursementsResult>
    > {
        const response = await api.get(
            `${BASE_PATH}/${claimId}/disbursements`,
            {
                params: filters,
            },
        );

        return response.data;
    },

    // ==================================================
    // RECORD COMPLETED DISBURSEMENT
    // ==================================================

    async recordDisbursement(
        claimId: string,
        payload: RecordWelfareDisbursementDto,
    ): Promise<
        DisbursementResponse<RecordDisbursementResult>
    > {
        const response = await api.post(
            `${BASE_PATH}/${claimId}/disbursements`,
            payload,
        );

        return response.data;
    },

    // ==================================================
    // CLOSE CLAIM
    // ==================================================

    async closeClaim(
        claimId: string,
    ): Promise<
        DisbursementResponse<CloseWelfareClaimResult>
    > {
        const response = await api.post(
            `${BASE_PATH}/${claimId}/close`,
        );

        return response.data;
    },
};

export default welfareClaimDisbursementService;