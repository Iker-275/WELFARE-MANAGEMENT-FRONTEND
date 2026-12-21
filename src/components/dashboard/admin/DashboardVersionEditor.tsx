import {
    useEffect,
    useState,
} from "react";

import type {
    AdminDashboardVersion,
    DashboardVersionPayload,
    DashboardWidgetPayload,
    DashboardDefinition,
} from "../../../types/DashboardAdminType";

import type {
    DashboardFilterKey,
    DashboardDatePreset,
} from "../../../types/DashboardRuntimeType";

import {
    DASHBOARD_DATE_PRESETS,
    DASHBOARD_FILTER_KEYS,
    DASHBOARD_INPUT_CLASS as inputClass,
    DASHBOARD_PANEL_CLASS as panelClass,
    DASHBOARD_PRIMARY_CLASS as primaryClass,
} from "../../../utils/dashboardAdminUtils";

import {
    humanizeDashboardText,
} from "../../../utils/dashboardRuntimeUtils";

interface Props {
    version: AdminDashboardVersion;
    widgets: DashboardWidgetPayload[];
    definitions: DashboardDefinition[];
    readOnly: boolean;
    saving: boolean;

    onSave: (
        payload: DashboardVersionPayload,
    ) => Promise<void>;

    onDirtyChange?: (
        dirty: boolean,
    ) => void;
}

export default function DashboardVersionEditor({
    version,
    widgets,
    definitions,
    readOnly,
    saving,
    onSave,
    onDirtyChange,
}: Props) {
    const [name, setName] =
        useState(version.name ?? "");

    const [description, setDescription] =
        useState(version.description ?? "");

    const [changeNotes, setChangeNotes] =
        useState(version.changeNotes ?? "");

    const [enabledFilters, setEnabledFilters] =
        useState<DashboardFilterKey[]>(
            version.filterConfig?.enabledFilters ?? [],
        );

    const [datePreset, setDatePreset] =
        useState<DashboardDatePreset>(
            version.filterConfig?.datePreset ??
            "ALL_TIME",
        );

    const [error, setError] =
        useState<string | null>(null);

    const disabled =
        readOnly || saving;

    // ==================================================
    // DIRTY STATE
    // ==================================================

    const originalFilters = [
        ...(version.filterConfig?.enabledFilters ?? []),
    ].sort();

    const currentFilters = [
        ...enabledFilters,
    ].sort();

    const dirty =
        name !== (version.name ?? "") ||

        description !==
            (version.description ?? "") ||

        changeNotes !==
            (version.changeNotes ?? "") ||

        datePreset !==
            (
                version.filterConfig?.datePreset ??
                "ALL_TIME"
            ) ||

        JSON.stringify(originalFilters) !==
            JSON.stringify(currentFilters);

    useEffect(() => {
        onDirtyChange?.(dirty);
    }, [
        dirty,
        onDirtyChange,
    ]);

    // ==================================================
    // SUPPORTED FILTERS
    // ==================================================

    const supportedFilters = new Set(
        widgets.flatMap((widget) =>
            definitions.find(
                (definition) =>
                    definition.code ===
                    widget.providerCode,
            )?.supportedFilters ?? [],
        ),
    );

    function toggleFilter(
        key: DashboardFilterKey,
    ) {
        if (disabled) {
            return;
        }

        setError(null);

        setEnabledFilters((current) => {
            if (current.includes(key)) {
                return current.filter(
                    (item) => item !== key,
                );
            }

            if (!supportedFilters.has(key)) {
                return current;
            }

            return [
                ...current,
                key,
            ];
        });
    }

    // ==================================================
    // RESET LOCAL CHANGES
    // ==================================================

    function discardChanges() {
        if (disabled || !dirty) {
            return;
        }

        if (!window.confirm(
            "Discard unsaved version configuration changes?",
        )) {
            return;
        }

        setName(version.name ?? "");

        setDescription(
            version.description ?? "",
        );

        setChangeNotes(
            version.changeNotes ?? "",
        );

        setEnabledFilters([
            ...(version.filterConfig?.enabledFilters ?? []),
        ]);

        setDatePreset(
            version.filterConfig?.datePreset ??
            "ALL_TIME",
        );

        setError(null);
    }

    // ==================================================
    // SAVE CONFIGURATION
    // ==================================================

    async function submit() {
        if (disabled || !dirty) {
            return;
        }

        setError(null);

        if (name.trim().length > 255) {
            setError(
                "Version name cannot exceed 255 characters.",
            );

            return;
        }

        if (description.trim().length > 5000) {
            setError(
                "Description cannot exceed 5000 characters.",
            );

            return;
        }

        if (changeNotes.trim().length > 5000) {
            setError(
                "Change notes cannot exceed 5000 characters.",
            );

            return;
        }

        const hasDateFrom =
            enabledFilters.includes("dateFrom");

        const hasDateTo =
            enabledFilters.includes("dateTo");

        if (hasDateFrom !== hasDateTo) {
            setError(
                "Enable both date filters or neither.",
            );

            return;
        }

        if (
            datePreset !== "ALL_TIME" &&
            datePreset !== "CUSTOM" &&
            (!hasDateFrom || !hasDateTo)
        ) {
            setError(
                "The selected preset requires both date filters.",
            );

            return;
        }

        const defaults = Object.fromEntries(
            Object.entries(
                version.filterConfig?.defaults ?? {},
            ).filter(([key]) =>
                enabledFilters.includes(
                    key as DashboardFilterKey,
                ),
            ),
        );

        await onSave({
            ...(name.trim()
                ? {
                    name: name.trim(),
                }
                : {}),

            description:
                description.trim(),

            changeNotes:
                changeNotes.trim(),

            layoutConfig: {
                ...version.layoutConfig,
                columns: 12,
            },

            filterConfig: {
                enabledFilters,
                defaults,
                datePreset,
            },
        });
    }

    // ==================================================
    // RENDER
    // ==================================================

    return (
        <form
            className={`${panelClass} space-y-5`}
            onSubmit={(event) => {
                event.preventDefault();
                void submit();
            }}
        >
            <div className="
                flex flex-wrap items-start
                justify-between gap-3
            ">
                <div>
                    <h2 className="
                        font-semibold text-gray-800
                        dark:text-white
                    ">
                        Version configuration
                    </h2>

                    <p className="
                        mt-1 text-xs text-gray-500
                        dark:text-gray-400
                    ">
                        Configure version metadata,
                        dashboard filters and the
                        default date range.
                    </p>
                </div>

                {readOnly && (
                    <span className="
                        rounded-full bg-gray-100
                        px-3 py-1 text-xs
                        font-medium text-gray-600
                        dark:bg-gray-800
                        dark:text-gray-300
                    ">
                        Read only
                    </span>
                )}
            </div>

            <fieldset
                disabled={disabled}
                className="space-y-5"
            >
                {/* VERSION NAME */}

                <label className="block text-sm">
                    Version display name

                    <input
                        className={`${inputClass} mt-1`}
                        value={name}
                        maxLength={255}
                        onChange={(event) => {
                            setName(event.target.value);
                            setError(null);
                        }}
                    />
                </label>

                {/* DESCRIPTION */}

                <label className="block text-sm">
                    Description

                    <textarea
                        className="
                            mt-1 w-full rounded-lg border
                            border-gray-300 bg-transparent p-3
                            dark:border-gray-700
                        "
                        rows={3}
                        maxLength={5000}
                        value={description}
                        onChange={(event) => {
                            setDescription(
                                event.target.value,
                            );

                            setError(null);
                        }}
                    />
                </label>

                {/* CHANGE NOTES */}

                <label className="block text-sm">
                    Change notes

                    <textarea
                        className="
                            mt-1 w-full rounded-lg border
                            border-gray-300 bg-transparent p-3
                            dark:border-gray-700
                        "
                        rows={3}
                        maxLength={5000}
                        value={changeNotes}
                        onChange={(event) => {
                            setChangeNotes(
                                event.target.value,
                            );

                            setError(null);
                        }}
                    />
                </label>

                {/* DEFAULT DATE PRESET */}

                <label className="block text-sm">
                    Default date preset

                    <select
                        className={`${inputClass} mt-1`}
                        value={datePreset}
                        onChange={(event) => {
                            setDatePreset(
                                event.target.value as DashboardDatePreset,
                            );

                            setError(null);
                        }}
                    >
                        {DASHBOARD_DATE_PRESETS.map(
                            (preset) => (
                                <option
                                    key={preset}
                                    value={preset}
                                >
                                    {humanizeDashboardText(
                                        preset,
                                    )}
                                </option>
                            ),
                        )}
                    </select>
                </label>

                {/* ENABLED DASHBOARD FILTERS */}

                <div>
                    <h3 className="
                        mb-1 text-sm font-medium
                    ">
                        Enabled dashboard filters
                    </h3>

                    <p className="
                        mb-3 text-xs text-gray-500
                    ">
                        Available filters depend on the
                        configured widget providers.
                    </p>

                    <div className="
                        grid grid-cols-2 gap-3
                        md:grid-cols-3 xl:grid-cols-4
                    ">
                        {DASHBOARD_FILTER_KEYS.map(
                            (key) => {
                                const checked =
                                    enabledFilters.includes(
                                        key,
                                    );

                                const supported =
                                    supportedFilters.has(
                                        key,
                                    );

                                return (
                                    <label
                                        key={key}
                                        className={[
                                            "flex items-center gap-2",
                                            "rounded-lg border",
                                            "border-gray-200 p-3",
                                            "text-sm dark:border-gray-700",

                                            !checked && !supported
                                                ? "opacity-50"
                                                : "",
                                        ].join(" ")}
                                    >
                                        <input
                                            type="checkbox"
                                            checked={checked}
                                            disabled={
                                                disabled ||
                                                (
                                                    !checked &&
                                                    !supported
                                                )
                                            }
                                            onChange={() =>
                                                toggleFilter(key)
                                            }
                                        />

                                        {humanizeDashboardText(
                                            key,
                                        )}
                                    </label>
                                );
                            },
                        )}
                    </div>
                </div>

                {/* VALIDATION ERROR */}

                {error && (
                    <p
                        role="alert"
                        className="text-sm text-red-500"
                    >
                        {error}
                    </p>
                )}

                {/* UNSAVED CHANGES */}

                {dirty && !readOnly && (
                    <p
                        role="status"
                        className="
                            rounded-lg bg-amber-50 p-3
                            text-xs font-medium
                            text-amber-700
                            dark:bg-amber-500/10
                            dark:text-amber-400
                        "
                    >
                        You have unsaved version
                        configuration changes.
                    </p>
                )}

                {/* FORM ACTIONS */}

                {!readOnly && (
                    <div className="
                        flex flex-wrap items-center gap-3
                    ">
                        <button
                            className={primaryClass}
                            type="submit"
                            disabled={saving || !dirty}
                        >
                            {saving
                                ? "Saving..."
                                : "Save version configuration"}
                        </button>

                        {dirty && (
                            <button
                                type="button"
                                disabled={saving}
                                className="
                                    rounded-lg border
                                    border-gray-300 px-4 py-2
                                    text-sm text-gray-600
                                    dark:border-gray-700
                                    dark:text-gray-300
                                "
                                onClick={discardChanges}
                            >
                                Discard changes
                            </button>
                        )}
                    </div>
                )}
            </fieldset>
        </form>
    );
}