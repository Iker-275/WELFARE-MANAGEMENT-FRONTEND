import api from "./api";

import type {
    CreateOrganizationPositionDto,
    UpdateOrganizationPositionDto,
    OrganizationPositionFilters,
    OrganizationPositionResponse,
    OrganizationPositionsResponse,
} from "../types/OrganizationPositionType";

const BASE_PATH = "/position";

export const organizationPositionService = {

    // ======================================================
    // CREATE POSITION
    // ======================================================

    create: async (
        payload: CreateOrganizationPositionDto
    ): Promise<OrganizationPositionResponse> => {

        const { data } =
            await api.post<OrganizationPositionResponse>(
                BASE_PATH,
                payload
            );

        return data;
    },

    // ======================================================
    // LIST POSITIONS
    // ======================================================

    getAll: async (
        filters?: OrganizationPositionFilters
    ): Promise<OrganizationPositionsResponse> => {

        const { data } =
            await api.get<OrganizationPositionsResponse>(
                BASE_PATH,
                {
                    params: filters,
                }
            );

        return data;
    },

    // ======================================================
    // GET POSITION
    // ======================================================

    getById: async (
        id: string
    ): Promise<OrganizationPositionResponse> => {

        const { data } =
            await api.get<OrganizationPositionResponse>(
                `${BASE_PATH}/${id}`
            );

        return data;
    },

    // ======================================================
    // UPDATE POSITION
    // ======================================================

    update: async (
        id: string,
        payload: UpdateOrganizationPositionDto
    ): Promise<OrganizationPositionResponse> => {

        const { data } =
            await api.patch<OrganizationPositionResponse>(
                `${BASE_PATH}/${id}`,
                payload
            );

        return data;
    },

    // ======================================================
    // ACTIVATE POSITION
    // ======================================================

    activate: async (
        id: string
    ): Promise<OrganizationPositionResponse> => {

        const { data } =
            await api.patch<OrganizationPositionResponse>(
                `${BASE_PATH}/${id}/activate`
            );

        return data;
    },

    // ======================================================
    // DEACTIVATE POSITION
    // ======================================================

    deactivate: async (
        id: string
    ): Promise<OrganizationPositionResponse> => {

        const { data } =
            await api.patch<OrganizationPositionResponse>(
                `${BASE_PATH}/${id}/deactivate`
            );

        return data;
    },
};

export default organizationPositionService;