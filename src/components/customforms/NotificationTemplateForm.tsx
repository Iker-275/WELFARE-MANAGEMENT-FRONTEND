import { useState } from "react";

import type {
    NotificationTemplate,
    CreateNotificationTemplateDto,
    TemplateNotificationType,
} from "../../types/NotificationTemplateType";

import type {
    NotificationPriority,
} from "../../types/NotificationType";

import {
    MANUAL_NOTIFICATION_TYPES,
    NOTIFICATION_PRIORITIES,
} from "../../constants/NotificationConstants";

import {
    formatNotificationEnum,
} from "../../utils/notificationUtils";

import {
    NotificationField,
    NotificationFeedback,
    notificationInputClass,
    notificationButtonClass,
    notificationSecondaryButtonClass,
} from "../customComponents/NotificationSharedComponents";

interface Props {
    initialData?: NotificationTemplate;
    submitting: boolean;

    onSubmit: (
        payload: CreateNotificationTemplateDto,
    ) => Promise<void>;

    onCancel: () => void;
}

export default function NotificationTemplateForm({
    initialData,
    submitting,
    onSubmit,
    onCancel,
}: Props) {
    const editing = Boolean(initialData);

    const [name, setName] =
        useState(initialData?.name ?? "");

    const [code, setCode] =
        useState(initialData?.code ?? "");

    const [description, setDescription] =
        useState(initialData?.description ?? "");

    const [type, setType] =
        useState<TemplateNotificationType>(
            initialData?.type ?? "ANNOUNCEMENT",
        );

    const [priority, setPriority] =
        useState<NotificationPriority>(
            initialData?.defaultPriority ?? "NORMAL",
        );

    const [error, setError] =
        useState<string | null>(null);

    return (
        <form
            className="space-y-5"
            onSubmit={async (event) => {
                event.preventDefault();

                if (submitting) return;

                setError(null);

                const normalizedCode =
                    code.trim().toUpperCase();

                if (!name.trim()) {
                    setError("Template name is required.");
                    return;
                }

                if (!/^[A-Z][A-Z0-9_]*$/.test(normalizedCode)) {
                    setError(
                        "Template code must start with a letter and contain only uppercase letters, numbers and underscores.",
                    );

                    return;
                }

                await onSubmit({
                    name: name.trim(),
                    code: normalizedCode,
                    description: description.trim() || null,
                    type,
                    defaultPriority: priority,
                });
            }}
        >
            <NotificationFeedback error={error} />

            <fieldset
                disabled={submitting}
                className="space-y-5"
            >
                <NotificationField
                    label="Template name"
                    required
                >
                    <input
                        required
                        maxLength={150}
                        className={notificationInputClass}
                        value={name}
                        onChange={(event) =>
                            setName(event.target.value)
                        }
                        placeholder="Payment received"
                    />
                </NotificationField>

                <NotificationField
                    label="Template code"
                    required
                >
                    <input
                        required
                        disabled={editing}
                        maxLength={100}
                        className={notificationInputClass}
                        value={code}
                        onChange={(event) =>
                            setCode(
                                event.target.value
                                    .toUpperCase()
                                    .replace(/\s+/g, "_"),
                            )
                        }
                        placeholder="PAYMENT_RECEIVED"
                    />

                    <p className="mt-1 text-xs text-gray-500">
                        The template code cannot be changed after creation.
                    </p>
                </NotificationField>

                <NotificationField label="Description">
                    <textarea
                        rows={4}
                        maxLength={2000}
                        className={notificationInputClass}
                        value={description}
                        onChange={(event) =>
                            setDescription(event.target.value)
                        }
                    />
                </NotificationField>

                <div className="grid gap-4 md:grid-cols-2">
                    <NotificationField
                        label="Notification type"
                        required
                    >
                        <select
                            disabled={editing}
                            className={notificationInputClass}
                            value={type}
                            onChange={(event) =>
                                setType(
                                    event.target.value as TemplateNotificationType,
                                )
                            }
                        >
                            {MANUAL_NOTIFICATION_TYPES.map(
                                (item) => (
                                    <option
                                        key={item}
                                        value={item}
                                    >
                                        {formatNotificationEnum(item)}
                                    </option>
                                ),
                            )}
                        </select>
                    </NotificationField>

                    <NotificationField
                        label="Default priority"
                        required
                    >
                        <select
                            className={notificationInputClass}
                            value={priority}
                            onChange={(event) =>
                                setPriority(
                                    event.target.value as NotificationPriority,
                                )
                            }
                        >
                            {NOTIFICATION_PRIORITIES.map(
                                (item) => (
                                    <option
                                        key={item}
                                        value={item}
                                    >
                                        {formatNotificationEnum(item)}
                                    </option>
                                ),
                            )}
                        </select>
                    </NotificationField>
                </div>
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
                        : editing
                            ? "Update template"
                            : "Create template"}
                </button>
            </div>
        </form>
    );
}