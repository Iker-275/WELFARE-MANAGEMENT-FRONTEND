import api from "./api";

import type {
    ClaimResponse,
    ClaimPaginatedResponse,
    ClaimPaginationFilters,
    PendingClaimApproval,
    WelfareClaimDecisionDto,
    WelfareClaimExecution,
} from "../types/WelfareClaimApiType";
import {  PENDING_APPROVALS_CHANGED_EVENT} from "../utils/welfareApprovalEvents";

import type {
    WelfareClaimRound,
} from "../types/WelfareClaimType";
import {
    notifyPendingApprovalsChanged,
} from "../utils/welfareApprovalEvents";



export const welfareClaimApprovalService = {
    // ==================================================
    // MY PENDING APPROVALS
    // ==================================================

    async getMyPendingApprovals(
        filters: ClaimPaginationFilters = {},
    ) {
        const response = await api.get<
            ClaimPaginatedResponse<
                PendingClaimApproval
            >
        >(
            "/claim-approvals/approvals/me/pending",
            {
                params: filters,
            },
        );

        return response.data;
    },

    // ==================================================
    // RECORD DECISION
    // ==================================================

    // async decide(
    //     claimId: string,
    //     payload: WelfareClaimDecisionDto,
    // ) {
    //     const response = await api.post<
    //         ClaimResponse<unknown>
    //     >(
    //         `/claim-approvals/${claimId}/decisions`,
    //         payload,
    //     );

    //     return response.data;
    // },
    async decide(
    claimId: string,
    payload: WelfareClaimDecisionDto,
) {
    const response = await api.post<
        ClaimResponse<unknown>
    >(
        `/claim-approvals/${claimId}/decisions`,
        payload,
    );

    if (response.data.success) {
        notifyPendingApprovalsChanged();
    }

    return response.data;
},

    // ==================================================
    // CURRENT APPROVAL EXECUTION
    // ==================================================

    async getCurrentExecution(claimId: string) {
        const response = await api.get<
            ClaimResponse<WelfareClaimExecution>
        >(
            `/claims/${claimId}/approval-execution`,
        );

        return response.data;
    },

    // ==================================================
    // APPROVAL HISTORY
    // ==================================================

    async getApprovalRounds(claimId: string) {
        const response = await api.get<
            ClaimResponse<WelfareClaimRound[]>
        >(
            `/claims/${claimId}/approval-rounds`,
        );

        return response.data;
    },
};

export default welfareClaimApprovalService;