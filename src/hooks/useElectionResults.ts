import { useCallback } from "react";

import electionResultService
    from "../api/ElectionResultApi";

import {
    useElectionResource,
} from "./useElectionResource";

export function useElectionResults(
    electionId: string,
    enabled = true,
) {
    const loader = useCallback(
        () =>
            electionResultService.getResults(
                electionId,
            ),
        [electionId],
    );

    return useElectionResource(
        loader,
        enabled && Boolean(electionId),
    );
}