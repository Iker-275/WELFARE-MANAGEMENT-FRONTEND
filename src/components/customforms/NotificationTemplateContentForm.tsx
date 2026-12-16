import { useEffect, useState } from "react";

import notificationTemplateService from
    "../../api/NotificationTemplateApi";

import NotificationTemplateDropdown from
    "../customDropdowns/NotificationTemplateDropdown";

import type {
    NotificationTemplateVersion,
    TemplateChannel,
    TemplateScalar,
    NotificationTemplateVariable,
} from "../../types/NotificationTemplateType";

import type {
    NotificationTemplateContent,
} from "../../types/NotificationTemplateSelectionType";

import {
    getApiError,
} from "../../utils/apiError";

import {
    NotificationFeedback,
    NotificationField,
    notificationInputClass,
    notificationSecondaryButtonClass,
} from "../customComponents/NotificationSharedComponents";

interface Props {
    disabled?: boolean;

    onChange: (
        content: NotificationTemplateContent | null,
    ) => void;
}

function parseManualValue(
    variable: NotificationTemplateVariable,
    value: string,
): TemplateScalar {
    switch (variable.dataType) {
        case "INTEGER": {
            const number = Number(value);

            if (!Number.isSafeInteger(number)) {
                throw new Error(
                    `${variable.key} must be an integer.`,
                );
            }

            return number;
        }

        case "DECIMAL":
        case "CURRENCY": {
            const number = Number(value);

            if (!Number.isFinite(number)) {
                throw new Error(
                    `${variable.key} must be a valid number.`,
                );
            }

            return number;
        }

        case "BOOLEAN": {
            if (value === "true") return true;
            if (value === "false") return false;

            throw new Error(
                `${variable.key} must be true or false.`,
            );
        }

        default:
            return value;
    }
}

export default function NotificationTemplateContentForm({
    disabled = false,
    onChange,
}: Props) {
    const [templateId, setTemplateId] =
        useState("");

    const [version, setVersion] =
        useState<NotificationTemplateVersion | null>(null);

    const [channels, setChannels] =
        useState<TemplateChannel[]>([]);

    const [manualValues, setManualValues] =
        useState<Record<string, string>>({});

    const [loading, setLoading] =
        useState(false);

    const [loadError, setLoadError] =
        useState<string | null>(null);

    const [validationError, setValidationError] =
        useState<string | null>(null);

    const [reload, setReload] =
        useState(0);

    useEffect(() => {
        let cancelled = false;

        setVersion(null);
        setChannels([]);
        setManualValues({});
        setLoadError(null);
        setValidationError(null);

        if (!templateId) {
            setLoading(false);
            return;
        }

        async function load() {
            setLoading(true);

            try {
                const versionsResponse =
                    await notificationTemplateService.getVersions(
                        templateId,
                    );

                if (!versionsResponse.success) {
                    throw new Error(
                        versionsResponse.message,
                    );
                }

                const published = versionsResponse.data
                    .filter(
                        (item) => item.status === "PUBLISHED",
                    )
                    .sort(
                        (first, second) =>
                            second.versionNumber -
                            first.versionNumber,
                    )[0];

                if (!published) {
                    throw new Error(
                        "This template does not have a published version.",
                    );
                }

                const versionResponse =
                    await notificationTemplateService.getVersion(
                        templateId,
                        published.id,
                    );

                if (!versionResponse.success) {
                    throw new Error(
                        versionResponse.message,
                    );
                }

                if (cancelled) return;

                const selected = versionResponse.data;

                if (selected.status !== "PUBLISHED") {
                    throw new Error(
                        "The published version has changed. Refresh the template.",
                    );
                }

                setVersion(selected);

                setChannels(
                    selected.channels
                        .filter((item) => item.isActive)
                        .map((item) => item.channel),
                );

                setManualValues(
                    Object.fromEntries(
                        selected.variables
                            .filter(
                                (item) => item.source === "MANUAL",
                            )
                            .map((item) => [
                                item.key,
                                item.defaultValue == null
                                    ? ""
                                    : String(item.defaultValue),
                            ]),
                    ),
                );
            } catch (exception) {
                if (!cancelled) {
                    setLoadError(
                        getApiError(exception).message,
                    );
                }
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        }

        void load();

        return () => {
            cancelled = true;
        };
    }, [templateId, reload]);

    useEffect(() => {
        if (
            loading ||
            !version ||
            version.templateId !== templateId ||
            !channels.length
        ) {
            onChange(null);
            return;
        }

        const eventVariables = version.variables.filter(
            (variable) =>
                variable.source === "EVENT" &&
                variable.isRequired &&
                variable.defaultValue == null,
        );

        if (eventVariables.length) {
            setValidationError(
                "This template requires event data and cannot be used for this manual notification.",
            );

            onChange(null);
            return;
        }

        try {
            const variables: Record<string, TemplateScalar> = {};

            for (const variable of version.variables) {
                if (variable.source !== "MANUAL") continue;

                const value =
                    manualValues[variable.key] ?? "";

                if (!value.trim()) {
                    if (
                        variable.isRequired &&
                        variable.defaultValue == null
                    ) {
                        throw new Error(
                            `Provide a value for ${variable.label || variable.key}.`,
                        );
                    }

                    continue;
                }

                variables[variable.key] =
                    parseManualValue(variable, value);
            }

            setValidationError(null);

            onChange({
                contentMode: "TEMPLATE",

                template: {
                    templateId,
                    selection: "FIXED_VERSION",
                    templateVersionId: version.id,
                },

                templateVariables: variables,

                channels,
            });
        } catch (exception) {
            setValidationError(
                exception instanceof Error
                    ? exception.message
                    : "Invalid template variables.",
            );

            onChange(null);
        }
    }, [
        templateId,
        version,
        channels,
        manualValues,
        loading,
        onChange,
    ]);

    const selectedVersion =
        version?.templateId === templateId
            ? version
            : null;

    const manualVariables =
        selectedVersion?.variables.filter(
            (variable) => variable.source === "MANUAL",
        ) ?? [];

    return (
        <div className="space-y-5">
            <NotificationField
                label="Notification template"
                required
            >
                <NotificationTemplateDropdown
                    value={templateId}
                    required
                    disabled={disabled}
                    onChange={(value) => {
                        onChange(null);
                        setTemplateId(value);
                    }}
                />
            </NotificationField>

            <NotificationFeedback
                error={loadError || validationError}
            />

            {loading && (
                <p className="text-sm text-gray-500">
                    Loading published template version...
                </p>
            )}

            {loadError && templateId && (
                <button
                    type="button"
                    disabled={disabled || loading}
                    className={notificationSecondaryButtonClass}
                    onClick={() => {
                        onChange(null);
                        setReload((previous) => previous + 1);
                    }}
                >
                    Reload template
                </button>
            )}

            {selectedVersion && !loading && (
                <>
                    <div className="rounded-xl border border-gray-200 p-4 dark:border-gray-800">
                        <p className="text-xs text-gray-500">
                            Published version{" "}
                            {selectedVersion.versionNumber}
                        </p>

                        <h3 className="mt-2 font-semibold text-gray-800 dark:text-white">
                            {selectedVersion.title}
                        </h3>

                        <p className="mt-3 whitespace-pre-wrap break-words text-sm text-gray-600 dark:text-gray-300">
                            {selectedVersion.message}
                        </p>
                    </div>

                    <NotificationField
                        label="Delivery channels"
                        required
                    >
                        <div className="flex flex-wrap gap-4">
                            {selectedVersion.channels
                                .filter((item) => item.isActive)
                                .map(({ channel }) => (
                                    <label
                                        key={channel}
                                        className="flex items-center gap-2 text-sm dark:text-gray-300"
                                    >
                                        <input
                                            type="checkbox"
                                            disabled={disabled}
                                            checked={channels.includes(channel)}
                                            onChange={() =>
                                                setChannels(
                                                    (previous) =>
                                                        previous.includes(channel)
                                                            ? previous.filter(
                                                                (item) =>
                                                                    item !== channel,
                                                            )
                                                            : [
                                                                ...previous,
                                                                channel,
                                                            ],
                                                )
                                            }
                                        />

                                        {channel}
                                    </label>
                                ))}
                        </div>

                        {!channels.length && (
                            <p className="mt-2 text-xs text-red-500">
                                Select at least one delivery channel.
                            </p>
                        )}
                    </NotificationField>

                    {manualVariables.length > 0 && (
                        <div className="space-y-4 rounded-xl border border-gray-200 p-4 dark:border-gray-800">
                            <h4 className="font-medium text-gray-800 dark:text-white">
                                Manual template values
                            </h4>

                            {manualVariables.map((variable) => (
                                <NotificationField
                                    key={variable.key}
                                    label={
                                        variable.label ||
                                        variable.key
                                    }
                                    required={
                                        variable.isRequired &&
                                        variable.defaultValue == null
                                    }
                                >
                                    {variable.dataType === "BOOLEAN" ? (
                                        <select
                                            disabled={disabled}
                                            className={notificationInputClass}
                                            value={
                                                manualValues[variable.key] ??
                                                ""
                                            }
                                            onChange={(event) =>
                                                setManualValues(
                                                    (previous) => ({
                                                        ...previous,
                                                        [variable.key]:
                                                            event.target.value,
                                                    }),
                                                )
                                            }
                                        >
                                            <option value="">
                                                Select value
                                            </option>
                                            <option value="true">True</option>
                                            <option value="false">False</option>
                                        </select>
                                    ) : (
                                        <input
                                            disabled={disabled}
                                            autoComplete="off"
                                            type={
                                                variable.isSensitive
                                                    ? "password"
                                                    : "text"
                                            }
                                            className={notificationInputClass}
                                            value={
                                                manualValues[variable.key] ??
                                                ""
                                            }
                                            onChange={(event) =>
                                                setManualValues(
                                                    (previous) => ({
                                                        ...previous,
                                                        [variable.key]:
                                                            event.target.value,
                                                    }),
                                                )
                                            }
                                        />
                                    )}

                                    {variable.description && (
                                        <p className="mt-1 text-xs text-gray-500">
                                            {variable.description}
                                        </p>
                                    )}
                                </NotificationField>
                            ))}
                        </div>
                    )}

                    <p className="text-xs text-gray-500">
                        Recipient and system variables are resolved by the backend.
                        The selected published version is fixed for this request.
                    </p>
                </>
            )}
        </div>
    );
}