import { useEffect } from "react";

import { useRegion } from "./useRegion";

import type {
    ElectionNamedEntity,
} from "../types/ElectionType";

export function useElectionOrganizations() {
    const {
        regions,
        loading,
        message,
        ensureRegionsLoaded,
    } = useRegion();

    useEffect(() => {
        void ensureRegionsLoaded();
    }, [ensureRegionsLoaded]);

    const regionOptions: ElectionNamedEntity[] =
        regions.map((region) => ({
            id: region.id,
            name: region.name,
        }));

    return {
        organizations: {
            regions: regionOptions,
            branches: [],
            chapters: [],
            groups: [],
        },
        loading,
        message,
    };
}