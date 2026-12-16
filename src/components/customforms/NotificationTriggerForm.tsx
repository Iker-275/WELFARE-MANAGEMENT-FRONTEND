import { useState } from "react";

import NotificationEventDefinitionDropdown from
    "../customDropdowns/NotificationEventDefinitionDropdown";

import NotificationConfigurationJsonEditor from
    "../customComponents/NotificationConfigurationJsonEditor";

import type {
    NotificationTrigger,
    CreateNotificationTriggerDto,
    UpdateNotificationTriggerDto,
} from "../../types/NotificationTriggerType";

import {
    formatConfigurationJson,
    parseOptionalConfigurationObject,
} from "../../utils/notificationTriggerUtils";

import {
    NotificationField,
    NotificationFeedback,
    notificationInputClass,
    notificationButtonClass,
    notificationSecondaryButtonClass,
} from "../customComponents/NotificationSharedComponents";

interface Props {
    initialData?: NotificationTrigger;
    submitting: boolean;

    onSubmit: (
        payload:
            | CreateNotificationTriggerDto
            | UpdateNotificationTriggerDto,
    ) => Promise<boolean>;

    onCancel: () => void;
}

export default function NotificationTriggerForm({
    initialData,
    submitting,
    onSubmit,
    onCancel,
}: Props) {
    const editing = Boolean(initialData);

    const [eventDefinitionId, setEventDefinitionId] =
        useState(initialData?.eventDefinitionId ?? "");

    const [code, setCode] =
        useState(initialData?.code ?? "");

    const [name, setName] =
        useState(initialData?.name ?? "");

    const [description, setDescription] =
        useState(initialData?.description ?? "");

    const [metadata, setMetadata] =
        useState(
            formatConfigurationJson(initialData?.metadata),
        );

    const [error, setError] =
        useState<string | null>(null);

    async function submit() {
        setError(null);

        try {
            if (!name.trim()) {
                throw new Error("Trigger name is required.");
            }

            const common = {
                name: name.trim(),

                description:
                    description.trim() || null,

                metadata:
                    parseOptionalConfigurationObject(
                        metadata,
                        "Trigger metadata",
                    ),
            };

            if (editing) {
                await onSubmit(common);

                return;
            }

            if (!eventDefinitionId) {
                throw new Error(
                    "Select an event definition.",
                );
            }

            const normalizedCode =
                code.trim().toUpperCase();

            if (
                !/^[A-Z][A-Z0-9_]*$/.test(normalizedCode)
            ) {
                throw new Error("Invalid trigger code.");
            }

            await onSubmit({
                ...common,
                eventDefinitionId,
                code: normalizedCode,
            });
        } catch (exception) {
            setError(
                exception instanceof Error
                    ? exception.message
                    : "Invalid trigger configuration.",
            );
        }
    }

    return (
        <form
            className="space-y-5"
            onSubmit={(event) => {
                event.preventDefault();

                if (!submitting) {
                    void submit();
                }
            }}
        >
            <NotificationFeedback error={error} />

            <fieldset
                disabled={submitting}
                className="space-y-5"
            >
                <NotificationField
                    label="Associated event"
                    required
                >
                    {editing ? (
                        <input
                            readOnly
                            className={notificationInputClass}
                            value={
                                initialData?.eventDefinition?.code ??
                                eventDefinitionId
                            }
                        />
                    ) : (
                        <NotificationEventDefinitionDropdown
                            value={eventDefinitionId}
                            onChange={setEventDefinitionId}
                            disabled={submitting}
                            required
                        />
                    )}
                </NotificationField>

                <div className="grid gap-4 md:grid-cols-2">
                    <NotificationField
                        label="Trigger code"
                        required
                    >
                        <input
                            required
                            readOnly={editing}
                            className={notificationInputClass}
                            value={code}
                            onChange={(event) =>
                                setCode(
                                    event.target.value.toUpperCase(),
                                )
                            }
                            placeholder="PAYMENT_CONFIRMATION"
                        />
                    </NotificationField>

                    <NotificationField
                        label="Trigger name"
                        required
                    >
                        <input
                            required
                            className={notificationInputClass}
                            value={name}
                            onChange={(event) =>
                                setName(event.target.value)
                            }
                        />
                    </NotificationField>
                </div>

                <NotificationField label="Description">
                    <textarea
                        rows={4}
                        className={notificationInputClass}
                        value={description}
                        onChange={(event) =>
                            setDescription(event.target.value)
                        }
                    />
                </NotificationField>

                <NotificationConfigurationJsonEditor
                    label="Metadata"
                    value={metadata}
                    onChange={setMetadata}
                    rows={4}
                />
            </fieldset>

            {!editing && (
                <p className="text-xs text-gray-500">
                    New triggers are inactive until a version is
                    published and the trigger is activated.
                </p>
            )}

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
                            ? "Save changes"
                            : "Create trigger"}
                </button>
            </div>
        </form>
    );
}