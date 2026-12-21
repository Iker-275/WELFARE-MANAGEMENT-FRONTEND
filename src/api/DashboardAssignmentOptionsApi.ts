import api from "./api";

import type {
    DashboardApiResponse,
} from "../types/DashboardRuntimeType";

import type {
    DashboardAssignmentType,
} from "../types/DashboardAdminType";

export interface DashboardAssignmentOption {
    value: string;
    label: string;
    description?: string;
}

export interface DashboardAssignmentOptionsResponse {
    items: DashboardAssignmentOption[];

    page: number;
    limit: number;

    hasNext: boolean;
    hasPrevious: boolean;
}

export interface DashboardAssignmentOptionsQuery {
    assignmentType: DashboardAssignmentType;

    search?: string;
    page?: number;
    limit?: number;
}

export const dashboardAssignmentOptionsService = {

    async list(
        params: DashboardAssignmentOptionsQuery,
        signal?: AbortSignal,
    ): Promise<DashboardAssignmentOptionsResponse> {

        const response = await api.get<
            DashboardApiResponse<
                DashboardAssignmentOptionsResponse
            >
        >(
            "/dashboards/assignment-options",
            {
                params,
                signal,
            },
        );

        return response.data.data;
    },
};

export default dashboardAssignmentOptionsService;