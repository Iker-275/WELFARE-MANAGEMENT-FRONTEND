import {
    createContext,
    useCallback,
    useRef,
    useState,
} from "react";

import type { ReactNode } from "react";

import organizationAssignmentService
    from "../api/OrganizationAssignmentApi";

import type {
    OrganizationAssignment,
    OrganizationAssignmentFilters,
    OrganizationAssignmentResponse,
    OrganizationAssignmentsResponse,
    CreateOrganizationAssignmentDto,
    UpdateOrganizationAssignmentDto,
    ResolveOrganizationApproversDto,
} from "../types/OrganizationAssignmentType";

import type {
    Pagination,
} from "../types/SharedTypes";

import { getApiError } from "../utils/apiError";

type AssignmentListSource =
    | {
        type: "ALL";
    }
    | {
        type: "USER";
        id: string;
    }
    | {
        type: "POSITION";
        id: string;
    };

interface OrganizationAssignmentContextType {

    assignments: OrganizationAssignment[];

    selectedAssignment: OrganizationAssignment | null;

    pagination: Pagination | null;

    resolvedApprovers: unknown;

    loading: boolean;
    submitting: boolean;
    resolving: boolean;

    message: string;
    error: string;

    fetchAssignments: (
        filters?: OrganizationAssignmentFilters
    ) => Promise<boolean>;

    fetchAssignment: (
        id: string
    ) => Promise<OrganizationAssignment | null>;

    fetchUserAssignments: (
        userId: string,
        filters?: OrganizationAssignmentFilters
    ) => Promise<boolean>;

    fetchPositionAssignments: (
        positionId: string,
        filters?: OrganizationAssignmentFilters
    ) => Promise<boolean>;

    createAssignment: (
        payload: CreateOrganizationAssignmentDto
    ) => Promise<boolean>;

    updateAssignment: (
        id: string,
        payload: UpdateOrganizationAssignmentDto
    ) => Promise<boolean>;

    revokeAssignment: (
        id: string
    ) => Promise<boolean>;

    resolveApprovers: (
        filters: ResolveOrganizationApproversDto
    ) => Promise<boolean>;

    clearMessage: () => void;
}

export const OrganizationAssignmentContext =
    createContext<OrganizationAssignmentContextType | null>(
        null
    );

export const OrganizationAssignmentProvider = ({
    children,
}: {
    children: ReactNode;
}) => {

    const [assignments, setAssignments] =
        useState<OrganizationAssignment[]>([]);

    const [selectedAssignment, setSelectedAssignment] =
        useState<OrganizationAssignment | null>(null);

    const [pagination, setPagination] =
        useState<Pagination | null>(null);

    const [resolvedApprovers, setResolvedApprovers] =
        useState<unknown>(null);

    const [loading, setLoading] =
        useState(false);

    const [submitting, setSubmitting] =
        useState(false);

    const [resolving, setResolving] =
        useState(false);

    const [message, setMessage] =
        useState("");

    const [error, setError] =
        useState("");

    const listSourceRef =
        useRef<AssignmentListSource>({
            type: "ALL",
        });

    const filtersRef =
        useRef<OrganizationAssignmentFilters>({
            page: 1,
            limit: 20,
        });

    const listRequestRef = useRef(0);

    const detailRequestRef = useRef(0);

    const resolverRequestRef = useRef(0);

    const mutationRef = useRef(false);

    // ======================================================
    // CLEAR MESSAGES
    // ======================================================

    const clearMessage = useCallback(() => {

        setMessage("");
        setError("");

    }, []);

    // ======================================================
    // FETCH ASSIGNMENT COLLECTION
    // ======================================================

    const fetchCollection = useCallback(
        async (
            source: AssignmentListSource,
            filters?: OrganizationAssignmentFilters
        ): Promise<boolean> => {

            const requestId =
                ++listRequestRef.current;

            const currentFilters = filters ?? {
                page: 1,
                limit: 20,
            };

            listSourceRef.current = source;

            filtersRef.current = currentFilters;

            try {

                setLoading(true);
                setError("");

                let response:
                    OrganizationAssignmentsResponse;

                switch (source.type) {

                    case "USER":

                        response =
                            await organizationAssignmentService
                                .getByUser(
                                    source.id,
                                    currentFilters
                                );

                        break;

                    case "POSITION":

                        response =
                            await organizationAssignmentService
                                .getByPosition(
                                    source.id,
                                    currentFilters
                                );

                        break;

                    default:

                        response =
                            await organizationAssignmentService
                                .getAll(currentFilters);
                }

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

                setAssignments(result.data);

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
    // FETCH ALL ASSIGNMENTS
    // ======================================================

    const fetchAssignments = useCallback(
        (
            filters?: OrganizationAssignmentFilters
        ) => fetchCollection(
            { type: "ALL" },
            filters
        ),
        [fetchCollection]
    );

    // ======================================================
    // FETCH USER ASSIGNMENTS
    // ======================================================

    const fetchUserAssignments = useCallback(
        (
            userId: string,
            filters?: OrganizationAssignmentFilters
        ) => fetchCollection(
            {
                type: "USER",
                id: userId,
            },
            filters
        ),
        [fetchCollection]
    );

    // ======================================================
    // FETCH POSITION ASSIGNMENTS
    // ======================================================

    const fetchPositionAssignments = useCallback(
        (
            positionId: string,
            filters?: OrganizationAssignmentFilters
        ) => fetchCollection(
            {
                type: "POSITION",
                id: positionId,
            },
            filters
        ),
        [fetchCollection]
    );

    // ======================================================
    // FETCH SINGLE ASSIGNMENT
    // ======================================================

    const fetchAssignment = useCallback(
        async (
            id: string
        ): Promise<OrganizationAssignment | null> => {

            const requestId =
                ++detailRequestRef.current;

            try {

                setSelectedAssignment(null);
                setError("");

                const response =
                    await organizationAssignmentService
                        .getById(id);

                if (
                    requestId !== detailRequestRef.current
                ) {
                    return null;
                }

                if (!response.success) {

                    setError(response.message);

                    return null;
                }

                setSelectedAssignment(response.data);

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
                OrganizationAssignmentResponse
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

                const updatedAssignment =
                    response.data;

                setSelectedAssignment((current) =>
                    current?.id === updatedAssignment.id
                        ? updatedAssignment
                        : current
                );

                // Invalidate previously resolved approvers.

                ++resolverRequestRef.current;

                setResolvedApprovers(null);
                setResolving(false);

                await fetchCollection(
                    listSourceRef.current,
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
        [clearMessage, fetchCollection]
    );

    // ======================================================
    // CREATE ASSIGNMENT
    // ======================================================

    const createAssignment = useCallback(
        (
            payload: CreateOrganizationAssignmentDto
        ) => executeMutation(
            () => organizationAssignmentService.create(
                payload
            )
        ),
        [executeMutation]
    );

    // ======================================================
    // UPDATE ASSIGNMENT
    // ======================================================

    const updateAssignment = useCallback(
        (
            id: string,
            payload: UpdateOrganizationAssignmentDto
        ) => executeMutation(
            () => organizationAssignmentService.update(
                id,
                payload
            )
        ),
        [executeMutation]
    );

    // ======================================================
    // REVOKE ASSIGNMENT
    // ======================================================

    const revokeAssignment = useCallback(
        (id: string) => executeMutation(
            () => organizationAssignmentService.revoke(id)
        ),
        [executeMutation]
    );

    // ======================================================
    // RESOLVE APPROVERS
    // ======================================================

    const resolveApprovers = useCallback(
        async (
            filters: ResolveOrganizationApproversDto
        ): Promise<boolean> => {

            const requestId =
                ++resolverRequestRef.current;

            try {

                setResolving(true);
                setResolvedApprovers(null);

                clearMessage();

                const response =
                    await organizationAssignmentService
                        .resolveApprovers(filters);

                if (
                    requestId !== resolverRequestRef.current
                ) {
                    return false;
                }

                if (!response.success) {

                    setError(response.message);

                    return false;
                }

                setResolvedApprovers(response.data);

                setMessage(response.message);

                return true;

            } catch (error) {

                if (
                    requestId === resolverRequestRef.current
                ) {
                    setError(
                        getApiError(error).message
                    );
                }

                return false;

            } finally {

                if (
                    requestId === resolverRequestRef.current
                ) {
                    setResolving(false);
                }
            }
        },
        [clearMessage]
    );

    return (
        <OrganizationAssignmentContext.Provider
            value={{
                assignments,
                selectedAssignment,
                pagination,

                resolvedApprovers,

                loading,
                submitting,
                resolving,

                message,
                error,

                fetchAssignments,
                fetchAssignment,
                fetchUserAssignments,
                fetchPositionAssignments,

                createAssignment,
                updateAssignment,
                revokeAssignment,

                resolveApprovers,

                clearMessage,
            }}
        >
            {children}
        </OrganizationAssignmentContext.Provider>
    );
};