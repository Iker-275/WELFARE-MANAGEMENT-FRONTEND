import api from "./api";

import type {
    MemberManagementResponse,
    UpdateMemberManagementDto,
    CreateMemberAccountDto,
    CreateMemberAccountResponse,
} from "../types/MemberManagementType";


export const memberManagementService = {
    // ==================================================
    // GET MEMBER MANAGEMENT DETAILS
    // ==================================================

    async getById(
        memberId: string,
        signal?: AbortSignal,
    ): Promise<MemberManagementResponse> {
        const { data } =
            await api.get<MemberManagementResponse>(
                `/members/${memberId}`,
                {
                    signal,
                },
            );

        return data;
    },


    // ==================================================
    // GET MEMBER BY USER ID
    // ==================================================

    async getByUserId(
        userId: string,
        signal?: AbortSignal,
    ): Promise<MemberManagementResponse> {
        const { data } =
            await api.get<MemberManagementResponse>(
                `/members/user/${userId}`,
                {
                    signal,
                },
            );

        return data;
    },


    // ==================================================
    // UPDATE COMPLETE MEMBER
    // ==================================================

    async update(
        memberId: string,
        payload: UpdateMemberManagementDto,
    ): Promise<MemberManagementResponse> {
        const { data } =
            await api.patch<MemberManagementResponse>(
                `/members/${memberId}`,
                payload,
            );

        return data;
    },


    // ==================================================
    // CREATE ACCOUNT AND MEMBERSHIP
    // ==================================================

    async createAccount(
        payload: CreateMemberAccountDto,
    ): Promise<CreateMemberAccountResponse> {
        const { data } =
            await api.post<CreateMemberAccountResponse>(
                "/users",
                payload,
            );

        return data;
    },
};

export default memberManagementService;