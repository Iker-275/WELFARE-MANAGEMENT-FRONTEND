import { useCallback } from "react";

import electionConfigurationService
    from "../api/ElectionConfigurationApi";

import {
    useElectionResource,
} from "./useElectionResource";

export function useElectionPositions(
    electionId: string,
    enabled = true,
) {
    const loader = useCallback(
        () =>
            electionConfigurationService.getPositions(
                electionId,
            ),
        [electionId],
    );

    const resource = useElectionResource(
        loader,
        enabled && Boolean(electionId),
    );

    return {
        ...resource,

        positions: resource.data ?? [],
    };
}