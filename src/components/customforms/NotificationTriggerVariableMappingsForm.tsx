import { useState } from "react";

import type {
    ConfigurationScalar,
    TriggerVariableMapping,
    TriggerVariableMappings,
} from "../../types/NotificationTriggerType";

import {
    NotificationField,
    NotificationFeedback,
    notificationInputClass,
    notificationSecondaryButtonClass,
} from "../customComponents/NotificationSharedComponents";

interface Props {
    value: TriggerVariableMappings;
    onChange: (value: TriggerVariableMappings) => void;
    variableKeys: string[];
    disabled?: boolean;
}

function parseScalar(raw: string): ConfigurationScalar {
    const value: unknown = JSON.parse(raw);

    if (
        value === null ||
        typeof value === "string" ||
        typeof value === "boolean" ||
        (
            typeof value === "number" &&
            Number.isFinite(value)
        )
    ) {
        return value;
    }

    throw new Error("A JSON scalar value is required.");
}

export default function NotificationTriggerVariableMappingsForm({
    value,
    onChange,
    variableKeys,
    disabled = false,
}: Props) {
    const [key, setKey] = useState("");

    const [source, setSource] =
        useState<"EVENT" | "STATIC">("EVENT");

    const [path, setPath] = useState("");

    const [staticValue, setStaticValue] =
        useState('""');

    const [defaultValue, setDefaultValue] =
        useState("");

    const [error, setError] =
        useState<string | null>(null);

    function edit(
        selectedKey: string,
        mapping: TriggerVariableMapping,
    ) {
        setKey(selectedKey);
        setSource(mapping.source);

        setPath(
            mapping.source === "EVENT"
                ? mapping.path
                : "",
        );

        setStaticValue(
            mapping.source === "STATIC"
                ? JSON.stringify(mapping.value)
                : '""',
        );

        setDefaultValue(
            mapping.defaultValue === undefined
                ? ""
                : JSON.stringify(mapping.defaultValue),
        );

        setError(null);
    }

    function saveMapping() {
        try {
            const variableKey = key.trim();

            if (!variableKey) {
                throw new Error(
                    "Select a template variable.",
                );
            }

            if (
                ["__proto__", "prototype", "constructor"].includes(
                    variableKey,
                )
            ) {
                throw new Error("Invalid variable key.");
            }

            const fallback = defaultValue.trim()
                ? {
                    defaultValue:
                        parseScalar(defaultValue),
                }
                : {};

            const mapping: TriggerVariableMapping =
                source === "EVENT"
                    ? {
                        source,
                        path: path.trim(),
                        ...fallback,
                    }
                    : {
                        source,
                        value: parseScalar(staticValue),
                        ...fallback,
                    };

            if (
                mapping.source === "EVENT" &&
                !mapping.path
            ) {
                throw new Error(
                    "Event payload path is required.",
                );
            }

            onChange({
                ...value,
                [variableKey]: mapping,
            });

            setKey("");
            setPath("");
            setStaticValue('""');
            setDefaultValue("");
            setError(null);
        } catch (exception) {
            setError(
                exception instanceof Error
                    ? exception.message
                    : "Invalid variable mapping.",
            );
        }
    }

    return (
        <div className="space-y-5">
            {!disabled && (
                <div className="space-y-4 rounded-xl border border-gray-200 p-4 dark:border-gray-800">
                    <NotificationFeedback error={error} />

                    <div className="grid gap-4 md:grid-cols-2">
                        <NotificationField label="Template variable">
                            <input
                                list="trigger-template-variable-keys"
                                className={notificationInputClass}
                                value={key}
                                onChange={(event) =>
                                    setKey(event.target.value)
                                }
                            />

                            <datalist id="trigger-template-variable-keys">
                                {variableKeys.map((item) => (
                                    <option
                                        key={item}
                                        value={item}
                                    />
                                ))}
                            </datalist>
                        </NotificationField>

                        <NotificationField label="Mapping source">
                            <select
                                className={notificationInputClass}
                                value={source}
                                onChange={(event) =>
                                    setSource(
                                        event.target.value as
                                            | "EVENT"
                                            | "STATIC",
                                    )
                                }
                            >
                                <option value="EVENT">
                                    Event payload
                                </option>

                                <option value="STATIC">
                                    Static value
                                </option>
                            </select>
                        </NotificationField>
                    </div>

                    {source === "EVENT" ? (
                        <NotificationField label="Event payload path">
                            <input
                                className={notificationInputClass}
                                value={path}
                                onChange={(event) =>
                                    setPath(event.target.value)
                                }
                            />
                        </NotificationField>
                    ) : (
                        <NotificationField label="Static JSON value">
                            <input
                                className={notificationInputClass}
                                value={staticValue}
                                onChange={(event) =>
                                    setStaticValue(
                                        event.target.value,
                                    )
                                }
                            />
                        </NotificationField>
                    )}

                    <NotificationField label="Optional fallback JSON value">
                        <input
                            className={notificationInputClass}
                            value={defaultValue}
                            onChange={(event) =>
                                setDefaultValue(
                                    event.target.value,
                                )
                            }
                            placeholder="Leave empty for no fallback"
                        />
                    </NotificationField>

                    <button
                        type="button"
                        className={notificationSecondaryButtonClass}
                        onClick={saveMapping}
                    >
                        Apply variable mapping
                    </button>
                </div>
            )}

            {!Object.keys(value).length && (
                <p className="text-sm text-gray-500">
                    No explicit variable mappings configured.
                </p>
            )}

            {Object.entries(value).map(([name, mapping]) => (
                <div
                    key={name}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-gray-200 p-4 dark:border-gray-800"
                >
                    <div>
                        <p className="font-mono text-sm text-brand-500">
                            {`{{${name}}}`}
                        </p>

                        <p className="mt-1 text-xs text-gray-500">
                            {mapping.source === "EVENT"
                                ? `Event path: ${mapping.path}`
                                : "Static value configured"}
                        </p>
                    </div>

                    {!disabled && (
                        <div className="flex gap-3">
                            <button
                                type="button"
                                className="text-sm text-brand-500"
                                onClick={() =>
                                    edit(name, mapping)
                                }
                            >
                                Edit
                            </button>

                            <button
                                type="button"
                                className="text-sm text-red-500"
                                onClick={() =>
                                    onChange(
                                        Object.fromEntries(
                                            Object.entries(value).filter(
                                                ([item]) =>
                                                    item !== name,
                                            ),
                                        ),
                                    )
                                }
                            >
                                Remove
                            </button>
                        </div>
                    )}
                </div>
            ))}
        </div>
    );
}