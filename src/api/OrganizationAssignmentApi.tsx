import api from "./api";

import type {
    CreateOrganizationAssignmentDto,
    UpdateOrganizationAssignmentDto,
    OrganizationAssignmentFilters,
    OrganizationAssignmentResponse,
    OrganizationAssignmentsResponse,
    ResolveOrganizationApproversDto,
} from "../types/OrganizationAssignmentType";

import type {
    OrganizationResponse,
} from "../types/OrganizationPositionType";

const BASE_PATH = "/assignment";

export const organizationAssignmentService = {

    // ======================================================
    // CREATE ASSIGNMENT
    // ======================================================

    create: async (
        payload: CreateOrganizationAssignmentDto
    ): Promise<OrganizationAssignmentResponse> => {

        const { data } =
            await api.post<OrganizationAssignmentResponse>(
                BASE_PATH,
                payload
            );

        return data;
    },

    // ======================================================
    // LIST ASSIGNMENTS
    // ======================================================

    getAll: async (
        filters?: OrganizationAssignmentFilters
    ): Promise<OrganizationAssignmentsResponse> => {

        const { data } =
            await api.get<OrganizationAssignmentsResponse>(
                BASE_PATH,
                {
                    params: filters,
                }
            );

        return data;
    },

    // ======================================================
    // GET ASSIGNMENT
    // ======================================================

    getById: async (
        id: string
    ): Promise<OrganizationAssignmentResponse> => {

        const { data } =
            await api.get<OrganizationAssignmentResponse>(
                `${BASE_PATH}/${id}`
            );

        return data;
    },

    // ======================================================
    // GET USER ASSIGNMENTS
    // ======================================================

    getByUser: async (
        userId: string,
        filters?: OrganizationAssignmentFilters
    ): Promise<OrganizationAssignmentsResponse> => {

        const { data } =
            await api.get<OrganizationAssignmentsResponse>(
                `${BASE_PATH}/user/${userId}`,
                {
                    params: filters,
                }
            );

        return data;
    },

    // ======================================================
    // GET POSITION ASSIGNMENTS
    // ======================================================

    getByPosition: async (
        positionId: string,
        filters?: OrganizationAssignmentFilters
    ): Promise<OrganizationAssignmentsResponse> => {

        const { data } =
            await api.get<OrganizationAssignmentsResponse>(
                `${BASE_PATH}/position/${positionId}`,
                {
                    params: filters,
                }
            );

        return data;
    },

    // ======================================================
    // UPDATE ASSIGNMENT
    // ======================================================

    update: async (
        id: string,
        payload: UpdateOrganizationAssignmentDto
    ): Promise<OrganizationAssignmentResponse> => {

        const { data } =
            await api.patch<OrganizationAssignmentResponse>(
                `${BASE_PATH}/${id}`,
                payload
            );

        return data;
    },

    // ======================================================
    // REVOKE ASSIGNMENT
    // ======================================================

    revoke: async (
        id: string
    ): Promise<OrganizationAssignmentResponse> => {

        const { data } =
            await api.patch<OrganizationAssignmentResponse>(
                `${BASE_PATH}/${id}/revoke`
            );

        return data;
    },

    // ======================================================
    // RESOLVE APPROVERS
    // ======================================================

    resolveApprovers: async (
        filters: ResolveOrganizationApproversDto
    ): Promise<OrganizationResponse<unknown>> => {

        const { data } =
            await api.get<OrganizationResponse<unknown>>(
                `${BASE_PATH}/resolve`,
                {
                    params: filters,
                }
            );

        return data;
    },
};

export default organizationAssignmentService;