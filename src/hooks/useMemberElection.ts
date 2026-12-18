import {
    useCallback,
    useState,
} from "react";

import memberElectionService
    from "../api/MemberElectionApi";

import {
    useElectionResource,
} from "./useElectionResource";

import type {
    MemberElectionFilters,
} from "../types/MemberElectionType";

const defaultFilters: MemberElectionFilters = {
    page: 1,
    limit: 20,
};

export function useMemberElections(
    enabled = true,
) {

    const [filters, setFilters] =
        useState<MemberElectionFilters>(
            defaultFilters,
        );

    const loader = useCallback(
        () =>
            memberElectionService.getElections(
                filters,
            ),
        [filters],
    );

    const resource =
        useElectionResource(
            loader,
            enabled,
        );

    function updateFilters(
        changes: Partial<MemberElectionFilters>,
    ) {
        setFilters((previous) => ({
            ...previous,
            ...changes,
            page: 1,
        }));
    }

    function setPage(page: number) {

        setFilters((previous) => ({
            ...previous,
            page: Math.max(1, page),
        }));
    }

    function resetFilters() {
        setFilters({ ...defaultFilters });
    }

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

export function useMemberElectionDetails(
    electionId: string,
    enabled = true,
) {

    const loader = useCallback(
        () =>
            memberElectionService.getElection(
                electionId,
            ),
        [electionId],
    );

    return useElectionResource(
        loader,
        enabled && Boolean(electionId),
    );
}

export function useMemberElectionEligibility(
    electionId: string,
    enabled = true,
) {

    const loader = useCallback(
        () =>
            memberElectionService.getEligibility(
                electionId,
            ),
        [electionId],
    );

    return useElectionResource(
        loader,
        enabled && Boolean(electionId),
    );
}

export function useMemberElectionBallot(
    electionId: string,
    enabled = true,
) {

    const loader = useCallback(
        () =>
            memberElectionService.getBallot(
                electionId,
            ),
        [electionId],
    );

    return useElectionResource(
        loader,
        enabled && Boolean(electionId),
    );
}

export function useMemberElectionResults(
    electionId: string,
    enabled = true,
) {

    const loader = useCallback(
        () =>
            memberElectionService.getResults(
                electionId,
            ),
        [electionId],
    );

    return useElectionResource(
        loader,
        enabled && Boolean(electionId),
    );
}