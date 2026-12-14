import {
    createContext,
    useCallback,
    useRef,
    useState,
} from "react";

import type {
    ReactNode,
    Dispatch,
    SetStateAction,
} from "react";

import organizationPositionService
    from "../api/OrganizationPositionApi";

import type {
    OrganizationPosition,
    OrganizationPositionFilters,
    CreateOrganizationPositionDto,
    UpdateOrganizationPositionDto,
    OrganizationPositionResponse,
} from "../types/OrganizationPositionType";

import type {
    Pagination,
} from "../types/SharedTypes";

import { getApiError } from "../utils/apiError";

interface OrganizationPositionContextType {

    positions: OrganizationPosition[];

    selectedPosition: OrganizationPosition | null;

    pagination: Pagination | null;

    loading: boolean;
    submitting: boolean;

    message: string;
    error: string;

    setMessage: Dispatch<SetStateAction<string>>;

    fetchPositions: (
        filters?: OrganizationPositionFilters
    ) => Promise<boolean>;

    fetchPosition: (
        id: string
    ) => Promise<OrganizationPosition | null>;

    createPosition: (
        payload: CreateOrganizationPositionDto
    ) => Promise<boolean>;

    updatePosition: (
        id: string,
        payload: UpdateOrganizationPositionDto
    ) => Promise<boolean>;

    activatePosition: (
        id: string
    ) => Promise<boolean>;

    deactivatePosition: (
        id: string
    ) => Promise<boolean>;

    clearMessage: () => void;
}

export const OrganizationPositionContext =
    createContext<OrganizationPositionContextType | null>(
        null
    );

export const OrganizationPositionProvider = ({
    children,
}: {
    children: ReactNode;
}) => {

    const [positions, setPositions] =
        useState<OrganizationPosition[]>([]);

    const [selectedPosition, setSelectedPosition] =
        useState<OrganizationPosition | null>(null);

    const [pagination, setPagination] =
        useState<Pagination | null>(null);

    const [loading, setLoading] =
        useState(false);

    const [submitting, setSubmitting] =
        useState(false);

    const [message, setMessage] =
        useState("");

    const [error, setError] =
        useState("");

    const filtersRef =
        useRef<OrganizationPositionFilters>({
            page: 1,
            limit: 20,
        });

    const listRequestRef = useRef(0);

    const detailRequestRef = useRef(0);

    const mutationRef = useRef(false);

    // ======================================================
    // CLEAR MESSAGES
    // ======================================================

    const clearMessage = useCallback(() => {

        setMessage("");
        setError("");

    }, []);

    // ======================================================
    // FETCH POSITIONS
    // ======================================================

    const fetchPositions = useCallback(
        async (
            filters?: OrganizationPositionFilters
        ): Promise<boolean> => {

            const requestId =
                ++listRequestRef.current;

            const currentFilters = filters ?? {
                page: 1,
                limit: 20,
            };

            filtersRef.current = currentFilters;

            try {

                setLoading(true);
                setError("");

                const response =
                    await organizationPositionService.getAll(
                        currentFilters
                    );

                if (
                    requestId !== listRequestRef.current
                ) {
                    return false;
                }

                if (!response.success) {

                    setError(response.message);

                    return false;
                }

                const result = response.data;

                setPositions(result.data);

                setPagination({
                    page: result.page,
                    limit: result.limit,
                    total: result.total,
                    totalPages: result.totalPages,

                    hasNextPage:
                        result.page < result.totalPages,

                    hasPreviousPage:
                        result.page > 1,
                });

                return true;

            } catch (error) {

                if (
                    requestId === listRequestRef.current
                ) {
                    setError(
                        getApiError(error).message
                    );
                }

                return false;

            } finally {

                if (
                    requestId === listRequestRef.current
                ) {
                    setLoading(false);
                }
            }
        },
        []
    );

    // ======================================================
    // FETCH SINGLE POSITION
    // ======================================================

    const fetchPosition = useCallback(
        async (
            id: string
        ): Promise<OrganizationPosition | null> => {

            const requestId =
                ++detailRequestRef.current;

            try {

                setSelectedPosition(null);
                setError("");

                const response =
                    await organizationPositionService.getById(
                        id
                    );

                if (
                    requestId !== detailRequestRef.current
                ) {
                    return null;
                }

                if (!response.success) {

                    setError(response.message);

                    return null;
                }

                setSelectedPosition(response.data);

                return response.data;

            } catch (error) {

                if (
                    requestId === detailRequestRef.current
                ) {
                    setError(
                        getApiError(error).message
                    );
                }

                return null;
            }
        },
        []
    );

    // ======================================================
    // EXECUTE MUTATION
    // ======================================================

    const executeMutation = useCallback(
        async (
            action: () => Promise<
                OrganizationPositionResponse
            >
        ): Promise<boolean> => {

            if (mutationRef.current) {
                return false;
            }

            mutationRef.current = true;

            try {

                setSubmitting(true);

                clearMessage();

                const response = await action();

                if (!response.success) {

                    setError(response.message);

                    return false;
                }

                const updatedPosition =
                    response.data;

                setSelectedPosition((current) =>
                    current?.id === updatedPosition.id
                        ? updatedPosition
                        : current
                );

                await fetchPositions(
                    filtersRef.current
                );

                setMessage(response.message);

                return true;

            } catch (error) {

                setError(
                    getApiError(error).message
                );

                return false;

            } finally {

                mutationRef.current = false;

                setSubmitting(false);
            }
        },
        [clearMessage, fetchPositions]
    );

    // ======================================================
    // CREATE POSITION
    // ======================================================

    const createPosition = useCallback(
        (
            payload: CreateOrganizationPositionDto
        ) => executeMutation(
            () => organizationPositionService.create(
                payload
            )
        ),
        [executeMutation]
    );

    // ======================================================
    // UPDATE POSITION
    // ======================================================

    const updatePosition = useCallback(
        (
            id: string,
            payload: UpdateOrganizationPositionDto
        ) => executeMutation(
            () => organizationPositionService.update(
                id,
                payload
            )
        ),
        [executeMutation]
    );

    // ======================================================
    // ACTIVATE POSITION
    // ======================================================

    const activatePosition = useCallback(
        (id: string) => executeMutation(
            () => organizationPositionService.activate(id)
        ),
        [executeMutation]
    );

    // ======================================================
    // DEACTIVATE POSITION
    // ======================================================

    const deactivatePosition = useCallback(
        (id: string) => executeMutation(
            () => organizationPositionService.deactivate(id)
        ),
        [executeMutation]
    );

    return (
        <OrganizationPositionContext.Provider
            value={{
                positions,
                selectedPosition,
                pagination,

                loading,
                submitting,

                message,
                error,
                setMessage,

                fetchPositions,
                fetchPosition,

                createPosition,
                updatePosition,
                activatePosition,
                deactivatePosition,

                clearMessage,
            }}
        >
            {children}
        </OrganizationPositionContext.Provider>
    );
};