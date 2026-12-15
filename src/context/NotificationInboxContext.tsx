
import {
    createContext,
    useCallback,
    useRef,
    useState,
} from "react";

import type { ReactNode } from "react";

import notificationService from "../api/NotificationApi";

import type {
    InboxNotification,
    InboxNotificationFilters,
    NotificationPagination,
} from "../types/NotificationType";

import {
    createNotificationPagination,
    unwrapNotificationResponse,
} from "../utils/notificationUtils";

import { getApiError } from "../utils/apiError";

interface NotificationInboxContextValue {
    notifications: InboxNotification[];
    recentNotifications: InboxNotification[];
    selectedNotification: InboxNotification | null;

    unreadCount: number;

    pagination: NotificationPagination;

    loading: boolean;
    recentLoading: boolean;
    detailLoading: boolean;
    submitting: boolean;

    message: string | null;
    error: string | null;
    recentError: string | null;

    fetchNotifications: (
        filters?: InboxNotificationFilters,
    ) => Promise<void>;

    fetchRecentNotifications: () => Promise<void>;

    fetchNotification: (
        notificationId: string,
    ) => Promise<InboxNotification | null>;

    fetchUnreadCount: () => Promise<void>;

    markAsRead: (
        notificationId: string,
    ) => Promise<boolean>;

    markAsUnread: (
        notificationId: string,
    ) => Promise<boolean>;

    markAllAsRead: () => Promise<boolean>;

    clearMessage: () => void;
    resetInbox: () => void;
}

export const NotificationInboxContext =
    createContext<NotificationInboxContextValue | undefined>(
        undefined,
    );

export function NotificationInboxProvider({
    children,
}: {
    children: ReactNode;
}) {
    const [notifications, setNotifications] = useState<
        InboxNotification[]
    >([]);

    const [recentNotifications, setRecentNotifications] =
        useState<InboxNotification[]>([]);

    const [selectedNotification, setSelectedNotification] =
        useState<InboxNotification | null>(null);

    const [unreadCount, setUnreadCount] = useState(0);

    const [pagination, setPagination] = useState(
        createNotificationPagination(),
    );

    const [loading, setLoading] = useState(false);

    const [recentLoading, setRecentLoading] =
        useState(false);

    const [detailLoading, setDetailLoading] =
        useState(false);

    const [submitting, setSubmitting] = useState(false);

    const [message, setMessage] =
        useState<string | null>(null);

    const [error, setError] =
        useState<string | null>(null);

    const [recentError, setRecentError] =
        useState<string | null>(null);

    const filtersRef = useRef<InboxNotificationFilters>({
        page: 1,
        limit: 20,
    });

    const listLoaded = useRef(false);
    const recentLoaded = useRef(false);

    const listRequest = useRef(0);
    const recentRequest = useRef(0);
    const detailRequest = useRef(0);
    const countRequest = useRef(0);

    const mutationLock = useRef(false);
    const sessionVersion = useRef(0);

    // ==================================================
    // FETCH PERSONAL INBOX
    // ==================================================

    const fetchNotifications = useCallback(
        async (
            filters: InboxNotificationFilters =
                filtersRef.current,
        ) => {
            const requestId = ++listRequest.current;

            filtersRef.current = {
                page: 1,
                limit: 20,
                ...filters,
            };

            listLoaded.current = true;

            setLoading(true);
            setError(null);

            try {
                const data = unwrapNotificationResponse(
                    await notificationService.getMyNotifications(
                        filtersRef.current,
                    ),
                );

                if (requestId !== listRequest.current) {
                    return;
                }

                setNotifications(data.notifications);
                setPagination(data.pagination);
            } catch (err) {
                if (requestId === listRequest.current) {
                    setError(getApiError(err).message);
                    setNotifications([]);
                }
            } finally {
                if (requestId === listRequest.current) {
                    setLoading(false);
                }
            }
        },
        [],
    );

    // ==================================================
    // FETCH RECENT NOTIFICATIONS
    // ==================================================

    const fetchRecentNotifications = useCallback(
        async () => {
            const requestId = ++recentRequest.current;

            recentLoaded.current = true;

            setRecentLoading(true);
            setRecentError(null);

            try {
                const data = unwrapNotificationResponse(
                    await notificationService.getMyNotifications({
                        page: 1,
                        limit: 5,
                    }),
                );

                if (requestId === recentRequest.current) {
                    setRecentNotifications(data.notifications);
                }
            } catch (err) {
                if (requestId === recentRequest.current) {
                    setRecentError(getApiError(err).message);
                }
            } finally {
                if (requestId === recentRequest.current) {
                    setRecentLoading(false);
                }
            }
        },
        [],
    );

    // ==================================================
    // FETCH UNREAD COUNT
    // ==================================================

    const fetchUnreadCount = useCallback(async () => {
        const requestId = ++countRequest.current;

        try {
            const data = unwrapNotificationResponse(
                await notificationService.getUnreadCount(),
            );

            if (requestId === countRequest.current) {
                setUnreadCount(data.unreadCount);
            }
        } catch (err) {
            if (requestId === countRequest.current) {
                setRecentError(getApiError(err).message);
            }
        }
    }, []);

    // ==================================================
    // FETCH PERSONAL NOTIFICATION DETAILS
    // ==================================================

    const fetchNotification = useCallback(
        async (notificationId: string) => {
            const requestId = ++detailRequest.current;

            setDetailLoading(true);
            setSelectedNotification(null);
            setError(null);

            try {
                const data = unwrapNotificationResponse(
                    await notificationService.getMyNotification(
                        notificationId,
                    ),
                );

                if (requestId !== detailRequest.current) {
                    return null;
                }

                setSelectedNotification(data);

                return data;
            } catch (err) {
                if (requestId === detailRequest.current) {
                    setError(getApiError(err).message);
                }

                return null;
            } finally {
                if (requestId === detailRequest.current) {
                    setDetailLoading(false);
                }
            }
        },
        [],
    );

    // ==================================================
    // REFRESH LOADED INBOX DATA
    // ==================================================

    const refreshInbox = useCallback(async () => {
        const requests: Promise<void>[] = [
            fetchUnreadCount(),
        ];

        if (listLoaded.current) {
            requests.push(
                fetchNotifications(filtersRef.current),
            );
        }

        if (recentLoaded.current) {
            requests.push(fetchRecentNotifications());
        }

        await Promise.all(requests);
    }, [
        fetchNotifications,
        fetchRecentNotifications,
        fetchUnreadCount,
    ]);

    // ==================================================
    // READ / UNREAD MUTATIONS
    // ==================================================

    const updateReadStatus = useCallback(
        async (
            notificationId: string,
            isRead: boolean,
        ): Promise<boolean> => {
            if (mutationLock.current) return false;

            mutationLock.current = true;

            const version = sessionVersion.current;

            setSubmitting(true);
            setMessage(null);
            setError(null);

            try {
                const response = isRead
                    ? await notificationService.markAsRead(
                          notificationId,
                      )
                    : await notificationService.markAsUnread(
                          notificationId,
                      );

                const updated =
                    unwrapNotificationResponse(response);

                if (version !== sessionVersion.current) {
                    return false;
                }

                setSelectedNotification((current) =>
                    current?.id === updated.id
                        ? updated
                        : current,
                );

                setMessage(response.message);

                await refreshInbox();

                return version === sessionVersion.current;
            } catch (err) {
                if (version === sessionVersion.current) {
                    setError(getApiError(err).message);
                }

                return false;
            } finally {
                if (version === sessionVersion.current) {
                    mutationLock.current = false;
                    setSubmitting(false);
                }
            }
        },
        [refreshInbox],
    );

    const markAsRead = useCallback(
        (notificationId: string) =>
            updateReadStatus(notificationId, true),
        [updateReadStatus],
    );

    const markAsUnread = useCallback(
        (notificationId: string) =>
            updateReadStatus(notificationId, false),
        [updateReadStatus],
    );

    // ==================================================
    // MARK ALL AS READ
    // ==================================================

    const markAllAsRead = useCallback(
        async (): Promise<boolean> => {
            if (mutationLock.current) return false;

            mutationLock.current = true;

            const version = sessionVersion.current;

            setSubmitting(true);
            setMessage(null);
            setError(null);

            try {
                const response =
                    await notificationService.markAllAsRead();

                unwrapNotificationResponse(response);

                if (version !== sessionVersion.current) {
                    return false;
                }

                setSelectedNotification(null);
                setMessage(response.message);

                await refreshInbox();

                return version === sessionVersion.current;
            } catch (err) {
                if (version === sessionVersion.current) {
                    setError(getApiError(err).message);
                }

                return false;
            } finally {
                if (version === sessionVersion.current) {
                    mutationLock.current = false;
                    setSubmitting(false);
                }
            }
        },
        [refreshInbox],
    );

    // ==================================================
    // RESET AND FEEDBACK
    // ==================================================

    const clearMessage = useCallback(() => {
        setMessage(null);
        setError(null);
    }, []);

    const resetInbox = useCallback(() => {
        sessionVersion.current++;

        listRequest.current++;
        recentRequest.current++;
        detailRequest.current++;
        countRequest.current++;

        listLoaded.current = false;
        recentLoaded.current = false;
        mutationLock.current = false;

        filtersRef.current = {
            page: 1,
            limit: 20,
        };

        setNotifications([]);
        setRecentNotifications([]);
        setSelectedNotification(null);
        setUnreadCount(0);
        setPagination(createNotificationPagination());

        setLoading(false);
        setRecentLoading(false);
        setDetailLoading(false);
        setSubmitting(false);

        setMessage(null);
        setError(null);
        setRecentError(null);
    }, []);

    return (
        <NotificationInboxContext.Provider
            value={{
                notifications,
                recentNotifications,
                selectedNotification,
                unreadCount,
                pagination,
                loading,
                recentLoading,
                detailLoading,
                submitting,
                message,
                error,
                recentError,
                fetchNotifications,
                fetchRecentNotifications,
                fetchNotification,
                fetchUnreadCount,
                markAsRead,
                markAsUnread,
                markAllAsRead,
                clearMessage,
                resetInbox,
            }}
        >
            {children}
        </NotificationInboxContext.Provider>
    );
}
