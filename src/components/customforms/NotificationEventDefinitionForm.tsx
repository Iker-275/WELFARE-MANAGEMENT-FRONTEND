import { useState } from "react";

import type {
    NotificationEventDefinition,
    CreateEventDefinitionDto,
    UpdateEventDefinitionDto,
} from "../../types/NotificationTriggerType";

import {
    formatConfigurationJson,
    parseConfigurationObject,
    parseOptionalConfigurationObject,
} from "../../utils/notificationTriggerUtils";

import NotificationConfigurationJsonEditor from
    "../customComponents/NotificationConfigurationJsonEditor";

import {
    NotificationField,
    NotificationFeedback,
    notificationInputClass,
    notificationButtonClass,
    notificationSecondaryButtonClass,
} from "../customComponents/NotificationSharedComponents";

interface Props {
    initialData?: NotificationEventDefinition;
    submitting: boolean;

    onSubmit: (
        payload:
            | CreateEventDefinitionDto
            | UpdateEventDefinitionDto,
    ) => Promise<boolean>;

    onCancel: () => void;
}

const initialSchema = {
    type: "object",
    properties: {},
    required: [],
    additionalProperties: false,
};

export default function NotificationEventDefinitionForm({
    initialData,
    submitting,
    onSubmit,
    onCancel,
}: Props) {
    const editing = Boolean(initialData);

    const [code, setCode] =
        useState(initialData?.code ?? "");

    const [name, setName] =
        useState(initialData?.name ?? "");

    const [module, setModule] =
        useState(initialData?.module ?? "");

    const [description, setDescription] =
        useState(initialData?.description ?? "");

    const [payloadSchema, setPayloadSchema] =
        useState(
            formatConfigurationJson(
                initialData?.payloadSchema ?? initialSchema,
            ),
        );

    const [metadata, setMetadata] =
        useState(
            formatConfigurationJson(
                initialData?.metadata,
            ),
        );

    const [isActive, setIsActive] =
        useState(false);

    const [error, setError] =
        useState<string | null>(null);

    async function submit() {
        setError(null);

        try {
            if (!name.trim()) {
                throw new Error("Event name is required.");
            }

            const common = {
                name: name.trim(),

                description:
                    description.trim() || null,

                metadata:
                    parseOptionalConfigurationObject(
                        metadata,
                        "Metadata",
                    ),
            };

            if (editing) {
                await onSubmit(common);

                return;
            }

            const normalizedCode =
                code.trim().toUpperCase();

            const normalizedModule =
                module.trim().toUpperCase();

            if (
                !/^[A-Z][A-Z0-9_]*$/.test(normalizedCode)
            ) {
                throw new Error("Invalid event code.");
            }

            if (
                !/^[A-Z][A-Z0-9_]*$/.test(normalizedModule)
            ) {
                throw new Error("Invalid event module.");
            }

            await onSubmit({
                ...common,

                code: normalizedCode,

                module: normalizedModule,

                schemaVersion: 1,

                payloadSchema:
                    parseConfigurationObject(
                        payloadSchema,
                        "Payload schema",
                    ),

                isActive,
            });
        } catch (exception) {
            setError(
                exception instanceof Error
                    ? exception.message
                    : "Invalid event configuration.",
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
                <div className="grid gap-4 md:grid-cols-2">
                    <NotificationField
                        label="Event code"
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
                            placeholder="CUSTOM_EVENT_CODE"
                        />
                    </NotificationField>

                    <NotificationField
                        label="Module"
                        required
                    >
                        <input
                            required
                            readOnly={editing}
                            className={notificationInputClass}
                            value={module}
                            onChange={(event) =>
                                setModule(
                                    event.target.value.toUpperCase(),
                                )
                            }
                            placeholder="WELFARE"
                        />
                    </NotificationField>
                </div>

                <NotificationField
                    label="Event name"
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

                <NotificationField label="Description">
                    <textarea
                        rows={3}
                        className={notificationInputClass}
                        value={description}
                        onChange={(event) =>
                            setDescription(event.target.value)
                        }
                    />
                </NotificationField>

                <NotificationConfigurationJsonEditor
                    label="Event payload schema"
                    required
                    value={payloadSchema}
                    onChange={
                        editing
                            ? undefined
                            : setPayloadSchema
                    }
                    rows={12}
                    description={
                        editing
                            ? "The event payload schema is immutable after creation."
                            : "Define the JSON Schema used to validate incoming business event payloads."
                    }
                />

                <NotificationConfigurationJsonEditor
                    label="Metadata"
                    value={metadata}
                    onChange={setMetadata}
                    rows={4}
                />

                {!editing && (
                    <label className="flex items-center gap-2 text-sm dark:text-gray-300">
                        <input
                            type="checkbox"
                            checked={isActive}
                            onChange={(event) =>
                                setIsActive(event.target.checked)
                            }
                        />

                        Activate event definition immediately
                    </label>
                )}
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
                            ? "Save changes"
                            : "Create event definition"}
                </button>
            </div>
        </form>
    );
}