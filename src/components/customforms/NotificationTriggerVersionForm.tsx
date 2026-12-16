import { useEffect, useState } from "react";

import notificationTemplateService from
    "../../api/NotificationTemplateApi";

import notificationConfigurationMetadataService from
    "../../api/NotificationConfigurationMetadataApi";

import NotificationTemplateDropdown from
    "../customDropdowns/NotificationTemplateDropdown";

import NotificationTriggerRecipientBuilder, {
    defaultRecipientConfiguration,
} from "./NotificationTriggerRecipientBuilder";

import NotificationTriggerConditionBuilder from
    "./NotificationTriggerConditionBuilder";

import NotificationTriggerVariableMappingsForm from
    "./NotificationTriggerVariableMappingsForm";

import NotificationConfigurationJsonEditor from
    "../customComponents/NotificationConfigurationJsonEditor";

import type {
    NotificationTemplateVersion,
} from "../../types/NotificationTemplateType";

import type {
    CreateTriggerVersionDto,
    NotificationTriggerVersion,
    NotificationConfigurationMetadata,
    TriggerRecipientStrategy,
    TriggerTemplateSelection,
    TriggerCondition,
} from "../../types/NotificationTriggerType";

import type {
    NotificationPriority,
} from "../../types/NotificationType";

import {
    unwrapConfiguration,
    getTriggerVersionPayload,
    validateTriggerVersionPayload,
    formatConfigurationJson,
    parseOptionalConfigurationObject,
    isConfigurationPath,
} from "../../utils/notificationTriggerUtils";

import {
    NotificationFeedback,
    NotificationField,
    notificationInputClass,
    notificationButtonClass,
    notificationSecondaryButtonClass,
} from "../customComponents/NotificationSharedComponents";

import { getApiError } from "../../utils/apiError";

interface Props {
    initialData?: NotificationTriggerVersion;
    submitting: boolean;
    readOnly?: boolean;

    onSubmit: (
        payload: CreateTriggerVersionDto,
    ) => Promise<boolean>;

    onCancel: () => void;
}

function initialConfiguration(): CreateTriggerVersionDto {
    return {
        templateId: "",
        templateVersionId: null,
        templateSelection: "LATEST_PUBLISHED",

        channels: ["SYSTEM"],

        recipientStrategy: "EVENT_USERS",
        recipientConfig: {
            userIdPath: "",
        },

        conditions: null,
        variableMappings: {},

        priority: null,

        executionOrder: 100,
        delaySeconds: 0,

        changeNotes: null,
        metadata: null,
    };
}

function validateConditions(
    condition: TriggerCondition | null | undefined,
): void {
    if (!condition) return;

    if ("conditions" in condition) {
        if (!condition.conditions.length) {
            throw new Error(
                "Condition groups cannot be empty.",
            );
        }

        condition.conditions.forEach(validateConditions);

        return;
    }

    if (!isConfigurationPath(condition.path)) {
        throw new Error(
            "A condition contains an invalid event path.",
        );
    }

    if (
        condition.operator === "EXISTS" ||
        condition.operator === "NOT_EXISTS"
    ) {
        return;
    }

    if (condition.value === undefined) {
        throw new Error(
            "Every comparison condition requires a value.",
        );
    }

    const membership =
        condition.operator === "IN" ||
        condition.operator === "NOT_IN";

    if (
        membership &&
        (
            !Array.isArray(condition.value) ||
            !condition.value.length
        )
    ) {
        throw new Error(
            "IN and NOT_IN require a nonempty array.",
        );
    }

    if (
        !membership &&
        Array.isArray(condition.value)
    ) {
        throw new Error(
            "This comparison requires a scalar value.",
        );
    }
}

function validateRecipientConfiguration(
    payload: CreateTriggerVersionDto,
): void {
    const config = payload.recipientConfig;

    if (
        payload.recipientStrategy === "EVENT_USERS" ||
        payload.recipientStrategy === "EVENT_MEMBERS"
    ) {
        const keys =
            payload.recipientStrategy === "EVENT_USERS"
                ? ["userIdPath", "userIdsPath"]
                : ["memberIdPath", "memberIdsPath"];

        const paths = keys
            .map((key) => config[key])
            .filter((value) => value !== undefined);

        if (
            paths.length !== 1 ||
            typeof paths[0] !== "string" ||
            !isConfigurationPath(paths[0])
        ) {
            throw new Error(
                "Configure exactly one valid recipient payload path.",
            );
        }
    }

    if (
        payload.recipientStrategy === "CUSTOM_RESOLVER" ||
        payload.recipientStrategy === "EVENT_ENTITY_OWNER"
    ) {
        if (
            typeof config.resolverKey !== "string" ||
            !/^[A-Z][A-Z0-9_]*$/.test(config.resolverKey)
        ) {
            throw new Error(
                "A valid registered resolver key is required.",
            );
        }
    }
}

export default function NotificationTriggerVersionForm({
    initialData,
    submitting,
    readOnly = false,
    onSubmit,
    onCancel,
}: Props) {
    const [configuration, setConfiguration] =
        useState<CreateTriggerVersionDto>(
            initialData
                ? getTriggerVersionPayload(initialData)
                : initialConfiguration(),
        );

    const [metadata, setMetadata] =
        useState<NotificationConfigurationMetadata | null>(
            null,
        );

    const [metadataError, setMetadataError] =
        useState<string | null>(null);

    const [versions, setVersions] =
        useState<NotificationTemplateVersion[]>([]);

    const [templateVersion, setTemplateVersion] =
        useState<NotificationTemplateVersion | null>(null);

    const [templateLoading, setTemplateLoading] =
        useState(false);

    const [templateError, setTemplateError] =
        useState<string | null>(null);

    const [jsonMetadata, setJsonMetadata] =
        useState(
            formatConfigurationJson(
                initialData?.metadata,
            ),
        );

    const [error, setError] =
        useState<string | null>(null);

    const disabled =
        submitting || readOnly;

    function update<K extends keyof CreateTriggerVersionDto>(
        key: K,
        value: CreateTriggerVersionDto[K],
    ) {
        setConfiguration((previous) => ({
            ...previous,
            [key]: value,
        }));

        setError(null);
    }

    useEffect(() => {
        let cancelled = false;

        async function loadMetadata() {
            try {
                const result =
                    unwrapConfiguration(
                        await notificationConfigurationMetadataService.getMetadata(),
                    );

                if (!cancelled) {
                    setMetadata(result);
                }
            } catch (exception) {
                if (!cancelled) {
                    setMetadataError(
                        getApiError(exception).message,
                    );
                }
            }
        }

        void loadMetadata();

        return () => {
            cancelled = true;
        };
    }, []);

    const templateId = configuration.templateId;

    const selection = configuration.templateSelection;

    const fixedVersionId =
        configuration.templateVersionId;

    useEffect(() => {
        let cancelled = false;

        setVersions([]);
        setTemplateVersion(null);
        setTemplateError(null);

        if (!templateId) {
            setTemplateLoading(false);
            return;
        }

        async function loadVersions() {
            setTemplateLoading(true);

            try {
                const records =
                    unwrapConfiguration(
                        await notificationTemplateService.getVersions(
                            templateId,
                        ),
                    );

                if (cancelled) return;

                setVersions(records);

                const selected =
                    selection === "FIXED_VERSION"
                        ? records.find(
                            (item) =>
                                item.id === fixedVersionId,
                        )
                        : records
                            .filter(
                                (item) =>
                                    item.status === "PUBLISHED",
                            )
                            .sort(
                                (a, b) =>
                                    b.versionNumber -
                                    a.versionNumber,
                            )[0];

                if (!selected) {
                    if (selection === "LATEST_PUBLISHED") {
                        setTemplateError(
                            "This template has no published version.",
                        );
                    }

                    return;
                }

                const details =
                    unwrapConfiguration(
                        await notificationTemplateService.getVersion(
                            templateId,
                            selected.id,
                        ),
                    );

                if (!cancelled) {
                    setTemplateVersion(details);
                }
            } catch (exception) {
                if (!cancelled) {
                    setTemplateError(
                        getApiError(exception).message,
                    );
                }
            } finally {
                if (!cancelled) {
                    setTemplateLoading(false);
                }
            }
        }

        void loadVersions();

        return () => {
            cancelled = true;
        };
    }, [
        templateId,
        selection,
        fixedVersionId,
    ]);

    const activeChannels =
        templateVersion?.channels
            .filter((channel) => channel.isActive)
            .map((channel) => channel.channel) ?? [];

    async function submit() {
        setError(null);

        try {
            if (!metadata) {
                throw new Error(
                    "Configuration metadata is unavailable.",
                );
            }

            if (
                !templateVersion ||
                templateVersion.templateId !==
                    configuration.templateId ||
                templateVersion.status !== "PUBLISHED"
            ) {
                throw new Error(
                    "Select an eligible published template version.",
                );
            }

            if (
                configuration.templateSelection ===
                    "FIXED_VERSION" &&
                templateVersion.id !==
                    configuration.templateVersionId
            ) {
                throw new Error(
                    "The selected template version is not loaded.",
                );
            }

            const payload: CreateTriggerVersionDto = {
                ...configuration,

                templateVersionId:
                    configuration.templateSelection ===
                        "FIXED_VERSION"
                        ? configuration.templateVersionId
                        : null,

                metadata:
                    parseOptionalConfigurationObject(
                        jsonMetadata,
                        "Version metadata",
                    ),

                changeNotes:
                    configuration.changeNotes?.trim() || null,
            };

            validateTriggerVersionPayload(payload);

            validateRecipientConfiguration(payload);

            validateConditions(payload.conditions);

            if (
                payload.channels.some(
                    (channel) =>
                        !activeChannels.includes(channel),
                )
            ) {
                throw new Error(
                    "Select only active channels supported by the selected template version.",
                );
            }

            await onSubmit(payload);
        } catch (exception) {
            setError(
                exception instanceof Error
                    ? exception.message
                    : "Invalid trigger version configuration.",
            );
        }
    }

    return (
        <form
            className="space-y-6"
            onSubmit={(event) => {
                event.preventDefault();

                if (!disabled && !templateLoading) {
                    void submit();
                }
            }}
        >
            <NotificationFeedback
                error={error || metadataError}
            />

            <fieldset
                disabled={disabled}
                className="space-y-6"
            >
                {/* TEMPLATE SELECTION */}

                <section className="space-y-4 rounded-xl border border-gray-200 p-5 dark:border-gray-800">
                    <h3 className="font-semibold dark:text-white">
                        1. Notification template
                    </h3>

                    <NotificationField
                        label="Template"
                        required
                    >
                        {readOnly ? (
                            <input
                                readOnly
                                className={notificationInputClass}
                                value={configuration.templateId}
                            />
                        ) : (
                            <NotificationTemplateDropdown
                                value={configuration.templateId}
                                disabled={disabled}
                                required
                                onChange={(value) =>
                                    setConfiguration((previous) => ({
                                        ...previous,

                                        templateId: value,

                                        templateVersionId: null,

                                        channels: [],

                                        variableMappings: {},
                                    }))
                                }
                            />
                        )}
                    </NotificationField>

                    <NotificationField label="Template selection">
                        <select
                            className={notificationInputClass}
                            value={configuration.templateSelection}
                            onChange={(event) =>
                                setConfiguration((previous) => ({
                                    ...previous,

                                    templateSelection:
                                        event.target.value as TriggerTemplateSelection,

                                    templateVersionId: null,
                                }))
                            }
                        >
                            <option value="LATEST_PUBLISHED">
                                Latest published version
                            </option>

                            <option value="FIXED_VERSION">
                                Fixed template version
                            </option>
                        </select>
                    </NotificationField>

                    {configuration.templateSelection ===
                        "FIXED_VERSION" && (
                        <NotificationField
                            label="Template version"
                            required
                        >
                            <select
                                disabled={templateLoading}
                                className={notificationInputClass}
                                value={
                                    configuration.templateVersionId ?? ""
                                }
                                onChange={(event) =>
                                    update(
                                        "templateVersionId",
                                        event.target.value || null,
                                    )
                                }
                            >
                                <option value="">
                                    Select version
                                </option>

                                {versions
                                    .filter(
                                        (item) =>
                                            item.status === "PUBLISHED" ||
                                            item.id === fixedVersionId,
                                    )
                                    .map((item) => (
                                        <option
                                            key={item.id}
                                            value={item.id}
                                        >
                                            Version {item.versionNumber}
                                            {" — "}
                                            {item.status}
                                        </option>
                                    ))}
                            </select>
                        </NotificationField>
                    )}

                    <NotificationFeedback
                        error={templateError}
                    />

                    {templateLoading && (
                        <p className="text-sm text-gray-500">
                            Loading template configuration...
                        </p>
                    )}

                    {templateVersion && (
                        <div className="rounded-lg bg-gray-50 p-4 dark:bg-white/[0.03]">
                            <p className="text-xs text-gray-500">
                                Version {templateVersion.versionNumber}
                            </p>

                            <h4 className="mt-2 font-medium dark:text-white">
                                {templateVersion.title}
                            </h4>

                            <p className="mt-2 whitespace-pre-wrap break-words text-sm text-gray-600 dark:text-gray-300">
                                {templateVersion.message}
                            </p>
                        </div>
                    )}

                    <NotificationField
                        label="Delivery channels"
                        required
                    >
                        <div className="flex flex-wrap gap-4">
                            {(
                                metadata?.channels ??
                                configuration.channels
                            ).map((channel) => (
                                <label
                                    key={channel}
                                    className="flex items-center gap-2 text-sm dark:text-gray-300"
                                >
                                    <input
                                        type="checkbox"
                                        checked={
                                            configuration.channels.includes(
                                                channel,
                                            )
                                        }
                                        disabled={
                                            !activeChannels.includes(channel) &&
                                            !configuration.channels.includes(channel)
                                        }
                                        onChange={() =>
                                            update(
                                                "channels",

                                                configuration.channels.includes(
                                                    channel,
                                                )
                                                    ? configuration.channels.filter(
                                                        (item) =>
                                                            item !== channel,
                                                    )
                                                    : [
                                                        ...configuration.channels,
                                                        channel,
                                                    ],
                                            )
                                        }
                                    />

                                    {channel}
                                </label>
                            ))}
                        </div>
                    </NotificationField>
                </section>

                {/* RECIPIENT STRATEGY */}

                <section className="space-y-4 rounded-xl border border-gray-200 p-5 dark:border-gray-800">
                    <h3 className="font-semibold dark:text-white">
                        2. Recipient resolution
                    </h3>

                    <NotificationField label="Recipient strategy">
                        <select
                            className={notificationInputClass}
                            value={configuration.recipientStrategy}
                            onChange={(event) => {
                                const strategy =
                                    event.target.value as TriggerRecipientStrategy;

                                setConfiguration((previous) => ({
                                    ...previous,

                                    recipientStrategy: strategy,

                                    recipientConfig:
                                        defaultRecipientConfiguration(
                                            strategy,
                                        ),
                                }));
                            }}
                        >
                            {(
                                metadata?.recipientStrategies ??
                                [configuration.recipientStrategy]
                            ).map((strategy) => (
                                <option
                                    key={strategy}
                                    value={strategy}
                                >
                                    
                                    {strategy.replace(/_/g, " ")}
                                </option>
                            ))}
                        </select>
                    </NotificationField>

                    <NotificationTriggerRecipientBuilder
                        key={configuration.recipientStrategy}
                        strategy={configuration.recipientStrategy}
                        value={configuration.recipientConfig}
                        onChange={(value) =>
                            update("recipientConfig", value)
                        }
                        disabled={disabled}
                    />
                </section>

                {/* CONDITIONS */}

                <section className="space-y-4 rounded-xl border border-gray-200 p-5 dark:border-gray-800">
                    <h3 className="font-semibold dark:text-white">
                        3. Execution conditions
                    </h3>

                    {metadata && (
                        <NotificationTriggerConditionBuilder
                            value={configuration.conditions ?? null}
                            onChange={(value) =>
                                update("conditions", value)
                            }
                            metadata={metadata.conditions}
                            disabled={disabled}
                        />
                    )}
                </section>

                {/* VARIABLE MAPPINGS */}

                <section className="space-y-4 rounded-xl border border-gray-200 p-5 dark:border-gray-800">
                    <h3 className="font-semibold dark:text-white">
                        4. Template variable mappings
                    </h3>

                    <NotificationTriggerVariableMappingsForm
                        key={configuration.templateId}
                        value={configuration.variableMappings ?? {}}
                        onChange={(value) =>
                            update("variableMappings", value)
                        }
                        variableKeys={
                            templateVersion?.variables.map(
                                (variable) => variable.key,
                            ) ?? []
                        }
                        disabled={disabled}
                    />
                </section>

                {/* EXECUTION SETTINGS */}

                <section className="space-y-4 rounded-xl border border-gray-200 p-5 dark:border-gray-800">
                    <h3 className="font-semibold dark:text-white">
                        5. Execution settings
                    </h3>

                    <div className="grid gap-4 md:grid-cols-3">
                        <NotificationField label="Priority override">
                            <select
                                className={notificationInputClass}
                                value={configuration.priority ?? ""}
                                onChange={(event) =>
                                    update(
                                        "priority",

                                        event.target.value
                                            ? event.target.value as NotificationPriority
                                            : null,
                                    )
                                }
                            >
                                <option value="">
                                    Template default
                                </option>

                                {metadata?.priorities.map((priority) => (
                                    <option
                                        key={priority}
                                        value={priority}
                                    >
                                        {priority}
                                    </option>
                                ))}
                            </select>
                        </NotificationField>

                        <NotificationField label="Execution order">
                            <input
                                type="number"
                                min={1}
                                max={10000}
                                className={notificationInputClass}
                                value={configuration.executionOrder}
                                onChange={(event) =>
                                    update(
                                        "executionOrder",
                                        Number(event.target.value),
                                    )
                                }
                            />
                        </NotificationField>

                        <NotificationField label="Delay in seconds">
                            <input
                                type="number"
                                min={0}
                                max={2592000}
                                className={notificationInputClass}
                                value={configuration.delaySeconds}
                                onChange={(event) =>
                                    update(
                                        "delaySeconds",
                                        Number(event.target.value),
                                    )
                                }
                            />
                        </NotificationField>
                    </div>

                    <NotificationField label="Change notes">
                        <textarea
                            rows={3}
                            className={notificationInputClass}
                            value={configuration.changeNotes ?? ""}
                            onChange={(event) =>
                                update(
                                    "changeNotes",
                                    event.target.value,
                                )
                            }
                        />
                    </NotificationField>

                    <NotificationConfigurationJsonEditor
                        label="Version metadata"
                        value={jsonMetadata}
                        onChange={
                            readOnly
                                ? undefined
                                : setJsonMetadata
                        }
                        rows={4}
                    />
                </section>
            </fieldset>

            <div className="flex justify-end gap-3">
                <button
                    type="button"
                    disabled={submitting}
                    className={notificationSecondaryButtonClass}
                    onClick={onCancel}
                >
                    {readOnly ? "Back" : "Cancel"}
                </button>

                {!readOnly && (
                    <button
                        type="submit"
                        disabled={
                            submitting ||
                            templateLoading ||
                            !metadata
                        }
                        className={notificationButtonClass}
                    >
                        {submitting
                            ? "Saving..."
                            : initialData
                                ? "Save draft configuration"
                                : "Create draft version"}
                    </button>
                )}
            </div>
        </form>
    );
}