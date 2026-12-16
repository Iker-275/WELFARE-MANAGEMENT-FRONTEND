import { useState } from "react";

import type {
    ConfigurationScalar,
    TriggerCondition,
    TriggerConditionLeaf,
    TriggerConditionGroup,
    TriggerConditionOperator,
    TriggerComparisonType,
    TriggerConditionMetadata,
} from "../../types/NotificationTriggerType";

import {
    NotificationField,
    NotificationFeedback,
    notificationInputClass,
    notificationSecondaryButtonClass,
} from "../customComponents/NotificationSharedComponents";

function createLeaf(): TriggerConditionLeaf {
    return {
        operator: "EQ",
        path: "",
        comparisonType: "STRING",
        value: "",
    };
}

function createGroup(): TriggerConditionGroup {
    return {
        operator: "AND",
        conditions: [createLeaf()],
    };
}

interface NodeProps {
    node: TriggerCondition;
    metadata: TriggerConditionMetadata;
    onChange: (node: TriggerCondition) => void;
    disabled: boolean;
    depth: number;
}

function ConditionValueEditor({
    node,
    onChange,
    disabled,
}: {
    node: TriggerConditionLeaf;
    onChange: (node: TriggerConditionLeaf) => void;
    disabled: boolean;
}) {
    const [text, setText] =
        useState(JSON.stringify(node.value ?? ""));

    const [error, setError] =
        useState<string | null>(null);

    return (
        <div className="space-y-2">
            <NotificationField label="Comparison value">
                <input
                    disabled={disabled}
                    className={notificationInputClass}
                    value={text}
                    onChange={(event) => {
                        const raw = event.target.value;

                        setText(raw);

                        try {
                            const parsed: unknown =
                                JSON.parse(raw);

                            const scalar = (value: unknown) =>
                                value === null ||
                                typeof value === "string" ||
                                typeof value === "boolean" ||
                                (
                                    typeof value === "number" &&
                                    Number.isFinite(value)
                                );

                            if (
                                !scalar(parsed) &&
                                !(
                                    Array.isArray(parsed) &&
                                    parsed.every(scalar)
                                )
                            ) {
                                throw new Error();
                            }

                            onChange({
                                ...node,

                                value:
                                    parsed as
                                        | ConfigurationScalar
                                        | ConfigurationScalar[],
                            });

                            setError(null);
                        } catch {
                            setError(
                                "Enter a valid JSON scalar or array.",
                            );

                            const {
                                value: ignored,
                                ...remaining
                            } = node;

                            void ignored;

                            onChange(remaining);
                        }
                    }}
                />
            </NotificationField>

            <NotificationFeedback error={error} />

            <p className="text-xs text-gray-500">
                Strings require quotes. Numbers and booleans
                do not. IN and NOT_IN use arrays.
            </p>
        </div>
    );
}

function ConditionNode({
    node,
    metadata,
    onChange,
    disabled,
    depth,
}: NodeProps) {
    if ("conditions" in node) {
        return (
            <div className="space-y-4 rounded-xl border border-gray-200 p-4 dark:border-gray-800">
                <NotificationField label="Group matching">
                    <select
                        disabled={disabled}
                        className={notificationInputClass}
                        value={node.operator}
                        onChange={(event) =>
                            onChange({
                                ...node,

                                operator:
                                    event.target.value as
                                        | "AND"
                                        | "OR",
                            })
                        }
                    >
                        {metadata.groups.map((operator) => (
                            <option
                                key={operator}
                                value={operator}
                            >
                                {operator === "AND"
                                    ? "Match all conditions"
                                    : "Match any condition"}
                            </option>
                        ))}
                    </select>
                </NotificationField>

                {node.conditions.map((child, index) => (
                    <div
                        key={index}
                        className="space-y-2 border-l-2 border-gray-200 pl-3 dark:border-gray-700"
                    >
                        <ConditionNode
                            node={child}
                            metadata={metadata}
                            disabled={disabled}
                            depth={depth + 1}
                            onChange={(updated) =>
                                onChange({
                                    ...node,

                                    conditions:
                                        node.conditions.map(
                                            (item, i) =>
                                                i === index
                                                    ? updated
                                                    : item,
                                        ),
                                })
                            }
                        />

                        {!disabled && node.conditions.length > 1 && (
                            <button
                                type="button"
                                className="text-xs text-red-500"
                                onClick={() =>
                                    onChange({
                                        ...node,

                                        conditions:
                                            node.conditions.filter(
                                                (_, i) => i !== index,
                                            ),
                                    })
                                }
                            >
                                Remove condition
                            </button>
                        )}
                    </div>
                ))}

                {!disabled && (
                    <div className="flex flex-wrap gap-3">
                        <button
                            type="button"
                            className={notificationSecondaryButtonClass}
                            onClick={() =>
                                onChange({
                                    ...node,

                                    conditions: [
                                        ...node.conditions,
                                        createLeaf(),
                                    ],
                                })
                            }
                        >
                            + Add condition
                        </button>

                        {depth < 3 && (
                            <button
                                type="button"
                                className={notificationSecondaryButtonClass}
                                onClick={() =>
                                    onChange({
                                        ...node,

                                        conditions: [
                                            ...node.conditions,
                                            createGroup(),
                                        ],
                                    })
                                }
                            >
                                + Add group
                            </button>
                        )}
                    </div>
                )}
            </div>
        );
    }

    const existence =
        node.operator === "EXISTS" ||
        node.operator === "NOT_EXISTS";

    return (
        <div className="space-y-3 rounded-lg border border-gray-200 p-3 dark:border-gray-800">
            <div className="grid gap-3 md:grid-cols-2">
                <NotificationField
                    label="Event payload path"
                    required
                >
                    <input
                        disabled={disabled}
                        className={notificationInputClass}
                        value={node.path}
                        onChange={(event) =>
                            onChange({
                                ...node,
                                path: event.target.value,
                            })
                        }
                    />
                </NotificationField>

                <NotificationField label="Operator">
                    <select
                        disabled={disabled}
                        className={notificationInputClass}
                        value={node.operator}
                        onChange={(event) => {
                            const operator =
                                event.target.value as TriggerConditionOperator;

                            if (
                                operator === "EXISTS" ||
                                operator === "NOT_EXISTS"
                            ) {
                                onChange({
                                    path: node.path,
                                    operator,
                                });

                                return;
                            }

                            onChange({
                                ...node,
                                operator,

                                comparisonType:
                                    node.comparisonType ?? "STRING",

                                value:
                                    operator === "IN" ||
                                    operator === "NOT_IN"
                                        ? [""]
                                        : "",
                            });
                        }}
                    >
                        {metadata.operators.map((operator) => (
                            <option
                                key={operator}
                                value={operator}
                            >
                                {operator}
                            </option>
                        ))}
                    </select>
                </NotificationField>
            </div>

            {!existence && (
                <div className="grid gap-3 md:grid-cols-2">
                    <NotificationField label="Comparison type">
                        <select
                            disabled={disabled}
                            className={notificationInputClass}
                            value={node.comparisonType ?? "STRING"}
                            onChange={(event) =>
                                onChange({
                                    ...node,

                                    comparisonType:
                                        event.target.value as TriggerComparisonType,
                                })
                            }
                        >
                            {metadata.comparisonTypes.map((type) => (
                                <option key={type} value={type}>
                                    {type}
                                </option>
                            ))}
                        </select>
                    </NotificationField>

                    <ConditionValueEditor
                        key={node.operator}
                        node={node}
                        onChange={onChange}
                        disabled={disabled}
                    />
                </div>
            )}
        </div>
    );
}

interface Props {
    value: TriggerCondition | null;
    onChange: (value: TriggerCondition | null) => void;
    metadata: TriggerConditionMetadata;
    disabled?: boolean;
}

export default function NotificationTriggerConditionBuilder({
    value,
    onChange,
    metadata,
    disabled = false,
}: Props) {
    return (
        <div className="space-y-4">
            {!value ? (
                <>
                    <p className="text-sm text-gray-500">
                        No conditions configured. The trigger
                        will not apply an additional condition
                        filter to matching events.
                    </p>

                    {!disabled && (
                        <button
                            type="button"
                            className={notificationSecondaryButtonClass}
                            onClick={() =>
                                onChange(createGroup())
                            }
                        >
                            + Configure conditions
                        </button>
                    )}
                </>
            ) : (
                <>
                    <ConditionNode
                        node={value}
                        metadata={metadata}
                        onChange={onChange}
                        disabled={disabled}
                        depth={0}
                    />

                    {!disabled && (
                        <button
                            type="button"
                            className="text-sm text-red-500"
                            onClick={() => onChange(null)}
                        >
                            Remove all conditions
                        </button>
                    )}
                </>
            )}
        </div>
    );
}