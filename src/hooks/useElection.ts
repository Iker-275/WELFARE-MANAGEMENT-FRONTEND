import {
    useCallback,
    useState,
} from "react";

import {
    electionService,
} from "../api/ElectionApi";

import {
    useElectionResource,
} from "./useElectionResource";

import type {
    ElectionFilters,
} from "../types/ElectionType";

import {
    ELECTION_DEFAULTS,
} from "../constants/electionConstants";

export function useElections(
    enabled = true,
) {
    const [filters, setFilters] =
        useState<ElectionFilters>({
            page: 1,
            limit: ELECTION_DEFAULTS.PAGE_SIZE,
        });

    const loader = useCallback(
        () => electionService.getElections(
            filters,
        ),
        [filters],
    );

    const resource =
        useElectionResource(
            loader,
            enabled,
        );

    const updateFilters = useCallback(
        (values: Partial<ElectionFilters>) => {
            setFilters((previous) => ({
                ...previous,
                ...values,
                page: 1,
            }));
        },
        [],
    );

    const setPage = useCallback(
        (page: number) => {
            setFilters((previous) => ({
                ...previous,
                page: Math.max(1, page),
            }));
        },
        [],
    );

    const resetFilters = useCallback(
        () => {
            setFilters({
                page: 1,
                limit: ELECTION_DEFAULTS.PAGE_SIZE,
            });
        },
        [],
    );

    return {
        ...resource,

        elections:
            resource.data?.items ?? [],

        pagination:
            resource.data,

        filters,
        updateFilters,
        setPage,
        resetFilters,
    };
}

export function useElectionDetails(
    electionId: string,
    enabled = true,
) {
    const loader = useCallback(
        () => electionService.getElection(
            electionId,
        ),
        [electionId],
    );

    return useElectionResource(
        loader,
        enabled && Boolean(electionId),
    );
}

export function useElectionHistory(
    electionId: string,
    enabled = true,
) {
    const loader = useCallback(
        () => electionService.getElectionHistory(
            electionId,
        ),
        [electionId],
    );

    return useElectionResource(
        loader,
        enabled && Boolean(electionId),
    );
}