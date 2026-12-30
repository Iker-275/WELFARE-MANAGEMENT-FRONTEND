import api from "./api";

import {
    ORGANIZATION_UNIT_CONFIG,
} from "../config/organizationUnitConfig";

import type {
    OrganizationUnit,
    OrganizationUnitType,
    OrganizationUnitFilters,
    OrganizationUnitPayload,
    UpdateOrganizationUnitPayload,
    OrganizationUnitResponse,
    OrganizationUnitListResponse,
} from "../types/OrganizationUnitType";

export const organizationUnitService = {
    // ==================================================
    // LIST
    // ==================================================

    async getAll(
        type: OrganizationUnitType,
        filters: OrganizationUnitFilters = {},
        signal?: AbortSignal,
    ): Promise<OrganizationUnitListResponse> {
        const config =
            ORGANIZATION_UNIT_CONFIG[type];

        const endpoint =
            type === "REGION"
                ? `${config.endpoint}/management`
                : config.endpoint;

        const { data } =
            await api.get<OrganizationUnitListResponse>(
                endpoint,
                {
                    params: filters,
                    signal,
                },
            );

        return data;
    },

    // ==================================================
    // GET ONE
    // ==================================================

    async getById(
        type: OrganizationUnitType,
        id: string,
    ): Promise<OrganizationUnitResponse> {
        const endpoint =
            ORGANIZATION_UNIT_CONFIG[type].endpoint;

        const { data } =
            await api.get<OrganizationUnitResponse>(
                `${endpoint}/${encodeURIComponent(id)}`,
            );

        return data;
    },

    // ==================================================
    // CREATE
    // ==================================================

    async create(
        type: OrganizationUnitType,
        payload: OrganizationUnitPayload,
    ): Promise<OrganizationUnitResponse> {
        const endpoint =
            ORGANIZATION_UNIT_CONFIG[type].endpoint;

        const { data } =
            await api.post<OrganizationUnitResponse>(
                endpoint,
                payload,
            );

        return data;
    },

    // ==================================================
    // UPDATE
    // ==================================================

    async update(
        type: OrganizationUnitType,
        id: string,
        payload: UpdateOrganizationUnitPayload,
    ): Promise<OrganizationUnitResponse> {
        const endpoint =
            ORGANIZATION_UNIT_CONFIG[type].endpoint;

        const { data } =
            await api.patch<OrganizationUnitResponse>(
                `${endpoint}/${encodeURIComponent(id)}`,
                payload,
            );

        return data;
    },

    // ==================================================
    // UPDATE STATUS
    // ==================================================

    async setStatus(
        type: OrganizationUnitType,
        id: string,
        isActive: boolean,
    ): Promise<OrganizationUnitResponse> {
        const endpoint =
            ORGANIZATION_UNIT_CONFIG[type].endpoint;

        const { data } =
            await api.patch<OrganizationUnitResponse>(
                `${endpoint}/${encodeURIComponent(id)}/status`,
                {
                    isActive,
                },
            );

        return data;
    },

    // ==================================================
    // LOAD ALL OPTIONS
    // ==================================================

    async getOptions(
        type: OrganizationUnitType,
        filters: OrganizationUnitFilters = {},
        signal?: AbortSignal,
    ): Promise<OrganizationUnit[]> {
        const items: OrganizationUnit[] = [];

        let page = 1;

        while (true) {
            const response =
                await organizationUnitService.getAll(
                    type,
                    {
                        ...filters,
                        page,
                        limit: 100,
                    },
                    signal,
                );

            items.push(
                ...response.data.items,
            );

            if (
                !response.data.pagination.hasNextPage
            ) {
                break;
            }

            page++;
        }

        return items;
    },
};

export default organizationUnitService;