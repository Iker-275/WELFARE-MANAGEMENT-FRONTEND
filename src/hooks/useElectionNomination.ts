import {
    useCallback,
    useState,
} from "react";

import electionNominationService
    from "../api/ElectionNominationApi";

import {
    useElectionResource,
} from "./useElectionResource";

import type {
    ElectionCandidateFilters,
    ElectionVoterFilters,
} from "../types/ElectionNominationType";

export function useElectionCandidates(
    electionId: string,
    enabled = true,
) {
    const [filters, setFilters] =
        useState<ElectionCandidateFilters>({
            page: 1,
            limit: 20,
        });

    const loader = useCallback(
        () =>
            electionNominationService.getCandidates(
                electionId,
                filters,
            ),
        [electionId, filters],
    );

    const resource = useElectionResource(
        loader,
        enabled && Boolean(electionId),
    );

    const updateFilters = useCallback(
        (changes: Partial<ElectionCandidateFilters>) => {
            setFilters((previous) => ({
                ...previous,
                ...changes,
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

    return {
        ...resource,

        candidates: resource.data?.items ?? [],
        pagination: resource.data,

        filters,
        updateFilters,
        setPage,
    };
}

export function useElectionEligibility(
    electionId: string,
    enabled = true,
) {
    const loader = useCallback(
        () =>
            electionNominationService.getEligibilityRule(
                electionId,
            ),
        [electionId],
    );

    return useElectionResource(
        loader,
        enabled && Boolean(electionId),
    );
}

export function useElectionVoters(
    electionId: string,
    enabled = true,
) {
    const [filters, setFilters] =
        useState<ElectionVoterFilters>({
            page: 1,
            limit: 20,
        });

    const loader = useCallback(
        () =>
            electionNominationService.getVoters(
                electionId,
                filters,
            ),
        [electionId, filters],
    );

    const resource = useElectionResource(
        loader,
        enabled && Boolean(electionId),
    );

    const updateFilters = useCallback(
        (changes: Partial<ElectionVoterFilters>) => {
            setFilters((previous) => ({
                ...previous,
                ...changes,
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

    return {
        ...resource,

        voters: resource.data?.items ?? [],
        pagination: resource.data,

        filters,
        updateFilters,
        setPage,
    };
}

export function useElectionVoterSummary(
    electionId: string,
    enabled = true,
) {
    const loader = useCallback(
        () =>
            electionNominationService.getVoterRegisterSummary(
                electionId,
            ),
        [electionId],
    );

    return useElectionResource(
        loader,
        enabled && Boolean(electionId),
    );
}