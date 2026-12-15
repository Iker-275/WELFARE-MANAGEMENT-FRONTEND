import {
    useEffect,
    useRef,
    useState,
} from "react";

import { Link } from "react-router-dom";

import { useAuth } from "../../hooks/useAuth";

import {
    useNotificationInbox,
} from "../../hooks/useNotificationInbox";

import {
    formatNotificationRelativeTime,
} from "../../utils/notificationUtils";

export default function NotificationDropdown() {
    const { user } = useAuth();

    const {
        recentNotifications,
        unreadCount,
        recentLoading,
        recentError,
        submitting,
        fetchRecentNotifications,
        fetchUnreadCount,
        markAllAsRead,
    } = useNotificationInbox();

    const [open, setOpen] = useState(false);

    const containerRef = useRef<HTMLDivElement>(null);

    const userId = user?.id;

    useEffect(() => {
        if (!userId) return;

        void fetchUnreadCount();

        const refresh = () => {
            if (document.visibilityState === "visible") {
                void fetchUnreadCount();
            }
        };

        const timer = window.setInterval(refresh, 60000);

        window.addEventListener("focus", refresh);

        return () => {
            window.clearInterval(timer);
            window.removeEventListener("focus", refresh);
        };
    }, [userId, fetchUnreadCount]);

    useEffect(() => {
        if (!open) return;

        function handleOutsideClick(event: MouseEvent) {
            if (
                containerRef.current &&
                !containerRef.current.contains(event.target as Node)
            ) {
                setOpen(false);
            }
        }

        function handleKeyDown(event: KeyboardEvent) {
            if (event.key === "Escape") {
                setOpen(false);
            }
        }

        document.addEventListener("mousedown", handleOutsideClick);
        document.addEventListener("keydown", handleKeyDown);

        return () => {
            document.removeEventListener("mousedown", handleOutsideClick);
            document.removeEventListener("keydown", handleKeyDown);
        };
    }, [open]);

    function toggleDropdown() {
        if (!open) {
            void fetchRecentNotifications();
            void fetchUnreadCount();
        }

        setOpen((current) => !current);
    }

    if (!userId) return null;

    return (
        <div ref={containerRef} className="relative">
            <button
                type="button"
                aria-label={`Notifications, ${unreadCount} unread`}
                aria-expanded={open}
                onClick={toggleDropdown}
                className="relative flex h-11 w-11 items-center justify-center rounded-full border border-gray-200 bg-white text-gray-500 hover:bg-gray-100 dark:border-gray-800 dark:bg-gray-900 dark:text-gray-400"
            >
                <svg
                    width="22"
                    height="22"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                >
                    <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" />
                    <path d="M10 21h4" />
                </svg>

                {unreadCount > 0 && (
                    <span className="absolute -right-1 -top-1 flex min-h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-semibold text-white">
                        {unreadCount > 99 ? "99+" : unreadCount}
                    </span>
                )}
            </button>

            {open && (
                <div className="absolute right-0 z-50 mt-3 w-[min(360px,85vw)] rounded-2xl border border-gray-200 bg-white shadow-xl dark:border-gray-800 dark:bg-gray-900">
                    <div className="flex items-center justify-between border-b border-gray-100 p-4 dark:border-gray-800">
                        <div>
                            <h3 className="font-semibold text-gray-800 dark:text-white">
                                Notifications
                            </h3>

                            <p className="text-xs text-gray-500">
                                {unreadCount} unread
                            </p>
                        </div>

                        <button
                            type="button"
                            disabled={submitting || unreadCount === 0}
                            className="text-xs font-medium text-brand-500 disabled:opacity-40"
                            onClick={() => void markAllAsRead()}
                        >
                            Mark all read
                        </button>
                    </div>

                    <div className="max-h-[380px] overflow-y-auto">
                        {recentError && (
                            <p className="p-4 text-xs text-red-500">
                                {recentError}
                            </p>
                        )}

                        {recentLoading ? (
                            <p className="p-8 text-center text-sm text-gray-500">
                                Loading notifications...
                            </p>
                        ) : recentNotifications.length === 0 ? (
                            <p className="p-8 text-center text-sm text-gray-500">
                                No recent notifications.
                            </p>
                        ) : (
                            recentNotifications.map((notification) => (
                                <Link
                                    key={notification.id}
                                    to={`/my-notifications/${notification.id}`}
                                    onClick={() => setOpen(false)}
                                    className={`flex gap-3 border-b border-gray-100 p-4 hover:bg-gray-50 dark:border-gray-800 dark:hover:bg-white/[0.03] ${
                                        !notification.isRead
                                            ? "bg-brand-50/50 dark:bg-brand-500/5"
                                            : ""
                                    }`}
                                >
                                    <span
                                        className={`mt-2 h-2 w-2 shrink-0 rounded-full ${
                                            notification.isRead
                                                ? "bg-gray-300"
                                                : "bg-brand-500"
                                        }`}
                                    />

                                    <div className="min-w-0 flex-1">
                                        <p className="truncate text-sm font-medium text-gray-800 dark:text-white">
                                            {notification.title}
                                        </p>

                                        <p className="mt-1 line-clamp-2 break-words text-xs text-gray-500">
                                            {notification.message}
                                        </p>

                                        <p className="mt-2 text-[11px] text-gray-400">
                                            {formatNotificationRelativeTime(
                                                notification.deliveredAt ??
                                                notification.createdAt,
                                            )}
                                        </p>
                                    </div>
                                </Link>
                            ))
                        )}
                    </div>

                    <div className="p-3">
                        <Link
                            to="/my-notifications"
                            onClick={() => setOpen(false)}
                            className="block rounded-lg border border-gray-200 p-2.5 text-center text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-white/[0.03]"
                        >
                            View all notifications
                        </Link>
                    </div>
                </div>
            )}
        </div>
    );
}