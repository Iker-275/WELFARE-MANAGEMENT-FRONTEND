import { useCallback } from "react";

import organizationPositionService
    from "../api/OrganizationPositionApi";

import {
    useElectionResource,
} from "./useElectionResource";

import type {
    ElectionOrganizationPosition,
} from "../types/ElectionConfigurationType";

import type {
    ElectionApiResponse,
} from "../types/ElectionType";

export function useElectionOrganizationPositions(
    enabled = true,
) {
    const loader = useCallback(
        async (): Promise<
            ElectionApiResponse<
                ElectionOrganizationPosition[]
            >
        > => {
            const records = new Map<
                string,
                ElectionOrganizationPosition
            >();

            let page = 1;
            let totalPages = 1;

            do {
                const response =
                    await organizationPositionService.getAll({
                        page,
                        limit: 100,
                        sortBy: "name",
                        sortOrder: "asc",
                    });

                if (!response.success) {
                    throw new Error(
                        response.message ||
                        "Unable to load organization positions.",
                    );
                }

                for (const position of response.data.data) {
                    records.set(position.id, {
                        id: position.id,
                        name: position.name,
                        isActive: position.isActive,
                    });
                }

                totalPages =
                    response.data.totalPages;

                page++;

            } while (page <= totalPages);

            return {
                success: true,
                data: Array.from(records.values()).sort(
                    (first, second) =>
                        first.name.localeCompare(second.name),
                ),
            };
        },
        [],
    );

    const resource = useElectionResource(
        loader,
        enabled,
    );

    return {
        ...resource,

        organizationPositions:
            resource.data ?? [],
    };
}