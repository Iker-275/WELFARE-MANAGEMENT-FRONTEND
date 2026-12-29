import {
    createContext,
    type ReactNode,
    useCallback,
    useState,
} from "react";

import regionService from "../api/RegionApi";

import type {
    Region,
    RegionUser,
    CreateRegionDto,
    UpdateRegionDto,
    RegionFilters,
    RegionUserFilters,
} from "../types/RegionType";

import type { Pagination } from "../types/SharedTypes";

import type {
    FeedbackType,
} from "../components/customComponents/AlertMessage";

import { useOperationMessage } from "../hooks/useOperationMessage";
import { getApiError } from "../utils/apiError";

interface RegionContextType {
    regions: Region[];
    regionUsers: RegionUser[];

    pagination: Pagination | null;

    loading: boolean;

    message: string;
    messageType: FeedbackType;

    setMessage: (
        message: string,
        type?: FeedbackType,
    ) => void;

    fetchRegions: (
        filters?: RegionFilters,
    ) => Promise<boolean>;

    fetchRegion: (
        regionId: string,
    ) => Promise<Region | null>;

    fetchRegionUsers: (
        regionId: string,
        filters?: RegionUserFilters,
    ) => Promise<boolean>;

    createRegion: (
        payload: CreateRegionDto,
    ) => Promise<boolean>;

    updateRegion: (
        regionId: string,
        payload: UpdateRegionDto,
    ) => Promise<boolean>;

    deleteRegion: (
        regionId: string,
    ) => Promise<boolean>;

    ensureRegionsLoaded: () => Promise<boolean>;

    clearMessage: () => void;
}

export const RegionContext =
    createContext<RegionContextType | null>(null);

interface RegionProviderProps {
    children: ReactNode;
}

export const RegionProvider = ({
    children,
}: RegionProviderProps) => {

    const [regions, setRegions] =
        useState<Region[]>([]);

    const [regionUsers, setRegionUsers] =
        useState<RegionUser[]>([]);

    const [pagination, setPagination] =
        useState<Pagination | null>(null);

    const [loading, setLoading] =
        useState(false);

    const {
        message,
        messageType,
        setMessage,
        clearMessage,
    } = useOperationMessage("");

    // ==================================================
    // INTERNAL COLLECTION RETRIEVAL
    // ==================================================

    const loadRegions = useCallback(
        async (filters?: RegionFilters) => {

            const response =
                await regionService.getAll(filters);

            if (!response.success) {
                throw new Error(
                    response.message ||
                    "Unable to retrieve regions.",
                );
            }

            setRegions(response.data);

            return response.data;
        },
        [],
    );

    // ==================================================
    // FETCH REGIONS
    // ==================================================

    const fetchRegions = useCallback(
        async (
            filters?: RegionFilters,
        ): Promise<boolean> => {

            setLoading(true);

            try {
                await loadRegions(filters);

                return true;

            } catch (error) {

                setMessage(
                    getApiError(error).message,
                    "error",
                );

                return false;

            } finally {
                setLoading(false);
            }
        },
        [loadRegions, setMessage],
    );

    const ensureRegionsLoaded = useCallback(
        async (): Promise<boolean> => {

            if (regions.length > 0) {
                return true;
            }

            return fetchRegions();
        },
        [regions.length, fetchRegions],
    );

    // ==================================================
    // FETCH SINGLE REGION
    // ==================================================

    const fetchRegion = useCallback(
        async (
            regionId: string,
        ): Promise<Region | null> => {

            setLoading(true);

            try {

                const response =
                    await regionService.getById(regionId);

                if (!response.success) {

                    setMessage(
                        response.message ||
                        "Unable to retrieve region.",
                        "error",
                    );

                    return null;
                }

                return response.data;

            } catch (error) {

                setMessage(
                    getApiError(error).message,
                    "error",
                );

                return null;

            } finally {
                setLoading(false);
            }
        },
        [setMessage],
    );

    // ==================================================
    // FETCH REGION USERS
    // ==================================================

    const fetchRegionUsers = useCallback(
        async (
            regionId: string,
            filters?: RegionUserFilters,
        ): Promise<boolean> => {

            setLoading(true);

            try {

                const response =
                    await regionService.getUsers(
                        regionId,
                        filters,
                    );

                if (!response.success) {

                    setMessage(
                        response.message ||
                        "Unable to retrieve region users.",
                        "error",
                    );

                    return false;
                }

                setRegionUsers(response.data);

                setPagination({
                    ...response.pagination,

                    hasNextPage:
                        response.pagination.page <
                        response.pagination.totalPages,

                    hasPreviousPage:
                        response.pagination.page > 1,
                });

                return true;

            } catch (error) {

                setMessage(
                    getApiError(error).message,
                    "error",
                );

                return false;

            } finally {
                setLoading(false);
            }
        },
        [setMessage],
    );

    // ==================================================
    // REGION MUTATIONS
    // ==================================================

    const executeRegionMutation = useCallback(
        async (
            operation: () => Promise<{
                success: boolean;
                message?: string | null;
            }>,
            successMessage: string,
            failureMessage: string,
            afterSuccess: () => Promise<unknown>,
        ): Promise<boolean> => {

            setLoading(true);
            clearMessage();

            try {

                const response = await operation();

                if (!response.success) {

                    setMessage(
                        response.message ||
                        failureMessage,
                        "error",
                    );

                    return false;
                }

                const resultMessage =
                    response.message ||
                    successMessage;

                try {

                    await afterSuccess();

                    setMessage(
                        resultMessage,
                        "success",
                    );

                } catch {

                    setMessage(
                        `${resultMessage} Unable to refresh the region list. Please reload the page.`,
                        "warning",
                    );
                }

                return true;

            } catch (error) {

                setMessage(
                    getApiError(error).message,
                    "error",
                );

                return false;

            } finally {
                setLoading(false);
            }
        },
        [clearMessage, setMessage],
    );

    // ==================================================
    // CREATE REGION
    // ==================================================

    const createRegion = useCallback(
        (payload: CreateRegionDto) =>
            executeRegionMutation(
                () => regionService.create(payload),
                "Region created successfully.",
                "Unable to create region.",
                () => loadRegions(),
            ),
        [executeRegionMutation, loadRegions],
    );

    // ==================================================
    // UPDATE REGION
    // ==================================================

    const updateRegion = useCallback(
        (
            regionId: string,
            payload: UpdateRegionDto,
        ) =>
            executeRegionMutation(
                () => regionService.update(
                    regionId,
                    payload,
                ),
                "Region updated successfully.",
                "Unable to update region.",
                () => loadRegions(),
            ),
        [executeRegionMutation, loadRegions],
    );

    // ==================================================
    // DELETE REGION
    // ==================================================

    const deleteRegion = useCallback(
        (regionId: string) =>
            executeRegionMutation(
                () => regionService.delete(regionId),
                "Region deleted successfully.",
                "Unable to delete region.",
                async () => {

                    setRegions((current) =>
                        current.filter(
                            (region) =>
                                region.id !== regionId,
                        ),
                    );
                },
            ),
        [executeRegionMutation],
    );

    return (
        <RegionContext.Provider
            value={{
                regions,
                regionUsers,

                pagination,

                loading,

                message,
                messageType,
                setMessage,
                clearMessage,

                fetchRegions,
                fetchRegion,
                fetchRegionUsers,
                ensureRegionsLoaded,

                createRegion,
                updateRegion,
                deleteRegion,
            }}
        >
            {children}
        </RegionContext.Provider>
    );
};