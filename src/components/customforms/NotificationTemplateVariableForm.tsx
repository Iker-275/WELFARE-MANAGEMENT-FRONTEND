import { useState } from "react";

import {
    TEMPLATE_VARIABLE_TYPES,
    TEMPLATE_VARIABLE_SOURCES,
    TEMPLATE_RECIPIENT_PATHS,
    TEMPLATE_SYSTEM_PATHS,
} from "../../types/NotificationTemplateType";

import type {
    NotificationTemplateVariable,
    ConfigureTemplateVariableDto,
    TemplateVariableType,
    TemplateVariableSource,
    TemplateVariableValidationRules,
    TemplateVariableFormatOptions,
    TemplateScalar,
} from "../../types/NotificationTemplateType";

import {
    NotificationField,
    NotificationFeedback,
    notificationInputClass,
    notificationButtonClass,
    notificationSecondaryButtonClass,
} from "../customComponents/NotificationSharedComponents";

interface Props {
    initialData?: NotificationTemplateVariable;
    suggestedKey?: string;
    submitting: boolean;

    onSubmit: (
        key: string,
        payload: ConfigureTemplateVariableDto,
    ) => Promise<boolean>;

    onCancel: () => void;
}

function parseObject<T>(
    value: string,
    label: string,
): T | undefined {
    if (!value.trim()) return undefined;

    const parsed: unknown = JSON.parse(value);

    if (
        !parsed ||
        typeof parsed !== "object" ||
        Array.isArray(parsed)
    ) {
        throw new Error(`${label} must be a JSON object.`);
    }

    return parsed as T;
}

function parseValue(
    value: string,
    dataType: TemplateVariableType,
): TemplateScalar | undefined {
    if (!value.trim()) return undefined;

    switch (dataType) {
        case "INTEGER": {
            const number = Number(value);

            if (!Number.isSafeInteger(number)) {
                throw new Error("Enter a valid integer.");
            }

            return number;
        }

        case "DECIMAL":
        case "CURRENCY": {
            const number = Number(value);

            if (!Number.isFinite(number)) {
                throw new Error("Enter a valid number.");
            }

            return number;
        }

        case "BOOLEAN": {
            if (value === "true") return true;
            if (value === "false") return false;

            throw new Error(
                "Boolean values must be true or false.",
            );
        }

        default:
            return value;
    }
}

export default function NotificationTemplateVariableForm({
    initialData,
    suggestedKey,
    submitting,
    onSubmit,
    onCancel,
}: Props) {
    const [key, setKey] = useState(
        initialData?.key ?? suggestedKey ?? "",
    );

    const [label, setLabel] = useState(
        initialData?.label ?? "",
    );

    const [description, setDescription] = useState(
        initialData?.description ?? "",
    );

    const [dataType, setDataType] =
        useState<TemplateVariableType>(
            initialData?.dataType ?? "STRING",
        );

    const [source, setSource] =
        useState<TemplateVariableSource>(
            initialData?.source ?? "MANUAL",
        );

    const [sourcePath, setSourcePath] = useState(
        initialData?.sourcePath ?? "",
    );

    const [isRequired, setIsRequired] = useState(
        initialData?.isRequired ?? true,
    );

    const [isSensitive, setIsSensitive] = useState(
        initialData?.isSensitive ?? false,
    );

    const [defaultValue, setDefaultValue] = useState(
        initialData?.defaultValue == null
            ? ""
            : String(initialData.defaultValue),
    );

    const [exampleValue, setExampleValue] = useState(
        initialData?.exampleValue == null
            ? ""
            : String(initialData.exampleValue),
    );

    const [validationRules, setValidationRules] = useState(
        initialData?.validationRules
            ? JSON.stringify(
                initialData.validationRules,
                null,
                2,
            )
            : "",
    );

    const [formatOptions, setFormatOptions] = useState(
        initialData?.formatOptions
            ? JSON.stringify(
                initialData.formatOptions,
                null,
                2,
            )
            : "",
    );

    const [error, setError] =
        useState<string | null>(null);

    const sourcePaths =
        source === "RECIPIENT"
            ? TEMPLATE_RECIPIENT_PATHS
            : source === "SYSTEM"
                ? TEMPLATE_SYSTEM_PATHS
                : [];

    return (
        <form
            className="space-y-5"
            onSubmit={async (event) => {
                event.preventDefault();

                if (submitting) return;

                setError(null);

                try {
                    const normalizedKey = key.trim();

                    if (
                        !/^[A-Za-z][A-Za-z0-9_]*$/.test(
                            normalizedKey,
                        )
                    ) {
                        throw new Error(
                            "Variable keys must start with a letter and contain only letters, numbers and underscores.",
                        );
                    }

                    if (
                        source !== "MANUAL" &&
                        !sourcePath.trim()
                    ) {
                        throw new Error(
                            "Select or enter a source path.",
                        );
                    }

                    if (
    isSensitive &&
    (defaultValue.trim() || exampleValue.trim())
) {
    throw new Error(
        "Sensitive variables cannot contain default or example values.",
    );
}

                    const payload: ConfigureTemplateVariableDto = {
                        label: label.trim() || null,
                        description: description.trim() || null,
                        dataType,
                        source,
                        sourcePath:
                            source === "MANUAL"
                                ? null
                                : sourcePath.trim(),
                        isRequired,
                        isSensitive,
                        defaultValue: parseValue(
                            defaultValue,
                            dataType,
                        ),
                        exampleValue: parseValue(
                            exampleValue,
                            dataType,
                        ),
                        validationRules:
                            parseObject<TemplateVariableValidationRules>(
                                validationRules,
                                "Validation rules",
                            ),
                        formatOptions:
                            parseObject<TemplateVariableFormatOptions>(
                                formatOptions,
                                "Format options",
                            ),
                    };

                    await onSubmit(normalizedKey, payload);
                } catch (exception) {
                    setError(
                        exception instanceof Error
                            ? exception.message
                            : "Invalid variable configuration.",
                    );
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
                        label="Variable key"
                        required
                    >
                        <input
                            required
                            disabled={Boolean(initialData)}
                            className={notificationInputClass}
                            value={key}
                            placeholder="memberName"
                            onChange={(event) =>
                                setKey(event.target.value)
                            }
                        />
                    </NotificationField>

                    <NotificationField label="Display label">
                        <input
                            className={notificationInputClass}
                            value={label}
                            placeholder="Member name"
                            onChange={(event) =>
                                setLabel(event.target.value)
                            }
                        />
                    </NotificationField>
                </div>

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

                <div className="grid gap-4 md:grid-cols-2">
                    <NotificationField
                        label="Data type"
                        required
                    >
                        <select
                            className={notificationInputClass}
                            value={dataType}
                            onChange={(event) => {
                                setDataType(
                                    event.target.value as TemplateVariableType,
                                );

                                setDefaultValue("");
                                setExampleValue("");
                                setValidationRules("");
                                setFormatOptions("");
                            }}
                        >
                            {TEMPLATE_VARIABLE_TYPES.map(
                                (item) => (
                                    <option
                                        key={item}
                                        value={item}
                                    >
                                        {item}
                                    </option>
                                ),
                            )}
                        </select>
                    </NotificationField>

                    <NotificationField
                        label="Value source"
                        required
                    >
                        <select
                            className={notificationInputClass}
                            value={source}
                            onChange={(event) => {
                                setSource(
                                    event.target.value as TemplateVariableSource,
                                );

                                setSourcePath("");
                            }}
                        >
                            {TEMPLATE_VARIABLE_SOURCES.map(
                                (item) => (
                                    <option
                                        key={item}
                                        value={item}
                                    >
                                        {item}
                                    </option>
                                ),
                            )}
                        </select>
                    </NotificationField>
                </div>

                {source === "MANUAL" ? (
                    <p className="rounded-lg bg-gray-50 p-3 text-sm text-gray-500 dark:bg-white/[0.03]">
                        The value will be supplied manually when
                        rendering this template.
                    </p>
                ) : (
                    <NotificationField
                        label="Source path"
                        required
                    >
                        {sourcePaths.length > 0 ? (
                            <select
                                required
                                className={notificationInputClass}
                                value={sourcePath}
                                onChange={(event) =>
                                    setSourcePath(
                                        event.target.value,
                                    )
                                }
                            >
                                <option value="">
                                    Select source path
                                </option>

                                {sourcePaths.map((path) => (
                                    <option
                                        key={path}
                                        value={path}
                                    >
                                        {path}
                                    </option>
                                ))}
                            </select>
                        ) : (
                            <input
                                required
                                className={notificationInputClass}
                                value={sourcePath}
                                placeholder="Enter an allowed event payload path"
                                onChange={(event) =>
                                    setSourcePath(
                                        event.target.value,
                                    )
                                }
                            />
                        )}
                    </NotificationField>
                )}

                <div className="flex flex-wrap gap-6">
                    <label className="flex items-center gap-2 text-sm dark:text-gray-300">
                        <input
                            type="checkbox"
                            checked={isRequired}
                            onChange={(event) =>
                                setIsRequired(
                                    event.target.checked,
                                )
                            }
                        />

                        Required variable
                    </label>

                    <label className="flex items-center gap-2 text-sm dark:text-gray-300">
                        <input
                            type="checkbox"
                            checked={isSensitive}
                            onChange={(event) =>
                                setIsSensitive(
                                    event.target.checked,
                                )
                            }
                        />

                        Sensitive variable
                    </label>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                    <NotificationField label="Default value">
                        {dataType === "BOOLEAN" ? (
                            <select
                                className={notificationInputClass}
                                value={defaultValue}
                                onChange={(event) =>
                                    setDefaultValue(
                                        event.target.value,
                                    )
                                }
                            >
                                <option value="">Not set</option>
                                <option value="true">True</option>
                                <option value="false">False</option>
                            </select>
                        ) : (
                            <input
                                type={isSensitive ? "password" : "text"}
                                autoComplete="off"
                                className={notificationInputClass}
                                value={defaultValue}
                                onChange={(event) =>
                                    setDefaultValue(
                                        event.target.value,
                                    )
                                }
                            />
                        )}
                    </NotificationField>

                    <NotificationField label="Example value">
                        {dataType === "BOOLEAN" ? (
                            <select
                                className={notificationInputClass}
                                value={exampleValue}
                                onChange={(event) =>
                                    setExampleValue(
                                        event.target.value,
                                    )
                                }
                            >
                                <option value="">Not set</option>
                                <option value="true">True</option>
                                <option value="false">False</option>
                            </select>
                        ) : (
                            <input
                                type={isSensitive ? "password" : "text"}
                                autoComplete="off"
                                className={notificationInputClass}
                                value={exampleValue}
                                onChange={(event) =>
                                    setExampleValue(
                                        event.target.value,
                                    )
                                }
                            />
                        )}
                    </NotificationField>
                </div>

                <details className="rounded-xl border border-gray-200 p-4 dark:border-gray-800">
                    <summary className="cursor-pointer text-sm font-medium dark:text-gray-300">
                        Advanced validation and formatting
                    </summary>

                    <div className="mt-4 space-y-4">
                        <NotificationField label="Validation rules (JSON)">
                            <textarea
                                rows={5}
                                className={`${notificationInputClass} font-mono`}
                                value={validationRules}
                                placeholder={'{\n  "minLength": 1,\n  "maxLength": 100\n}'}
                                onChange={(event) =>
                                    setValidationRules(
                                        event.target.value,
                                    )
                                }
                            />
                        </NotificationField>

                        <NotificationField label="Format options (JSON)">
                            <textarea
                                rows={5}
                                className={`${notificationInputClass} font-mono`}
                                value={formatOptions}
                                placeholder={'{\n  "locale": "en-KE"\n}'}
                                onChange={(event) =>
                                    setFormatOptions(
                                        event.target.value,
                                    )
                                }
                            />
                        </NotificationField>
                    </div>
                </details>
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
                        : "Save variable"}
                </button>
            </div>
        </form>
    );
}

// onChange={(event) => {
//     const sensitive = event.target.checked;

//     setIsSensitive(sensitive);

//     if (sensitive) {
//         setDefaultValue("");
//         setExampleValue("");
//     }
// }}