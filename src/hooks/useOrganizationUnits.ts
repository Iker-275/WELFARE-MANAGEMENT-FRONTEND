import {
    useCallback,
    useEffect,
    useState,
} from "react";

import organizationUnitService
    from "../api/OrganizationUnitApi";

import {
    getOrganizationError,
} from "../utils/organizationUnitUtils";

import type {
    OrganizationUnit,
    OrganizationUnitType,
    OrganizationUnitFilters,
    OrganizationUnitPagination,
} from "../types/OrganizationUnitType";

export function useOrganizationUnits(
    type: OrganizationUnitType,
    filters: OrganizationUnitFilters,
) {
    const [items, setItems] =
        useState<OrganizationUnit[]>([]);

    const [pagination, setPagination] =
        useState<OrganizationUnitPagination | null>(
            null,
        );

    const [loading, setLoading] =
        useState(true);

    const [error, setError] =
        useState<string | null>(null);

    const [revision, setRevision] =
        useState(0);

    const {
        search,
        isActive,
        regionId,
        branchId,
        chapterId,
        page,
        limit,
    } = filters;

    const refresh = useCallback(() => {
        setRevision(
            (previous) => previous + 1,
        );
    }, []);

    useEffect(() => {
        const controller =
            new AbortController();

        let current = true;

        async function load() {
            setLoading(true);
            setError(null);

            try {
                const response =
                    await organizationUnitService.getAll(
                        type,
                        {
                            search,
                            isActive,
                            regionId,
                            branchId,
                            chapterId,
                            page,
                            limit,
                        },
                        controller.signal,
                    );

                if (!current) {
                    return;
                }

                setItems(
                    response.data.items,
                );

                setPagination(
                    response.data.pagination,
                );
            } catch (error) {
                if (
                    !current ||
                    controller.signal.aborted
                ) {
                    return;
                }

                setItems([]);
                setPagination(null);

                setError(
                    getOrganizationError(error),
                );
            } finally {
                if (current) {
                    setLoading(false);
                }
            }
        }

        void load();

        return () => {
            current = false;

            controller.abort();
        };
    }, [
        type,
        search,
        isActive,
        regionId,
        branchId,
        chapterId,
        page,
        limit,
        revision,
    ]);

    return {
        items,
        pagination,
        loading,
        error,
        refresh,
    };
}

export default useOrganizationUnits;