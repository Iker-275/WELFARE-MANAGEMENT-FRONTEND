import {
    createContext,
    type ReactNode,
    useCallback,
    useState,
} from "react";

import { memberStatementService } from "../api/MemberStatementApi";

import type {
    MemberStatement,
    MemberStatementFilters,
} from "../types/MemberStatementType";

import type {
    FeedbackType,
} from "../components/customComponents/AlertMessage";

import {
    useOperationMessage,
} from "../hooks/useOperationMessage";

import { getApiError } from "../utils/apiError";

interface MemberStatementContextType {
    statement: MemberStatement | null;
    loading: boolean;
    message: string | null;
    messageType: FeedbackType;

    fetchMyStatement: (
        filters?: MemberStatementFilters
    ) => Promise<MemberStatement | null>;

    fetchMemberStatement: (
        memberId: string,
        filters?: MemberStatementFilters
    ) => Promise<MemberStatement | null>;

    fetchMyStatementPdf: (
        filters?: MemberStatementFilters
    ) => Promise<Blob | null>;

    fetchMemberStatementPdf: (
        memberId: string,
        filters?: MemberStatementFilters
    ) => Promise<Blob | null>;

    clearStatement: () => void;
    clearMessage: () => void;
}

export const MemberStatementContext =
    createContext<
        MemberStatementContextType | undefined
    >(undefined);

interface MemberStatementProviderProps {
    children: ReactNode;
}

export const MemberStatementProvider = ({
    children,
}: MemberStatementProviderProps) => {

    const [statement, setStatement] =
        useState<MemberStatement | null>(null);

    const [loading, setLoading] =
        useState(false);

    const {
        message,
        messageType,
        setErrorMessage,
        setSuccessMessage,
        clearMessage,
    } = useOperationMessage(null);

    // ==================================================
    // RETRIEVE STATEMENT
    // ==================================================

    const fetchStatement = useCallback(
        async (
            request: () => Promise<{
                success: boolean;
                message: string;
                data: MemberStatement;
            }>
        ): Promise<MemberStatement | null> => {

            setLoading(true);
            clearMessage();
            setStatement(null);

            try {
                const response = await request();

                if (!response.success) {
                    setErrorMessage(
                        response.message ||
                        "Unable to retrieve member statement."
                    );

                    return null;
                }

                setStatement(response.data);

                return response.data;

            } catch (error) {

                setErrorMessage(
                    getApiError(error).message
                );

                return null;

            } finally {
                setLoading(false);
            }
        },
        [clearMessage, setErrorMessage]
    );

    // ==================================================
    // MY STATEMENT
    // ==================================================

    const fetchMyStatement = useCallback(
        (filters?: MemberStatementFilters) =>
            fetchStatement(() =>
                memberStatementService.getMyStatement(
                    filters
                )
            ),
        [fetchStatement]
    );

    // ==================================================
    // ADMIN MEMBER STATEMENT
    // ==================================================

    const fetchMemberStatement = useCallback(
        (
            memberId: string,
            filters?: MemberStatementFilters
        ) =>
            fetchStatement(() =>
                memberStatementService.getMemberStatement(
                    memberId,
                    filters
                )
            ),
        [fetchStatement]
    );

    // ==================================================
    // RETRIEVE STATEMENT PDF
    // ==================================================

    const fetchStatementPdf = useCallback(
        async (
            request: () => Promise<Blob>
        ): Promise<Blob | null> => {

            setLoading(true);
            clearMessage();

            try {
                const blob = await request();

                if (!(blob instanceof Blob) || blob.size === 0) {
                    setErrorMessage(
                        "The generated statement PDF is empty or invalid."
                    );

                    return null;
                }

                setSuccessMessage(
                    "Member statement PDF retrieved successfully."
                );

                return blob;

            } catch (error) {

                setErrorMessage(
                    getApiError(error).message
                );

                return null;

            } finally {
                setLoading(false);
            }
        },
        [
            clearMessage,
            setErrorMessage,
            setSuccessMessage,
        ]
    );

    // ==================================================
    // MY STATEMENT PDF
    // ==================================================

    const fetchMyStatementPdf = useCallback(
        (filters?: MemberStatementFilters) =>
            fetchStatementPdf(() =>
                memberStatementService.getMyStatementPdf(
                    filters
                )
            ),
        [fetchStatementPdf]
    );

    // ==================================================
    // ADMIN MEMBER STATEMENT PDF
    // ==================================================

    const fetchMemberStatementPdf = useCallback(
        (
            memberId: string,
            filters?: MemberStatementFilters
        ) =>
            fetchStatementPdf(() =>
                memberStatementService.getMemberStatementPdf(
                    memberId,
                    filters
                )
            ),
        [fetchStatementPdf]
    );

    const clearStatement = useCallback(() => {
        setStatement(null);
    }, []);

    return (
        <MemberStatementContext.Provider
            value={{
                statement,
                loading,
                message,
                messageType,

                fetchMyStatement,
                fetchMemberStatement,

                fetchMyStatementPdf,
                fetchMemberStatementPdf,

                clearStatement,
                clearMessage,
            }}
        >
            {children}
        </MemberStatementContext.Provider>
    );
};