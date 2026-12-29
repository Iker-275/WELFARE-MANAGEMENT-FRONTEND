import { Modal } from "../ui/modal";

import {
    formatSessionCountdown,
} from "../../services/sessionExpiryPolicy";

interface SessionExpiryModalProps {

    isOpen: boolean;

    remainingSeconds: number;

    refreshing: boolean;

    error: string;

    onStayLoggedIn: () => void;

    onLogout: () => void;
}

const preventDismiss = () => {
    // Session expiry requires an explicit decision.
};

export default function SessionExpiryModal({

    isOpen,

    remainingSeconds,

    refreshing,

    error,

    onStayLoggedIn,

    onLogout,

}: SessionExpiryModalProps) {

    return (

        <Modal

            isOpen={isOpen}

            onClose={preventDismiss}

            showCloseButton={false}

            className="max-w-[460px] mx-4 p-6 sm:p-8"
        >

            <div

                role="alertdialog"

                aria-modal="true"

                aria-labelledby="session-expiry-title"

                aria-describedby="session-expiry-description"
            >

                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-warning-50 text-warning-600 dark:bg-warning-500/10">

                    <svg

                        width="28"

                        height="28"

                        viewBox="0 0 24 24"

                        fill="none"

                        stroke="currentColor"

                        strokeWidth="1.8"

                        strokeLinecap="round"

                        strokeLinejoin="round"

                        aria-hidden="true"
                    >

                        <circle
                            cx="12"
                            cy="12"
                            r="9"
                        />

                        <path d="M12 7v5l3 2" />

                    </svg>

                </div>

                <h2

                    id="session-expiry-title"

                    className="mt-5 text-xl font-semibold text-gray-800 dark:text-white"
                >

                    Session Expiring

                </h2>

                <p

                    id="session-expiry-description"

                    className="mt-3 text-sm leading-6 text-gray-500 dark:text-gray-400"
                >

                    Your session is about to expire.

                    Would you like to stay logged in?

                </p>

                <div className="my-5 rounded-xl border border-gray-200 bg-gray-50 p-4 text-center dark:border-gray-700 dark:bg-gray-800">

                    <p className="text-xs font-medium text-gray-500 dark:text-gray-400">

                        Time remaining

                    </p>

                    <p className="mt-2 text-3xl font-semibold tabular-nums text-gray-800 dark:text-white">

                        {
                            formatSessionCountdown(
                                remainingSeconds,
                            )
                        }

                    </p>

                </div>

                <p className="text-sm text-gray-500 dark:text-gray-400">

                    For your security, you will be logged out

                    automatically if your session expires

                    without confirmation.

                </p>

                {error && (

                    <div

                        role="alert"

                        className="mt-4 rounded-lg bg-error-50 p-3 text-sm text-error-600 dark:bg-error-500/10 dark:text-error-400"
                    >

                        {error}

                    </div>
                )}

                <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row">

                    <button

                        type="button"

                        onClick={onLogout}

                        className="flex-1 rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300"
                    >

                        Log Out

                    </button>

                    <button

                        type="button"

                        autoFocus

                        disabled={
                            refreshing ||
                            remainingSeconds <= 0
                        }

                        onClick={onStayLoggedIn}

                        className="flex-1 rounded-lg bg-brand-500 px-4 py-3 text-sm font-medium text-white hover:bg-brand-600 disabled:cursor-not-allowed disabled:opacity-60"
                    >

                        {
                            refreshing

                                ? "Renewing Session..."

                                : "Stay Logged In"
                        }

                    </button>

                </div>

            </div>

        </Modal>
    );
}