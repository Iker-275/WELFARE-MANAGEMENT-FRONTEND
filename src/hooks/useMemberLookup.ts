import {
    useCallback,
    useEffect,
    useMemo,
    useState,
} from "react";

import memberLookupService from
    "../api/MemberLookupApi";

import type {
    MemberLookup,
    MemberLookupFilters,
} from "../types/MemberIdentityType";

import {
    matchesMemberSearch,
} from "../utils/memberIdentityUtils";


interface UseMemberLookupOptions
    extends MemberLookupFilters {
    enabled?: boolean;
}


export function useMemberLookup(
    options: UseMemberLookupOptions = {},
) {
    const {
        enabled = true,

        status,

        regionId,

        branchId,

        chapterId,

        countyId,

        groupId,

        includeContact = false,

        includeEmployment = false,
    } = options;

    const [members, setMembers] =
        useState<MemberLookup[]>([]);

    const [search, setSearch] =
        useState(options.search ?? "");

    const [loading, setLoading] =
        useState(enabled);

    const [error, setError] =
        useState("");

    const [revision, setRevision] =
        useState(0);


    // ==================================================
    // FETCH COMPLETE LOOKUP COLLECTION
    // ==================================================

    useEffect(() => {
        if (!enabled) {
            setMembers([]);
            setLoading(false);
            setError("");

            return;
        }

        const controller =
            new AbortController();

        let active = true;

        const fetchLookup = async () => {
            setLoading(true);
            setError("");
            setMembers([]);

            try {
                const response =
                    await memberLookupService.getAll(
                        {
                            status,

                            regionId,

                            branchId,

                            chapterId,

                            countyId,

                            groupId,

                            includeContact,

                            includeEmployment,
                        },
                        controller.signal,
                    );

                if (active) {
                    setMembers(response.data);
                }
            } catch (requestError) {
                if (
                    !active ||
                    controller.signal.aborted
                ) {
                    return;
                }

                const message =
                    requestError instanceof Error
                        ? requestError.message
                        : "Unable to load members.";

                setError(message);
            } finally {
                if (active) {
                    setLoading(false);
                }
            }
        };

        void fetchLookup();

        return () => {
            active = false;

            controller.abort();
        };
    }, [
        enabled,
        status,
        regionId,
        branchId,
        chapterId,
        countyId,
        groupId,
        includeContact,
        includeEmployment,
        revision,
    ]);


    // ==================================================
    // LOCAL MEMBER SEARCH
    // ==================================================

    const filteredMembers = useMemo(
        () =>
            members.filter((member) =>
                matchesMemberSearch(
                    member,
                    search,
                ),
            ),
        [members, search],
    );


    // ==================================================
    // REFRESH
    // ==================================================

    const refresh = useCallback(() => {
        setRevision(
            (previous) => previous + 1,
        );
    }, []);


    // ==================================================
    // RETURN LOOKUP STATE
    // ==================================================

    return {
        members,

        filteredMembers,

        search,

        setSearch,

        loading,

        error,

        refresh,

        total: members.length,

        filteredTotal:
            filteredMembers.length,
    };
}

export default useMemberLookup;