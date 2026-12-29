
// import {
//     createContext,
//     useCallback,
//     useRef,
//     useState,
// } from "react";
// import type {
//     FeedbackType,
// } from "../components/customComponents/AlertMessage";
// import type { ReactNode } from "react";

// import notificationService from "../api/NotificationApi";

// import type {
//     Notification,
//     NotificationFilters,
//     NotificationPagination,
//     NotificationRecipient,
//     NotificationRecipientFilters,
//     NotificationDelivery,
//     NotificationDeliveryFilters,
//     NotificationAudiencePreview,
//     NotificationAudiencePreviewDto,
//     NotificationStatistics,
//     NotificationResponse,
//     CreateNotificationDto,
// } from "../types/NotificationType";

// import {
//     createNotificationPagination,
//     unwrapNotificationResponse,
// } from "../utils/notificationUtils";

// import { getApiError } from "../utils/apiError";

// interface NotificationListState<T> {
//     data: T[];
//     pagination: NotificationPagination;
//     loading: boolean;
//     error: string | null;
// }

// interface NotificationContextValue {
//     notifications: NotificationListState<Notification>;
//     recipients: NotificationListState<NotificationRecipient>;
//     deliveries: NotificationListState<NotificationDelivery>;

//     selectedNotification: Notification | null;
//     audiencePreview: NotificationAudiencePreview | null;
//     statistics: NotificationStatistics | null;

//     detailLoading: boolean;
//     previewLoading: boolean;
//     statisticsLoading: boolean;
//     submitting: boolean;

//     message: string | null;
//     error: string | null;
//     previewError: string | null;
//     statisticsError: string | null;

//     fetchNotifications: (
//         filters?: NotificationFilters,
//     ) => Promise<void>;

//     fetchNotification: (
//         notificationId: string,
//     ) => Promise<Notification | null>;

//     fetchRecipients: (
//         notificationId: string,
//         filters?: NotificationRecipientFilters,
//     ) => Promise<void>;

//     fetchDeliveries: (
//         notificationId: string,
//         filters?: NotificationDeliveryFilters,
//     ) => Promise<void>;

//     fetchStatistics: () => Promise<void>;

//     previewAudience: (
//         payload: NotificationAudiencePreviewDto,
//     ) => Promise<NotificationAudiencePreview | null>;

//     createNotification: (
//         payload: CreateNotificationDto,
//     ) => Promise<boolean>;

//     createDraft: (
//         payload: CreateNotificationDto,
//     ) => Promise<boolean>;

//     queueNotification: (
//         notificationId: string,
//     ) => Promise<boolean>;

//     cancelNotification: (
//         notificationId: string,
//         reason: string,
//     ) => Promise<boolean>;

//     clearAudiencePreview: () => void;
//     clearMessage: () => void;
//     resetNotifications: () => void;
// }

// function initialList<T>(): NotificationListState<T> {
//     return {
//         data: [],
//         pagination: createNotificationPagination(),
//         loading: false,
//         error: null,
//     };
// }

// export const NotificationContext =
//     createContext<NotificationContextValue | undefined>(
//         undefined,
//     );

// export function NotificationProvider({
//     children,
// }: {
//     children: ReactNode;
// }) {
//     const [notifications, setNotifications] = useState(
//         initialList<Notification>(),
//     );

//     const [recipients, setRecipients] = useState(
//         initialList<NotificationRecipient>(),
//     );

//     const [deliveries, setDeliveries] = useState(
//         initialList<NotificationDelivery>(),
//     );

//     const [selectedNotification, setSelectedNotification] =
//         useState<Notification | null>(null);

//     const [audiencePreview, setAudiencePreview] =
//         useState<NotificationAudiencePreview | null>(null);

//     const [statistics, setStatistics] =
//         useState<NotificationStatistics | null>(null);

//     const [detailLoading, setDetailLoading] =
//         useState(false);

//     const [previewLoading, setPreviewLoading] =
//         useState(false);

//     const [statisticsLoading, setStatisticsLoading] =
//         useState(false);

//     const [submitting, setSubmitting] = useState(false);

//     const [message, setMessage] =
//         useState<string | null>(null);

//     const [error, setError] =
//         useState<string | null>(null);

//     const [previewError, setPreviewError] =
//         useState<string | null>(null);

//     const [statisticsError, setStatisticsError] =
//         useState<string | null>(null);

//     const listRequest = useRef(0);
//     const detailRequest = useRef(0);
//     const recipientRequest = useRef(0);
//     const deliveryRequest = useRef(0);
//     const previewRequest = useRef(0);
//     const statisticsRequest = useRef(0);

//     const mutationLock = useRef(false);
//     const sessionVersion = useRef(0);

//     const listLoaded = useRef(false);
//     const statisticsLoaded = useRef(false);

//     const filtersRef = useRef<NotificationFilters>({
//         page: 1,
//         limit: 20,
//     });

//     const selectedId = useRef<string | null>(null);

//     // ==================================================
//     // ADMINISTRATIVE LIST
//     // ==================================================

//     const fetchNotifications = useCallback(
//         async (
//             filters: NotificationFilters =
//                 filtersRef.current,
//         ) => {
//             const requestId = ++listRequest.current;

//             filtersRef.current = {
//                 page: 1,
//                 limit: 20,
//                 ...filters,
//             };

//             listLoaded.current = true;

//             setNotifications((current) => ({
//                 ...current,
//                 loading: true,
//                 error: null,
//             }));

//             try {
//                 const data = unwrapNotificationResponse(
//                     await notificationService.getAll(
//                         filtersRef.current,
//                     ),
//                 );

//                 if (requestId !== listRequest.current) {
//                     return;
//                 }

//                 setNotifications({
//                     data: data.notifications,
//                     pagination: data.pagination,
//                     loading: false,
//                     error: null,
//                 });
//             } catch (err) {
//                 if (requestId === listRequest.current) {
//                     setNotifications((current) => ({
//                         ...current,
//                         data: [],
//                         loading: false,
//                         error: getApiError(err).message,
//                     }));
//                 }
//             }
//         },
//         [],
//     );

//     // ==================================================
//     // NOTIFICATION DETAILS
//     // ==================================================

//     const fetchNotification = useCallback(
//         async (notificationId: string) => {
//             const requestId = ++detailRequest.current;

//             selectedId.current = notificationId;

//             setDetailLoading(true);
//             setSelectedNotification(null);
//             setError(null);

//             try {
//                 const data = unwrapNotificationResponse(
//                     await notificationService.getById(
//                         notificationId,
//                     ),
//                 );

//                 if (requestId !== detailRequest.current) {
//                     return null;
//                 }

//                 setSelectedNotification(data);

//                 return data;
//             } catch (err) {
//                 if (requestId === detailRequest.current) {
//                     setError(getApiError(err).message);
//                 }

//                 return null;
//             } finally {
//                 if (requestId === detailRequest.current) {
//                     setDetailLoading(false);
//                 }
//             }
//         },
//         [],
//     );

//     // ==================================================
//     // RECIPIENTS
//     // ==================================================

//     const fetchRecipients = useCallback(
//         async (
//             notificationId: string,
//             filters: NotificationRecipientFilters = {},
//         ) => {
//             const requestId = ++recipientRequest.current;

//             setRecipients({
//                 ...initialList<NotificationRecipient>(),
//                 loading: true,
//             });

//             try {
//                 const data = unwrapNotificationResponse(
//                     await notificationService.getRecipients(
//                         notificationId,
//                         filters,
//                     ),
//                 );

//                 if (requestId !== recipientRequest.current) {
//                     return;
//                 }

//                 setRecipients({
//                     data: data.recipients,
//                     pagination: data.pagination,
//                     loading: false,
//                     error: null,
//                 });
//             } catch (err) {
//                 if (requestId === recipientRequest.current) {
//                     setRecipients({
//                         ...initialList<NotificationRecipient>(),
//                         error: getApiError(err).message,
//                     });
//                 }
//             }
//         },
//         [],
//     );

//     // ==================================================
//     // DELIVERIES
//     // ==================================================

//     const fetchDeliveries = useCallback(
//         async (
//             notificationId: string,
//             filters: NotificationDeliveryFilters = {},
//         ) => {
//             const requestId = ++deliveryRequest.current;

//             setDeliveries({
//                 ...initialList<NotificationDelivery>(),
//                 loading: true,
//             });

//             try {
//                 const data = unwrapNotificationResponse(
//                     await notificationService.getDeliveries(
//                         notificationId,
//                         filters,
//                     ),
//                 );

//                 if (requestId !== deliveryRequest.current) {
//                     return;
//                 }

//                 setDeliveries({
//                     data: data.deliveries,
//                     pagination: data.pagination,
//                     loading: false,
//                     error: null,
//                 });
//             } catch (err) {
//                 if (requestId === deliveryRequest.current) {
//                     setDeliveries({
//                         ...initialList<NotificationDelivery>(),
//                         error: getApiError(err).message,
//                     });
//                 }
//             }
//         },
//         [],
//     );

//     // ==================================================
//     // STATISTICS
//     // ==================================================

//     const fetchStatistics = useCallback(async () => {
//         const requestId = ++statisticsRequest.current;

//         statisticsLoaded.current = true;

//         setStatisticsLoading(true);
//         setStatisticsError(null);

//         try {
//             const data = unwrapNotificationResponse(
//                 await notificationService.getStatistics(),
//             );

//             if (requestId === statisticsRequest.current) {
//                 setStatistics(data);
//             }
//         } catch (err) {
//             if (requestId === statisticsRequest.current) {
//                 setStatisticsError(getApiError(err).message);
//             }
//         } finally {
//             if (requestId === statisticsRequest.current) {
//                 setStatisticsLoading(false);
//             }
//         }
//     }, []);

//     // ==================================================
//     // AUDIENCE PREVIEW
//     // ==================================================

//     const previewAudience = useCallback(
//         async (payload: NotificationAudiencePreviewDto) => {
//             const requestId = ++previewRequest.current;

//             setPreviewLoading(true);
//             setPreviewError(null);
//             setAudiencePreview(null);

//             try {
//                 const data = unwrapNotificationResponse(
//                     await notificationService.previewAudience(
//                         payload,
//                     ),
//                 );

//                 if (requestId !== previewRequest.current) {
//                     return null;
//                 }

//                 setAudiencePreview(data);

//                 return data;
//             } catch (err) {
//                 if (requestId === previewRequest.current) {
//                     setPreviewError(getApiError(err).message);
//                 }

//                 return null;
//             } finally {
//                 if (requestId === previewRequest.current) {
//                     setPreviewLoading(false);
//                 }
//             }
//         },
//         [],
//     );

//     const clearAudiencePreview = useCallback(() => {
//         previewRequest.current++;

//         setAudiencePreview(null);
//         setPreviewError(null);
//         setPreviewLoading(false);
//     }, []);

//     // ==================================================
//     // SHARED MUTATION HANDLER
//     // ==================================================

//     const mutate = useCallback(
//         async (
//             operation: () => Promise<
//                 NotificationResponse<unknown>
//             >,
//             notificationId?: string,
//         ): Promise<boolean> => {
//             if (mutationLock.current) return false;

//             mutationLock.current = true;

//             const version = sessionVersion.current;

//             setSubmitting(true);
//             setMessage(null);
//             setError(null);

//             try {
//                 const response = await operation();

//                 unwrapNotificationResponse(response);

//                 if (version !== sessionVersion.current) {
//                     return false;
//                 }

//                 setMessage(response.message);

//                 const requests: Promise<unknown>[] = [];

//                 if (listLoaded.current) {
//                     requests.push(
//                         fetchNotifications(filtersRef.current),
//                     );
//                 }

//                 if (statisticsLoaded.current) {
//                     requests.push(fetchStatistics());
//                 }

//                 if (
//                     notificationId &&
//                     selectedId.current === notificationId
//                 ) {
//                     requests.push(
//                         fetchNotification(notificationId),
//                     );
//                 }

//                 await Promise.all(requests);

//                 return version === sessionVersion.current;
//             } catch (err) {
//                 if (version === sessionVersion.current) {
//                     setError(getApiError(err).message);
//                 }

//                 return false;
//             } finally {
//                 if (version === sessionVersion.current) {
//                     mutationLock.current = false;
//                     setSubmitting(false);
//                 }
//             }
//         },
//         [
//             fetchNotifications,
//             fetchNotification,
//             fetchStatistics,
//         ],
//     );

//     // ==================================================
//     // CREATE
//     // ==================================================

//     const createNotification = useCallback(
//         (payload: CreateNotificationDto) =>
//             mutate(() =>
//                 notificationService.create(payload),
//             ),
//         [mutate],
//     );

//     const createDraft = useCallback(
//         (payload: CreateNotificationDto) =>
//             mutate(() =>
//                 notificationService.createDraft(payload),
//             ),
//         [mutate],
//     );

//     // ==================================================
//     // LIFECYCLE
//     // ==================================================

//     const queueNotification = useCallback(
//         (notificationId: string) =>
//             mutate(
//                 () =>
//                     notificationService.queue(
//                         notificationId,
//                     ),
//                 notificationId,
//             ),
//         [mutate],
//     );

//     const cancelNotification = useCallback(
//         (
//             notificationId: string,
//             reason: string,
//         ) =>
//             mutate(
//                 () =>
//                     notificationService.cancel(
//                         notificationId,
//                         {
//                             reason: reason.trim(),
//                         },
//                     ),
//                 notificationId,
//             ),
//         [mutate],
//     );

//     // ==================================================
//     // RESET AND FEEDBACK
//     // ==================================================

//     const clearMessage = useCallback(() => {
//         setMessage(null);
//         setError(null);
//     }, []);

//     const resetNotifications = useCallback(() => {
//         sessionVersion.current++;

//         listRequest.current++;
//         detailRequest.current++;
//         recipientRequest.current++;
//         deliveryRequest.current++;
//         previewRequest.current++;
//         statisticsRequest.current++;

//         listLoaded.current = false;
//         statisticsLoaded.current = false;
//         mutationLock.current = false;

//         selectedId.current = null;

//         filtersRef.current = {
//             page: 1,
//             limit: 20,
//         };

//         setNotifications(initialList<Notification>());
//         setRecipients(initialList<NotificationRecipient>());
//         setDeliveries(initialList<NotificationDelivery>());

//         setSelectedNotification(null);
//         setAudiencePreview(null);
//         setStatistics(null);

//         setDetailLoading(false);
//         setPreviewLoading(false);
//         setStatisticsLoading(false);
//         setSubmitting(false);

//         setMessage(null);
//         setError(null);
//         setPreviewError(null);
//         setStatisticsError(null);
//     }, []);

//     return (
//         <NotificationContext.Provider
//             value={{
//                 notifications,
//                 recipients,
//                 deliveries,
//                 selectedNotification,
//                 audiencePreview,
//                 statistics,
//                 detailLoading,
//                 previewLoading,
//                 statisticsLoading,
//                 submitting,
//                 message,
//                 error,
//                 previewError,
//                 statisticsError,
//                 fetchNotifications,
//                 fetchNotification,
//                 fetchRecipients,
//                 fetchDeliveries,
//                 fetchStatistics,
//                 previewAudience,
//                 createNotification,
//                 createDraft,
//                 queueNotification,
//                 cancelNotification,
//                 clearAudiencePreview,
//                 clearMessage,
//                 resetNotifications,
//             }}
//         >
//             {children}
//         </NotificationContext.Provider>
//     );
// }


import {
    createContext,
    useCallback,
    useRef,
    useState,
} from "react";

import type { ReactNode } from "react";

import notificationService from "../api/NotificationApi";

import type {
    Notification,
    NotificationFilters,
    NotificationPagination,
    NotificationRecipient,
    NotificationRecipientFilters,
    NotificationDelivery,
    NotificationDeliveryFilters,
    NotificationAudiencePreview,
    NotificationAudiencePreviewDto,
    NotificationStatistics,
    NotificationResponse,
    CreateNotificationDto,
} from "../types/NotificationType";

import type {
    FeedbackType,
} from "../components/customComponents/AlertMessage";

import {
    createNotificationPagination,
    unwrapNotificationResponse,
} from "../utils/notificationUtils";

import { getApiError } from "../utils/apiError";

// ======================================================
// LIST STATE
// ======================================================

interface NotificationListState<T> {
    data: T[];

    pagination: NotificationPagination;

    loading: boolean;

    error: string | null;
}

// ======================================================
// CONTEXT CONTRACT
// ======================================================

interface NotificationContextValue {
    notifications: NotificationListState<Notification>;

    recipients: NotificationListState<NotificationRecipient>;

    deliveries: NotificationListState<NotificationDelivery>;

    selectedNotification: Notification | null;

    audiencePreview: NotificationAudiencePreview | null;

    statistics: NotificationStatistics | null;

    detailLoading: boolean;

    previewLoading: boolean;

    statisticsLoading: boolean;

    submitting: boolean;

    // ==================================================
    // FEEDBACK
    // ==================================================

    message: string | null;

    messageType: FeedbackType;

    error: string | null;

    previewError: string | null;

    statisticsError: string | null;

    // ==================================================
    // RETRIEVAL
    // ==================================================

    fetchNotifications: (
        filters?: NotificationFilters,
    ) => Promise<void>;

    fetchNotification: (
        notificationId: string,
    ) => Promise<Notification | null>;

    fetchRecipients: (
        notificationId: string,
        filters?: NotificationRecipientFilters,
    ) => Promise<void>;

    fetchDeliveries: (
        notificationId: string,
        filters?: NotificationDeliveryFilters,
    ) => Promise<void>;

    fetchStatistics: () => Promise<void>;

    // ==================================================
    // AUDIENCE PREVIEW
    // ==================================================

    previewAudience: (
        payload: NotificationAudiencePreviewDto,
    ) => Promise<NotificationAudiencePreview | null>;

    // ==================================================
    // MUTATIONS
    // ==================================================

    createNotification: (
        payload: CreateNotificationDto,
    ) => Promise<boolean>;

    createDraft: (
        payload: CreateNotificationDto,
    ) => Promise<boolean>;

    queueNotification: (
        notificationId: string,
    ) => Promise<boolean>;

    cancelNotification: (
        notificationId: string,
        reason: string,
    ) => Promise<boolean>;

    // ==================================================
    // RESET
    // ==================================================

    clearAudiencePreview: () => void;

    clearMessage: () => void;

    resetNotifications: () => void;
}

// ======================================================
// INITIAL LIST STATE
// ======================================================

function initialList<T>(): NotificationListState<T> {
    return {
        data: [],

        pagination: createNotificationPagination(),

        loading: false,

        error: null,
    };
}

// ======================================================
// CONTEXT
// ======================================================

export const NotificationContext =
    createContext<NotificationContextValue | undefined>(
        undefined,
    );

// ======================================================
// PROVIDER
// ======================================================

export function NotificationProvider({
    children,
}: {
    children: ReactNode;
}) {

    // ==================================================
    // COLLECTION STATES
    // ==================================================

    const [notifications, setNotifications] = useState(
        initialList<Notification>(),
    );

    const [recipients, setRecipients] = useState(
        initialList<NotificationRecipient>(),
    );

    const [deliveries, setDeliveries] = useState(
        initialList<NotificationDelivery>(),
    );

    // ==================================================
    // RESOURCE STATES
    // ==================================================

    const [selectedNotification, setSelectedNotification] =
        useState<Notification | null>(null);

    const [audiencePreview, setAudiencePreview] =
        useState<NotificationAudiencePreview | null>(null);

    const [statistics, setStatistics] =
        useState<NotificationStatistics | null>(null);

    // ==================================================
    // LOADING STATES
    // ==================================================

    const [detailLoading, setDetailLoading] =
        useState(false);

    const [previewLoading, setPreviewLoading] =
        useState(false);

    const [statisticsLoading, setStatisticsLoading] =
        useState(false);

    const [submitting, setSubmitting] =
        useState(false);

    // ==================================================
    // OPERATION FEEDBACK
    // ==================================================

    const [message, setMessage] =
        useState<string | null>(null);

    const [messageType, setMessageType] =
        useState<FeedbackType>("info");

    const [error, setError] =
        useState<string | null>(null);

    const [previewError, setPreviewError] =
        useState<string | null>(null);

    const [statisticsError, setStatisticsError] =
        useState<string | null>(null);

    // ==================================================
    // REQUEST TRACKING
    // ==================================================

    const listRequest = useRef(0);

    const detailRequest = useRef(0);

    const recipientRequest = useRef(0);

    const deliveryRequest = useRef(0);

    const previewRequest = useRef(0);

    const statisticsRequest = useRef(0);

    // ==================================================
    // MUTATION AND SESSION PROTECTION
    // ==================================================

    const mutationLock = useRef(false);

    const sessionVersion = useRef(0);

    // ==================================================
    // RESOURCE TRACKING
    // ==================================================

    const listLoaded = useRef(false);

    const statisticsLoaded = useRef(false);

    const filtersRef = useRef<NotificationFilters>({
        page: 1,
        limit: 20,
    });

    const selectedId = useRef<string | null>(null);

    // ==================================================
    // ADMINISTRATIVE LIST
    // ==================================================

    const fetchNotifications = useCallback(
        async (
            filters: NotificationFilters =
                filtersRef.current,
        ): Promise<void> => {

            const requestId = ++listRequest.current;

            filtersRef.current = {
                page: 1,
                limit: 20,
                ...filters,
            };

            listLoaded.current = true;

            setNotifications((current) => ({
                ...current,
                loading: true,
                error: null,
            }));

            try {

                const data = unwrapNotificationResponse(
                    await notificationService.getAll(
                        filtersRef.current,
                    ),
                );

                if (requestId !== listRequest.current) {
                    return;
                }

                setNotifications({
                    data: data.notifications,
                    pagination: data.pagination,
                    loading: false,
                    error: null,
                });

                // Successful retrieval is silent.
                // Preserve existing mutation feedback.

            } catch (err) {

                if (requestId === listRequest.current) {

                    setNotifications((current) => ({
                        ...current,
                        data: [],
                        loading: false,
                        error: getApiError(err).message,
                    }));
                }
            }
        },
        [],
    );

    // ==================================================
    // NOTIFICATION DETAILS
    // ==================================================

    const fetchNotification = useCallback(
        async (
            notificationId: string,
        ): Promise<Notification | null> => {

            const requestId = ++detailRequest.current;

            selectedId.current = notificationId;

            setDetailLoading(true);

            setSelectedNotification(null);

            setError(null);

            try {

                const data = unwrapNotificationResponse(
                    await notificationService.getById(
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

                    setError(
                        getApiError(err).message,
                    );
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
    // RECIPIENTS
    // ==================================================

    const fetchRecipients = useCallback(
        async (
            notificationId: string,

            filters: NotificationRecipientFilters = {},

        ): Promise<void> => {

            const requestId = ++recipientRequest.current;

            setRecipients({
                ...initialList<NotificationRecipient>(),
                loading: true,
            });

            try {

                const data = unwrapNotificationResponse(
                    await notificationService.getRecipients(
                        notificationId,
                        filters,
                    ),
                );

                if (requestId !== recipientRequest.current) {
                    return;
                }

                setRecipients({
                    data: data.recipients,
                    pagination: data.pagination,
                    loading: false,
                    error: null,
                });

            } catch (err) {

                if (requestId === recipientRequest.current) {

                    setRecipients({
                        ...initialList<NotificationRecipient>(),

                        error: getApiError(err).message,
                    });
                }
            }
        },
        [],
    );

    // ==================================================
    // DELIVERIES
    // ==================================================

    const fetchDeliveries = useCallback(
        async (
            notificationId: string,

            filters: NotificationDeliveryFilters = {},

        ): Promise<void> => {

            const requestId = ++deliveryRequest.current;

            setDeliveries({
                ...initialList<NotificationDelivery>(),
                loading: true,
            });

            try {

                const data = unwrapNotificationResponse(
                    await notificationService.getDeliveries(
                        notificationId,
                        filters,
                    ),
                );

                if (requestId !== deliveryRequest.current) {
                    return;
                }

                setDeliveries({
                    data: data.deliveries,
                    pagination: data.pagination,
                    loading: false,
                    error: null,
                });

            } catch (err) {

                if (requestId === deliveryRequest.current) {

                    setDeliveries({
                        ...initialList<NotificationDelivery>(),

                        error: getApiError(err).message,
                    });
                }
            }
        },
        [],
    );

    // ==================================================
    // STATISTICS
    // ==================================================

    const fetchStatistics = useCallback(
        async (): Promise<void> => {

            const requestId = ++statisticsRequest.current;

            statisticsLoaded.current = true;

            setStatisticsLoading(true);

            setStatisticsError(null);

            try {

                const data = unwrapNotificationResponse(
                    await notificationService.getStatistics(),
                );

                if (requestId === statisticsRequest.current) {

                    setStatistics(data);
                }

            } catch (err) {

                if (requestId === statisticsRequest.current) {

                    setStatisticsError(
                        getApiError(err).message,
                    );
                }

            } finally {

                if (requestId === statisticsRequest.current) {

                    setStatisticsLoading(false);
                }
            }
        },
        [],
    );

    // ==================================================
    // AUDIENCE PREVIEW
    // ==================================================

    const previewAudience = useCallback(
        async (
            payload: NotificationAudiencePreviewDto,
        ): Promise<NotificationAudiencePreview | null> => {

            const requestId = ++previewRequest.current;

            setPreviewLoading(true);

            setPreviewError(null);

            setAudiencePreview(null);

            try {

                const data = unwrapNotificationResponse(
                    await notificationService.previewAudience(
                        payload,
                    ),
                );

                if (requestId !== previewRequest.current) {
                    return null;
                }

                setAudiencePreview(data);

                return data;

            } catch (err) {

                if (requestId === previewRequest.current) {

                    setPreviewError(
                        getApiError(err).message,
                    );
                }

                return null;

            } finally {

                if (requestId === previewRequest.current) {

                    setPreviewLoading(false);
                }
            }
        },
        [],
    );

    // ==================================================
    // CLEAR AUDIENCE PREVIEW
    // ==================================================

    const clearAudiencePreview = useCallback(() => {

        // Invalidate any outstanding preview request.

        previewRequest.current++;

        setAudiencePreview(null);

        setPreviewError(null);

        setPreviewLoading(false);

    }, []);

    // ==================================================
    // SHARED MUTATION HANDLER
    // ==================================================

    const mutate = useCallback(
        async (
            operation: () => Promise<
                NotificationResponse<unknown>
            >,

            notificationId?: string,

            feedbackType: FeedbackType = "success",

            fallbackMessage = "Notification operation completed successfully.",

        ): Promise<boolean> => {

            // Prevent duplicate concurrent mutations.

            if (mutationLock.current) {
                return false;
            }

            mutationLock.current = true;

            const version = sessionVersion.current;

            // ==========================================
            // INITIALIZE OPERATION
            // ==========================================

            setSubmitting(true);

            setMessage(null);

            setMessageType("info");

            setError(null);

            try {

                // ======================================
                // EXECUTE MUTATION
                // ======================================

                const response = await operation();

                unwrapNotificationResponse(response);

                // Ignore responses from a previous
                // authentication session.

                if (version !== sessionVersion.current) {
                    return false;
                }

                // ======================================
                // OPERATION FEEDBACK
                // ======================================

                setMessageType(feedbackType);

                setMessage(
                    response.message || fallbackMessage,
                );

                // ======================================
                // REFRESH PREVIOUSLY LOADED RESOURCES
                // ======================================

                const requests: Promise<unknown>[] = [];

                if (listLoaded.current) {

                    requests.push(
                        fetchNotifications(
                            filtersRef.current,
                        ),
                    );
                }

                if (statisticsLoaded.current) {

                    requests.push(
                        fetchStatistics(),
                    );
                }

                if (
                    notificationId &&
                    selectedId.current === notificationId
                ) {

                    requests.push(
                        fetchNotification(
                            notificationId,
                        ),
                    );
                }

                // Retrieval methods maintain their own
                // error states. A retrieval failure must
                // not incorrectly classify a completed
                // mutation as unsuccessful.

                await Promise.all(requests);

                return version === sessionVersion.current;

            } catch (err) {

                if (version === sessionVersion.current) {

                    setMessage(null);

                    setMessageType("error");

                    setError(
                        getApiError(err).message,
                    );
                }

                return false;

            } finally {

                // An earlier session must not release
                // a newer session's mutation lock.

                if (version === sessionVersion.current) {

                    mutationLock.current = false;

                    setSubmitting(false);
                }
            }
        },
        [
            fetchNotifications,
            fetchNotification,
            fetchStatistics,
        ],
    );

    // ==================================================
    // CREATE NOTIFICATION
    // ==================================================

    const createNotification = useCallback(
        (
            payload: CreateNotificationDto,
        ): Promise<boolean> =>

            mutate(
                () =>
                    notificationService.create(
                        payload,
                    ),

                undefined,

                "info",

                "Notification created for processing. Delivery has not yet been confirmed.",
            ),

        [mutate],
    );

    // ==================================================
    // CREATE DRAFT
    // ==================================================

    const createDraft = useCallback(
        (
            payload: CreateNotificationDto,
        ): Promise<boolean> =>

            mutate(
                () =>
                    notificationService.createDraft(
                        payload,
                    ),

                undefined,

                "success",

                "Notification draft created successfully.",
            ),

        [mutate],
    );

    // ==================================================
    // QUEUE NOTIFICATION
    // ==================================================

    const queueNotification = useCallback(
        (
            notificationId: string,
        ): Promise<boolean> =>

            mutate(
                () =>
                    notificationService.queue(
                        notificationId,
                    ),

                notificationId,

                "info",

                "Notification queued for processing.",
            ),

        [mutate],
    );

    // ==================================================
    // CANCEL NOTIFICATION
    // ==================================================

    const cancelNotification = useCallback(
        (
            notificationId: string,

            reason: string,

        ): Promise<boolean> =>

            mutate(
                () =>
                    notificationService.cancel(
                        notificationId,
                        {
                            reason: reason.trim(),
                        },
                    ),

                notificationId,

                "success",

                "Notification cancelled successfully.",
            ),

        [mutate],
    );

    // ==================================================
    // CLEAR OPERATION FEEDBACK
    // ==================================================

    const clearMessage = useCallback(() => {

        setMessage(null);

        setMessageType("info");

        setError(null);

    }, []);

    // ==================================================
    // RESET NOTIFICATION CONTEXT
    // ==================================================

    const resetNotifications = useCallback(() => {

        // ==============================================
        // INVALIDATE PREVIOUS SESSION
        // ==============================================

        sessionVersion.current++;

        // ==============================================
        // INVALIDATE OUTSTANDING REQUESTS
        // ==============================================

        listRequest.current++;

        detailRequest.current++;

        recipientRequest.current++;

        deliveryRequest.current++;

        previewRequest.current++;

        statisticsRequest.current++;

        // ==============================================
        // RESET TRACKING REFERENCES
        // ==============================================

        listLoaded.current = false;

        statisticsLoaded.current = false;

        mutationLock.current = false;

        selectedId.current = null;

        filtersRef.current = {
            page: 1,
            limit: 20,
        };

        // ==============================================
        // RESET COLLECTIONS
        // ==============================================

        setNotifications(
            initialList<Notification>(),
        );

        setRecipients(
            initialList<NotificationRecipient>(),
        );

        setDeliveries(
            initialList<NotificationDelivery>(),
        );

        // ==============================================
        // RESET RESOURCES
        // ==============================================

        setSelectedNotification(null);

        setAudiencePreview(null);

        setStatistics(null);

        // ==============================================
        // RESET LOADING STATES
        // ==============================================

        setDetailLoading(false);

        setPreviewLoading(false);

        setStatisticsLoading(false);

        setSubmitting(false);

        // ==============================================
        // RESET FEEDBACK
        // ==============================================

        setMessage(null);

        setMessageType("info");

        setError(null);

        setPreviewError(null);

        setStatisticsError(null);

    }, []);

    // ==================================================
    // PROVIDER VALUE
    // ==================================================

    return (

        <NotificationContext.Provider
            value={{

                // ======================================
                // COLLECTIONS
                // ======================================

                notifications,

                recipients,

                deliveries,

                // ======================================
                // RESOURCES
                // ======================================

                selectedNotification,

                audiencePreview,

                statistics,

                // ======================================
                // LOADING STATES
                // ======================================

                detailLoading,

                previewLoading,

                statisticsLoading,

                submitting,

                // ======================================
                // FEEDBACK
                // ======================================

                message,

                messageType,

                error,

                previewError,

                statisticsError,

                // ======================================
                // RETRIEVAL
                // ======================================

                fetchNotifications,

                fetchNotification,

                fetchRecipients,

                fetchDeliveries,

                fetchStatistics,

                // ======================================
                // AUDIENCE PREVIEW
                // ======================================

                previewAudience,

                // ======================================
                // MUTATIONS
                // ======================================

                createNotification,

                createDraft,

                queueNotification,

                cancelNotification,

                // ======================================
                // RESET
                // ======================================

                clearAudiencePreview,

                clearMessage,

                resetNotifications,

            }}
        >

            {children}

        </NotificationContext.Provider>

    );
}