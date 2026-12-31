import api from "./api";

import type {
    ReportApiResponse,
} from "../types/ReportTypes";

export interface ReportFilterOption {
    value: string;

    label: string;
}

export interface ReportFilterOptionsResult {
    items: ReportFilterOption[];

    hasMore: boolean;
}

interface ReportFilterOptionsParams {
    planId?: string;

    search?: string;
}

export const reportFilterOptionsService = {
    async list(
        code: string,

        field: string,

        params: ReportFilterOptionsParams = {},

        signal?: AbortSignal,
    ): Promise<ReportFilterOptionsResult> {
        const { data } =
            await api.get<
                ReportApiResponse<ReportFilterOptionsResult>
            >(
                `/reports/${encodeURIComponent(code)}/options/${encodeURIComponent(field)}`,

                {
                    params,

                    signal,
                },
            );

        if (
            !data.success ||
            !data.data
        ) {
            throw new Error(
                data.message ||
                "Unable to retrieve report filter options.",
            );
        }

        return data.data;
    },
};