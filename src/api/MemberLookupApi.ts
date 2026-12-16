import api from "./api";

import type {
    MemberLookupFilters,
    MemberLookupResponse,
} from "../types/MemberIdentityType";

export const memberLookupService = {
    async getAll(
        filters: MemberLookupFilters = {},
        signal?: AbortSignal,
    ): Promise<MemberLookupResponse> {
        const { data } =
            await api.get<MemberLookupResponse>(
                "/members/lookup",
                {
                    params: filters,

                    signal,
                },
            );

        if (
            !data.success ||
            !Array.isArray(data.data)
        ) {
            throw new Error(
                data.message ||
                "Invalid member lookup response.",
            );
        }

        return data;
    },
};

export default memberLookupService;