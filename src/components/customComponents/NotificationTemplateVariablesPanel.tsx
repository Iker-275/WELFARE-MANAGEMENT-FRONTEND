import { useState } from "react";

import NotificationTemplateVariableForm from
    "../customforms/NotificationTemplateVariableForm";

import type {
    NotificationTemplateVersion,
    NotificationTemplateVariable,
} from "../../types/NotificationTemplateType";

import {
    getUndefinedTemplateVariables,
    getVersionPlaceholders,
    formatVariableSource,
} from "../../utils/notificationTemplateUtils";

import {
    useNotificationTemplateBuilder,
} from "../../hooks/useNotificationTemplateBuilder";

import {
    NotificationConfirmation,
    NotificationEmptyState,
    notificationButtonClass,
    notificationSecondaryButtonClass,
} from "./NotificationSharedComponents";

interface Props {
    version: NotificationTemplateVersion;
}

type VariableFormState =
    | {
        mode: "create";
        key?: string;
    }
    | {
        mode: "edit";
        variable: NotificationTemplateVariable;
    };

export default function NotificationTemplateVariablesPanel({
    version,
}: Props) {
    const {
        canEdit,
        submitting,
        configureVariable,
        removeVariable,
        clearMessage,
    } = useNotificationTemplateBuilder();

    const [form, setForm] =
        useState<VariableFormState | null>(null);

    const [removing, setRemoving] =
        useState<string | null>(null);

    const missingVariables =
        getUndefinedTemplateVariables(version);

    const placeholders =
        getVersionPlaceholders(version);

    return (
        <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h3 className="font-semibold text-gray-800 dark:text-white">
                        Template variables
                    </h3>

                    <p className="mt-1 text-sm text-gray-500">
                        Define how dynamic template values are resolved.
                    </p>
                </div>

                {canEdit && (
                    <button
                        type="button"
                        disabled={submitting}
                        className={notificationButtonClass}
                        onClick={() => {
                            clearMessage();

                            setForm({
                                mode: "create",
                            });
                        }}
                    >
                        + Add variable
                    </button>
                )}
            </div>

            {missingVariables.length > 0 && (
                <div className="space-y-3 rounded-xl border border-amber-200 bg-amber-50 p-4 dark:border-amber-500/20 dark:bg-amber-500/5">
                    <h4 className="text-sm font-medium text-amber-800 dark:text-amber-400">
                        Unconfigured placeholders
                    </h4>

                    <p className="text-xs text-amber-700 dark:text-amber-400">
                        These placeholders appear in the template content but do not have variable definitions.
                    </p>

                    <div className="flex flex-wrap gap-2">
                        {missingVariables.map((key) => (
                            <button
                                key={key}
                                type="button"
                                disabled={!canEdit || submitting}
                                className="rounded-lg border border-amber-300 bg-white px-3 py-2 font-mono text-xs text-amber-700 disabled:opacity-60 dark:bg-gray-900"
                                onClick={() => {
                                    clearMessage();

                                    setForm({
                                        mode: "create",
                                        key,
                                    });
                                }}
                            >
                                {`{{${key}}}`}

                                {canEdit && " + Configure"}
                            </button>
                        ))}
                    </div>
                </div>
            )}

            {canEdit && form && (
                <div className="rounded-xl border border-gray-200 p-5 dark:border-gray-800">
                    <NotificationTemplateVariableForm
                        key={
                            form.mode === "edit"
                                ? form.variable.id
                                : `new-${form.key ?? ""}`
                        }
                        initialData={
                            form.mode === "edit"
                                ? form.variable
                                : undefined
                        }
                        suggestedKey={
                            form.mode === "create"
                                ? form.key
                                : undefined
                        }
                        submitting={submitting}
                        onSubmit={async (key, payload) => {
                            const success =
                                await configureVariable(
                                    key,
                                    payload,
                                );

                            if (success) {
                                setForm(null);
                            }

                            return success;
                        }}
                        onCancel={() => setForm(null)}
                    />
                </div>
            )}

            {!version.variables.length ? (
                <NotificationEmptyState
                    title="No configured variables"
                    description="Variables are optional for templates containing only static text."
                />
            ) : (
                <div className="overflow-x-auto rounded-xl border border-gray-200 dark:border-gray-800">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-gray-50 text-xs text-gray-500 dark:bg-white/[0.03]">
                            <tr>
                                {[
                                    "Variable",
                                    "Data type",
                                    "Source",
                                    "Requirements",
                                    "Usage",
                                    "Actions",
                                ].map((heading) => (
                                    <th
                                        key={heading}
                                        className="whitespace-nowrap p-3 font-medium"
                                    >
                                        {heading}
                                    </th>
                                ))}
                            </tr>
                        </thead>

                        <tbody className="divide-y divide-gray-100 dark:divide-gray-800 dark:text-gray-300">
                            {version.variables.map((variable) => (
                                <tr key={variable.id}>
                                    <td className="min-w-[180px] p-3">
                                        <code className="font-medium text-brand-500">
                                            {`{{${variable.key}}}`}
                                        </code>

                                        {variable.label && (
                                            <p className="mt-1 text-xs text-gray-500">
                                                {variable.label}
                                            </p>
                                        )}
                                    </td>

                                    <td className="p-3">
                                        {variable.dataType}
                                    </td>

                                    <td className="max-w-[240px] break-all p-3 text-xs">
                                        {formatVariableSource(
                                            variable,
                                        )}
                                    </td>

                                    <td className="p-3">
                                        <div className="flex flex-wrap gap-1">
                                            <span className="rounded bg-gray-100 px-2 py-1 text-xs dark:bg-gray-800">
                                                {variable.isRequired
                                                    ? "Required"
                                                    : "Optional"}
                                            </span>

                                            {variable.isSensitive && (
                                                <span className="rounded bg-amber-100 px-2 py-1 text-xs text-amber-700 dark:bg-amber-500/10 dark:text-amber-400">
                                                    Sensitive
                                                </span>
                                            )}
                                        </div>
                                    </td>

                                    <td className="p-3 text-xs">
                                        {placeholders.includes(variable.key)
                                            ? "Used"
                                            : "Unused"}
                                    </td>

                                    <td className="p-3">
                                        {canEdit ? (
                                            <div className="flex gap-3">
                                                <button
                                                    type="button"
                                                    disabled={submitting}
                                                    className="font-medium text-brand-500"
                                                    onClick={() => {
                                                        clearMessage();

                                                        setForm({
                                                            mode: "edit",
                                                            variable,
                                                        });
                                                    }}
                                                >
                                                    Edit
                                                </button>

                                                <button
                                                    type="button"
                                                    disabled={submitting}
                                                    className="font-medium text-red-500"
                                                    onClick={() => {
                                                        clearMessage();

                                                        setRemoving(
                                                            variable.key,
                                                        );
                                                    }}
                                                >
                                                    Remove
                                                </button>
                                            </div>
                                        ) : (
                                            <span className="text-xs text-gray-500">
                                                Read only
                                            </span>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {form && (
                <button
                    type="button"
                    disabled={submitting}
                    className={notificationSecondaryButtonClass}
                    onClick={() => setForm(null)}
                >
                    Close variable editor
                </button>
            )}

            {canEdit && removing && (
                <NotificationConfirmation
                    title="Remove template variable"
                    description={`Remove "${removing}" from this draft version? Any remaining references to this variable must be resolved before publication.`}
                    confirmLabel="Remove variable"
                    onConfirm={async () => {
                        const success =
                            await removeVariable(removing);

                        if (success) {
                            setRemoving(null);
                            setForm(null);
                        }

                        return success;
                    }}
                    onClose={() => setRemoving(null)}
                />
            )}
        </div>
    );
}