import { useState } from "react";

import type {
    NotificationTemplateVersion,
    CreateTemplateVersionDto,
} from "../../types/NotificationTemplateType";

import {
    extractTemplatePlaceholders,
} from "../../utils/notificationTemplateUtils";

import {
    NotificationField,
    NotificationFeedback,
    notificationInputClass,
    notificationButtonClass,
    notificationSecondaryButtonClass,
} from "../customComponents/NotificationSharedComponents";

interface Props {
    initialData?: NotificationTemplateVersion;

    submitting: boolean;

    onSubmit: (
        payload: CreateTemplateVersionDto,
    ) => Promise<boolean>;

    onCancel: () => void;
}

export default function NotificationTemplateVersionForm({
    initialData,
    submitting,
    onSubmit,
    onCancel,
}: Props) {
    const [title, setTitle] =
        useState(initialData?.title ?? "");

    const [message, setMessage] =
        useState(initialData?.message ?? "");

    const [changeNotes, setChangeNotes] =
        useState(initialData?.changeNotes ?? "");

    const [error, setError] =
        useState<string | null>(null);

    const placeholders = extractTemplatePlaceholders(
        `${title}\n${message}`,
    );

    return (
        <form
            className="space-y-5"
            onSubmit={async (event) => {
                event.preventDefault();

                if (submitting) return;

                setError(null);

                if (!title.trim() || !message.trim()) {
                    setError(
                        "Version title and message are required.",
                    );

                    return;
                }

                await onSubmit({
                    title: title.trim(),
                    message: message.trim(),
                    changeNotes: changeNotes.trim() || null,
                });
            }}
        >
            <NotificationFeedback error={error} />

            <fieldset
                disabled={submitting}
                className="space-y-5"
            >
                <NotificationField
                    label="Default title"
                    required
                >
                    <input
                        required
                        maxLength={255}
                        className={notificationInputClass}
                        value={title}
                        onChange={(event) =>
                            setTitle(event.target.value)
                        }
                    />
                </NotificationField>

                <NotificationField
                    label="Default message"
                    required
                >
                    <textarea
                        required
                        rows={8}
                        maxLength={100000}
                        className={notificationInputClass}
                        value={message}
                        onChange={(event) =>
                            setMessage(event.target.value)
                        }
                    />

                    <p className="mt-1 text-xs text-gray-500">
                        Use {"{{variableName}}"} to insert dynamic values.
                    </p>
                </NotificationField>

                {placeholders.length > 0 && (
                    <div className="rounded-xl border border-gray-200 p-4 dark:border-gray-800">
                        <p className="mb-3 text-sm font-medium text-gray-700 dark:text-gray-300">
                            Detected variables
                        </p>

                        <div className="flex flex-wrap gap-2">
                            {placeholders.map((key) => (
                                <code
                                    key={key}
                                    className="rounded bg-gray-100 px-2 py-1 text-xs dark:bg-gray-800"
                                >
                                    {`{{${key}}}`}
                                </code>
                            ))}
                        </div>
                    </div>
                )}

                <NotificationField label="Change notes">
                    <textarea
                        rows={3}
                        maxLength={2000}
                        className={notificationInputClass}
                        value={changeNotes}
                        onChange={(event) =>
                            setChangeNotes(event.target.value)
                        }
                        placeholder="Describe the purpose of this version"
                    />
                </NotificationField>
            </fieldset>

            <div className="flex justify-end gap-3">
                <button
                    type="button"
                    disabled={submitting}
                    className={notificationSecondaryButtonClass}
                    onClick={onCancel}
                >
                    Cancel
                </button>

                <button
                    type="submit"
                    disabled={submitting}
                    className={notificationButtonClass}
                >
                    {submitting
                        ? "Saving..."
                        : initialData
                            ? "Save changes"
                            : "Create draft version"}
                </button>
            </div>
        </form>
    );
}