import {
    createContext,
    useCallback,
    useRef,
    useState,
} from "react";

import type {
    ReactNode,
} from "react";

import meetingService from "../api/MeetingApi";

import {
    getApiError,
} from "../utils/apiError";

import type {
    Meeting,
    MeetingFilters,
    MeetingPagination,
    MeetingStatusHistory,
    CreateMeetingDto,
    UpdateMeetingDto,
    RescheduleMeetingDto,
    CancelMeetingDto,
    MeetingResponse,
} from "../types/MeetingType";

interface MeetingContextType {
    meetings: Meeting[];

    selectedMeeting: Meeting | null;

    history: MeetingStatusHistory[];

    pagination: MeetingPagination;

    loading: boolean;

    detailsLoading: boolean;

    historyLoading: boolean;

    submitting: boolean;

    error: string;

    message: string;

    fetchMeetings: (
        filters?: MeetingFilters,
    ) => Promise<void>;

    fetchMeeting: (
        id: string,
    ) => Promise<Meeting | null>;

    fetchHistory: (
        id: string,
    ) => Promise<void>;

    createMeeting: (
        payload: CreateMeetingDto,
    ) => Promise<Meeting | null>;

    updateMeeting: (
        id: string,
        payload: UpdateMeetingDto,
    ) => Promise<Meeting | null>;

    scheduleMeeting: (
        id: string,
    ) => Promise<Meeting | null>;

    rescheduleMeeting: (
        id: string,
        payload: RescheduleMeetingDto,
    ) => Promise<Meeting | null>;

    cancelMeeting: (
        id: string,
        payload: CancelMeetingDto,
    ) => Promise<Meeting | null>;

    startMeeting: (
        id: string,
    ) => Promise<Meeting | null>;

    completeMeeting: (
        id: string,
    ) => Promise<Meeting | null>;

    clearMessage: () => void;

    clearSelectedMeeting: () => void;
}

export const MeetingContext =
    createContext<MeetingContextType | null>(
        null,
    );

const initialPagination: MeetingPagination = {
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 0,
    hasNext: false,
    hasPrevious: false,
};

export function MeetingProvider({
    children,
}: {
    children: ReactNode;
}) {
    const [meetings, setMeetings] =
        useState<Meeting[]>([]);

    const [selectedMeeting, setSelectedMeeting] =
        useState<Meeting | null>(null);

    const [history, setHistory] =
        useState<MeetingStatusHistory[]>([]);

    const [pagination, setPagination] =
        useState(initialPagination);

    const [loading, setLoading] =
        useState(false);

    const [detailsLoading, setDetailsLoading] =
        useState(false);

    const [historyLoading, setHistoryLoading] =
        useState(false);

    const [submitting, setSubmitting] =
        useState(false);

    const [error, setError] =
        useState("");

    const [message, setMessage] =
        useState("");

    const listRequest = useRef(0);

    const detailRequest = useRef(0);

    const historyRequest = useRef(0);

    const mutationLock = useRef(false);

    const clearMessage = useCallback(() => {
        setError("");
        setMessage("");
    }, []);

    const clearSelectedMeeting =
        useCallback(() => {
            detailRequest.current++;
            historyRequest.current++;

            setSelectedMeeting(null);
            setHistory([]);

            setDetailsLoading(false);
            setHistoryLoading(false);
        }, []);

    const fetchMeetings = useCallback(
        async (
            filters: MeetingFilters = {},
        ) => {
            const requestId =
                ++listRequest.current;

            try {
                setLoading(true);
                setError("");

                const response =
                    await meetingService.getAll(
                        filters,
                    );

                if (
                    requestId !==
                    listRequest.current
                ) {
                    return;
                }

                if (
                    !response.success ||
                    !Array.isArray(
                        response.data?.data,
                    )
                ) {
                    throw new Error(
                        response.message ||
                        "Invalid meeting list response.",
                    );
                }

                const result = response.data;

                setMeetings(result.data);

                setPagination({
                    page: result.page,
                    limit: result.limit,
                    total: result.total,
                    totalPages: result.totalPages,
                    hasNext: result.hasNext,
                    hasPrevious:
                        result.hasPrevious,
                });
            } catch (error) {
                if (
                    requestId ===
                    listRequest.current
                ) {
                    setMeetings([]);

                    setPagination(
                        initialPagination,
                    );

                    setError(
                        getApiError(error).message,
                    );
                }
            } finally {
                if (
                    requestId ===
                    listRequest.current
                ) {
                    setLoading(false);
                }
            }
        },
        [],
    );

    const fetchMeeting = useCallback(
        async (id: string) => {
            const requestId =
                ++detailRequest.current;

            try {
                setDetailsLoading(true);
                setError("");
                setSelectedMeeting(null);

                const response =
                    await meetingService.getById(
                        id,
                    );

                if (
                    requestId !==
                    detailRequest.current
                ) {
                    return null;
                }

                if (
                    !response.success ||
                    !response.data?.id
                ) {
                    throw new Error(
                        response.message ||
                        "Meeting not found.",
                    );
                }

                setSelectedMeeting(
                    response.data,
                );

                return response.data;
            } catch (error) {
                if (
                    requestId ===
                    detailRequest.current
                ) {
                    setError(
                        getApiError(error).message,
                    );
                }

                return null;
            } finally {
                if (
                    requestId ===
                    detailRequest.current
                ) {
                    setDetailsLoading(false);
                }
            }
        },
        [],
    );

    const fetchHistory = useCallback(
        async (id: string) => {
            const requestId =
                ++historyRequest.current;

            try {
                setHistoryLoading(true);
                setHistory([]);

                const response =
                    await meetingService.getHistory(
                        id,
                    );

                if (
                    requestId !==
                    historyRequest.current
                ) {
                    return;
                }

                if (
                    !response.success ||
                    !Array.isArray(response.data)
                ) {
                    throw new Error(
                        response.message ||
                        "Unable to load meeting history.",
                    );
                }

                setHistory(response.data);
            } catch (error) {
                if (
                    requestId ===
                    historyRequest.current
                ) {
                    setError(
                        getApiError(error).message,
                    );
                }
            } finally {
                if (
                    requestId ===
                    historyRequest.current
                ) {
                    setHistoryLoading(false);
                }
            }
        },
        [],
    );

    const executeMutation = useCallback(
        async (
            operation: () => Promise<
                MeetingResponse<Meeting>
            >,
        ): Promise<Meeting | null> => {
            if (mutationLock.current) {
                return null;
            }

            mutationLock.current = true;

            try {
                setSubmitting(true);
                setError("");
                setMessage("");

                const response =
                    await operation();

                if (
                    !response.success ||
                    !response.data?.id
                ) {
                    throw new Error(
                        response.message ||
                        "Meeting operation failed.",
                    );
                }

                const meeting = response.data;

                detailRequest.current++;

                setDetailsLoading(false);

                setSelectedMeeting(meeting);

                setMeetings((previous) =>
                    previous.map((item) =>
                        item.id === meeting.id
                            ? meeting
                            : item,
                    ),
                );

                setMessage(
                    response.message ||
                    "Meeting updated successfully.",
                );

                return meeting;
            } catch (error) {
                setError(
                    getApiError(error).message,
                );

                return null;
            } finally {
                mutationLock.current = false;

                setSubmitting(false);
            }
        },
        [],
    );

    const createMeeting = useCallback(
        (payload: CreateMeetingDto) =>
            executeMutation(() =>
                meetingService.create(payload),
            ),
        [executeMutation],
    );

    const updateMeeting = useCallback(
        (
            id: string,
            payload: UpdateMeetingDto,
        ) =>
            executeMutation(() =>
                meetingService.update(
                    id,
                    payload,
                ),
            ),
        [executeMutation],
    );

    const scheduleMeeting = useCallback(
        (id: string) =>
            executeMutation(() =>
                meetingService.schedule(id),
            ),
        [executeMutation],
    );

    const rescheduleMeeting = useCallback(
        (
            id: string,
            payload: RescheduleMeetingDto,
        ) =>
            executeMutation(() =>
                meetingService.reschedule(
                    id,
                    payload,
                ),
            ),
        [executeMutation],
    );

    const cancelMeeting = useCallback(
        (
            id: string,
            payload: CancelMeetingDto,
        ) =>
            executeMutation(() =>
                meetingService.cancel(
                    id,
                    payload,
                ),
            ),
        [executeMutation],
    );

    const startMeeting = useCallback(
        (id: string) =>
            executeMutation(() =>
                meetingService.start(id),
            ),
        [executeMutation],
    );

    const completeMeeting = useCallback(
        (id: string) =>
            executeMutation(() =>
                meetingService.complete(id),
            ),
        [executeMutation],
    );

    return (
        <MeetingContext.Provider
            value={{
                meetings,
                selectedMeeting,
                history,
                pagination,

                loading,
                detailsLoading,
                historyLoading,
                submitting,

                error,
                message,

                fetchMeetings,
                fetchMeeting,
                fetchHistory,

                createMeeting,
                updateMeeting,
                scheduleMeeting,
                rescheduleMeeting,
                cancelMeeting,
                startMeeting,
                completeMeeting,

                clearMessage,
                clearSelectedMeeting,
            }}
        >
            {children}
        </MeetingContext.Provider>
    );
}