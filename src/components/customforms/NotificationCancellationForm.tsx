import { useState } from "react";

import {
    NotificationFeedback,
    NotificationField,
    notificationInputClass,
    notificationSecondaryButtonClass,
} from "../customComponents/NotificationSharedComponents";

interface Props {
    title: string;
    submitting: boolean;
    error?: string | null;
    onSubmit: (reason: string) => Promise<boolean>;
    onClose: () => void;
}

export default function NotificationCancellationForm({
    title,
    submitting,
    error,
    onSubmit,
    onClose,
}: Props) {
    const [reason, setReason] = useState("");
    const [confirmed, setConfirmed] = useState(false);

    return (
        <div className="fixed inset-0 z-[99999] flex items-center justify-center bg-black/50 p-4">
            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="cancel-notification-title"
                className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl dark:bg-gray-900"
            >
                <h3
                    id="cancel-notification-title"
                    className="text-lg font-semibold text-gray-800 dark:text-white"
                >
                    Cancel notification
                </h3>

                <p className="mt-2 text-sm text-gray-500">
                    Cancel "{title}"? Previously delivered messages
                    cannot be recalled.
                </p>

                <form
                    className="mt-5 space-y-4"
                    onSubmit={async (event) => {
                        event.preventDefault();

                        if (
                            !confirmed ||
                            !reason.trim() ||
                            submitting
                        ) return;

                        if (await onSubmit(reason.trim())) {
                            onClose();
                        }
                    }}
                >
                    <NotificationFeedback error={error} />

                    <NotificationField label="Cancellation reason" required>
                        <textarea
                            rows={4}
                            required
                            disabled={submitting}
                            className={notificationInputClass}
                            value={reason}
                            onChange={(event) =>
                                setReason(event.target.value)
                            }
                            placeholder="Explain why this notification is being cancelled"
                        />
                    </NotificationField>

                    <label className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300">
                        <input
                            type="checkbox"
                            disabled={submitting}
                            checked={confirmed}
                            onChange={(event) =>
                                setConfirmed(event.target.checked)
                            }
                        />
                        I confirm this cancellation.
                    </label>

                    <div className="flex justify-end gap-3">
                        <button
                            type="button"
                            disabled={submitting}
                            className={notificationSecondaryButtonClass}
                            onClick={onClose}
                        >
                            Go back
                        </button>

                        <button
                            type="submit"
                            disabled={
                                submitting ||
                                !confirmed ||
                                !reason.trim()
                            }
                            className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-50"
                        >
                            {submitting
                                ? "Cancelling..."
                                : "Cancel notification"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}