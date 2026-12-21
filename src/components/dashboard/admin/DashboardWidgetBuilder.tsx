import { useMemo, useState } from "react";

import type {
    DashboardDefinition,
    DashboardWidgetPayload,
} from "../../../types/DashboardAdminType";

import {
    createWidgetPayload,
    reorderDashboardWidgets,
    normalizeDashboardCode,
    DASHBOARD_INPUT_CLASS as inputClass,
    DASHBOARD_BUTTON_CLASS as buttonClass,
    DASHBOARD_PRIMARY_CLASS as primaryClass,
    DASHBOARD_PANEL_CLASS as panelClass,
} from "../../../utils/dashboardAdminUtils";

import {
    humanizeDashboardText,
} from "../../../utils/dashboardRuntimeUtils";
import DashboardWidgetConfiguration
    from "./DashboardWidgetConfiguration";
interface Props {
    definitions: DashboardDefinition[];
    widgets: DashboardWidgetPayload[];
    onChange: (widgets: DashboardWidgetPayload[]) => void;
    onSave: () => void;
    readOnly?: boolean;
    saving?: boolean;
    dirty?: boolean;
}

const spans: Record<number, string> = {
    1: "lg:col-span-1",
    2: "lg:col-span-2",
    3: "lg:col-span-3",
    4: "lg:col-span-4",
    5: "lg:col-span-5",
    6: "lg:col-span-6",
    7: "lg:col-span-7",
    8: "lg:col-span-8",
    9: "lg:col-span-9",
    10: "lg:col-span-10",
    11: "lg:col-span-11",
    12: "lg:col-span-12",
};

export default function DashboardWidgetBuilder({
    definitions,
    widgets,
    onChange,
    onSave,
    readOnly = false,
    saving = false,
    dirty = false,
}: Props) {
    const [search, setSearch] = useState("");
    const [category, setCategory] = useState("");
    const [selectedIndex, setSelectedIndex] =
        useState<number | null>(null);

    const disabled = readOnly || saving;

    const categories = useMemo(
        () => [...new Set(
            definitions.map((item) => item.category),
        )].sort(),
        [definitions],
    );

    const catalogue = definitions.filter((definition) => {
        const term = search.toLowerCase();

        return (
            definition.isExecutable &&
            (!category || definition.category === category) &&
            `${definition.name} ${definition.code}`
                .toLowerCase()
                .includes(term)
        );
    });

    const selected =
        selectedIndex === null
            ? undefined
            : widgets[selectedIndex];

    const definition = definitions.find(
        (item) => item.code === selected?.providerCode,
    );

    function update(
        patch: Partial<DashboardWidgetPayload>,
    ) {
        if (disabled || selectedIndex === null) {
            return;
        }

        onChange(
            widgets.map((widget, index) =>
                index === selectedIndex
                    ? { ...widget, ...patch }
                    : widget,
            ),
        );
    }

    function add(definition: DashboardDefinition) {
        if (disabled || widgets.length >= 60) {
            return;
        }

        onChange([
            ...widgets,
            createWidgetPayload(definition, widgets),
        ]);

        setSelectedIndex(widgets.length);
    }

    function remove() {
        if (disabled || selectedIndex === null) {
            return;
        }

        if (!window.confirm("Remove this widget from the draft?")) {
            return;
        }

        onChange(
            widgets
                .filter((_, index) => index !== selectedIndex)
                .map((widget, index) => ({
                    ...widget,
                    displayOrder: index + 1,
                })),
        );

        setSelectedIndex(null);
    }

    function move(direction: -1 | 1) {
        if (disabled || selectedIndex === null) {
            return;
        }

        const next = selectedIndex + direction;

        if (next < 0 || next >= widgets.length) {
            return;
        }

        onChange(
            reorderDashboardWidgets(
                widgets,
                selectedIndex,
                direction,
            ),
        );

        setSelectedIndex(next);
    }

    return (
        <div className="space-y-5">
            <div className="
                flex flex-wrap items-center
                justify-between gap-3
            ">
                <div>
                    <h2 className="
                        text-lg font-semibold
                        text-gray-800 dark:text-white
                    ">
                        Widget builder
                    </h2>

                    <p className="text-sm text-gray-500">
                        {widgets.length} / 60 widgets
                        {dirty ? " · Unsaved changes" : ""}
                        {readOnly ? " · Read only" : ""}
                    </p>
                </div>

                {!readOnly && (
                    <button
                        className={primaryClass}
                        disabled={saving || !dirty}
                        onClick={onSave}
                    >
                        {saving ? "Saving..." : "Save widgets"}
                    </button>
                )}
            </div>

            <div className="
                grid grid-cols-1 gap-5
                xl:grid-cols-3
            ">
                {/* PROVIDER CATALOGUE */}

                <section className={panelClass}>
                    <h3 className="
                        mb-4 font-semibold
                        text-gray-800 dark:text-white
                    ">
                        Widget catalogue
                    </h3>

                    <div className="space-y-3">
                        <input
                            className={inputClass}
                            placeholder="Search providers..."
                            value={search}
                            onChange={(event) =>
                                setSearch(event.target.value)
                            }
                        />

                        <select
                            className={inputClass}
                            value={category}
                            onChange={(event) =>
                                setCategory(event.target.value)
                            }
                        >
                            <option value="">
                                All categories
                            </option>

                            {categories.map((item) => (
                                <option key={item} value={item}>
                                    {humanizeDashboardText(item)}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="
                        mt-4 max-h-[520px]
                        space-y-2 overflow-y-auto
                    ">
                        {catalogue.map((item) => (
                            <button
                                key={item.code}
                                type="button"
                                disabled={disabled}
                                onClick={() => add(item)}
                                className="
                                    flex w-full items-center
                                    justify-between gap-3
                                    rounded-lg border
                                    border-gray-200 p-3
                                    text-left hover:border-brand-500
                                    dark:border-gray-700
                                    disabled:opacity-50
                                "
                            >
                                <div>
                                    <p className="
                                        text-sm font-medium
                                        text-gray-800
                                        dark:text-gray-200
                                    ">
                                        {item.name}
                                    </p>

                                    <p className="
                                        mt-1 text-xs text-gray-500
                                    ">
                                        {humanizeDashboardText(
                                            item.category,
                                        )}
                                    </p>
                                </div>

                                <span className="
                                    text-xl text-brand-500
                                ">
                                    +
                                </span>
                            </button>
                        ))}

                        {!catalogue.length && (
                            <p className="text-sm text-gray-500">
                                No matching providers.
                            </p>
                        )}
                    </div>
                </section>

                {/* WIDGET ORDER */}

                <section className={panelClass}>
                    <h3 className="
                        mb-4 font-semibold
                        text-gray-800 dark:text-white
                    ">
                        Configured widgets
                    </h3>

                    <div className="
                        max-h-[620px]
                        space-y-2 overflow-y-auto
                    ">
                        {widgets.map((widget, index) => (
                            <button
                                key={`${widget.code}-${index}`}
                                type="button"
                                onClick={() =>
                                    setSelectedIndex(index)
                                }
                                className={[
                                    "w-full rounded-lg border p-3",
                                    "text-left",

                                    selectedIndex === index
                                        ? "border-brand-500 bg-brand-500/5"
                                        : "border-gray-200 dark:border-gray-700",
                                ].join(" ")}
                            >
                                <p className="
                                    text-sm font-medium
                                    text-gray-800
                                    dark:text-gray-200
                                ">
                                    {index + 1}. {widget.title}
                                </p>

                                <p className="
                                    mt-1 text-xs text-gray-500
                                ">
                                    {humanizeDashboardText(
                                        widget.widgetType,
                                    )}
                                    {" · "}
                                    {widget.dataScope}
                                    {" · "}
                                    {widget.columnSpan}/12
                                    {!widget.isVisible
                                        ? " · Hidden"
                                        : ""}
                                </p>
                            </button>
                        ))}

                        {!widgets.length && (
                            <p className="text-sm text-gray-500">
                                Add a provider from the catalogue.
                            </p>
                        )}
                    </div>
                </section>

                {/* CONFIGURATION EDITOR */}

                <section className={panelClass}>
                    <h3 className="
                        mb-4 font-semibold
                        text-gray-800 dark:text-white
                    ">
                        Widget configuration
                    </h3>

                    {!selected ? (
                        <p className="text-sm text-gray-500">
                            Select a configured widget to edit it.
                        </p>
                    ) : (
                        <fieldset
                            disabled={disabled}
                            className="space-y-4"
                        >
                            <label className="block text-sm">
                                Title

                                <input
                                    className={`${inputClass} mt-1`}
                                    value={selected.title}
                                    onChange={(event) =>
                                        update({
                                            title: event.target.value,
                                        })
                                    }
                                />
                            </label>

                            <label className="block text-sm">
                                Widget code

                                <input
                                    className={`${inputClass} mt-1`}
                                    value={selected.code}
                                    onChange={(event) =>
                                        update({
                                            code: normalizeDashboardCode(
                                                event.target.value,
                                            ),
                                        })
                                    }
                                />
                            </label>

                            <label className="block text-sm">
                                Description

                                <textarea
                                    className="
                                        mt-1 w-full rounded-lg
                                        border border-gray-300
                                        bg-transparent p-3
                                        dark:border-gray-700
                                    "
                                    rows={3}
                                    value={selected.description ?? ""}
                                    onChange={(event) =>
                                        update({
                                            description:
                                                event.target.value,
                                        })
                                    }
                                />
                            </label>

                            <label className="block text-sm">
                                Widget type

                                <select
                                    className={`${inputClass} mt-1`}
                                    value={selected.widgetType}
                                    onChange={(event) =>
                                        update({
                                            widgetType:
                                                event.target.value as
                                                DashboardWidgetPayload["widgetType"],
                                        })
                                    }
                                >
                                    {(
                                        definition?.supportedWidgetTypes ??
                                        [selected.widgetType]
                                    ).map((type) => (
                                        <option key={type} value={type}>
                                            {humanizeDashboardText(type)}
                                        </option>
                                    ))}
                                </select>
                            </label>

                            <label className="block text-sm">
                                Data scope

                                <select
                                    className={`${inputClass} mt-1`}
                                    value={selected.dataScope}
                                    onChange={(event) =>
                                        update({
                                            dataScope:
                                                event.target.value as
                                                DashboardWidgetPayload["dataScope"],
                                        })
                                    }
                                >
                                    {(
                                        definition?.supportedScopes ??
                                        [selected.dataScope]
                                    ).map((scope) => (
                                        <option key={scope} value={scope}>
                                            {humanizeDashboardText(scope)}
                                        </option>
                                    ))}
                                </select>
                            </label>

                            {selected.dataScope === "GLOBAL" && (
                                <p className="text-xs text-amber-600">
                                    Global data still requires the
                                    relevant backend business permissions.
                                </p>
                            )}

                            <div className="grid grid-cols-2 gap-3">
                                <label className="block text-sm">
                                    Columns

                                    <input
                                        className={`${inputClass} mt-1`}
                                        type="number"
                                        min={1}
                                        max={12}
                                        value={selected.columnSpan}
                                        onChange={(event) =>
                                            update({
                                                columnSpan:
                                                    Number(event.target.value),
                                            })
                                        }
                                    />
                                </label>

                                <label className="block text-sm">
                                    Rows

                                    <input
                                        className={`${inputClass} mt-1`}
                                        type="number"
                                        min={1}
                                        value={selected.rowSpan}
                                        onChange={(event) =>
                                            update({
                                                rowSpan:
                                                    Number(event.target.value),
                                            })
                                        }
                                    />
                                </label>
                            </div>

                            {!!definition?.supportedGroupings.length && (
                                <label className="block text-sm">
                                    Group by

                                    <select
                                        className={`${inputClass} mt-1`}
                                        value={selected.config.groupBy ?? ""}
                                        onChange={(event) => {
                                            const config = {
                                                ...selected.config,
                                            };

                                            if (event.target.value) {
                                                config.groupBy =
                                                    event.target.value;
                                            } else {
                                                delete config.groupBy;
                                            }

                                            update({ config });
                                        }}
                                    >
                                        <option value="">
                                            Provider default
                                        </option>

                                        {definition.supportedGroupings.map(
                                            (grouping) => (
                                                <option
                                                    key={grouping}
                                                    value={grouping}
                                                >
                                                    {humanizeDashboardText(
                                                        grouping,
                                                    )}
                                                </option>
                                            ),
                                        )}
                                    </select>
                                </label>
                            )}

                            {definition?.supportedFilters.includes("limit") && (
                                <label className="block text-sm">
                                    Record limit

                                    <input
                                        type="number"
                                        min={1}
                                        max={definition.maximumLimit ?? 100}
                                        className={`${inputClass} mt-1`}
                                        value={selected.config.limit ?? ""}
                                        onChange={(event) => {
                                            const config = {
                                                ...selected.config,
                                            };

                                            if (event.target.value) {
                                                config.limit =
                                                    Number(event.target.value);
                                            } else {
                                                delete config.limit;
                                            }

                                            update({ config });
                                        }}
                                    />
                                </label>
                            )}

                            {definition?.supportsComparison && (
                                <label className="
                                    flex items-center gap-2 text-sm
                                ">
                                    <input
                                        type="checkbox"
                                        checked={Boolean(
                                            selected.config.comparison,
                                        )}
                                        onChange={(event) =>
                                            update({
                                                config: {
                                                    ...selected.config,
                                                    comparison:
                                                        event.target.checked,
                                                },
                                            })
                                        }
                                    />

                                    Compare with previous period
                                </label>
                            )}
                            {selected && definition && (
                                <DashboardWidgetConfiguration
                                    widget={selected}
                                    definition={definition}
                                    disabled={disabled}
                                    onChange={update}
                                />
                            )}
                            <label className="
                                flex items-center gap-2 text-sm
                            ">
                                <input
                                    type="checkbox"
                                    checked={selected.isVisible}
                                    onChange={(event) =>
                                        update({
                                            isVisible: event.target.checked,
                                        })
                                    }
                                />

                                Visible on dashboard
                            </label>

                            <div className="flex flex-wrap gap-2">
                                <button
                                    className={buttonClass}
                                    onClick={() => move(-1)}
                                    disabled={selectedIndex === 0}
                                >
                                    Move up
                                </button>

                                <button
                                    className={buttonClass}
                                    onClick={() => move(1)}
                                    disabled={
                                        selectedIndex === widgets.length - 1
                                    }
                                >
                                    Move down
                                </button>

                                <button
                                    className="
                                        rounded-lg border
                                        border-red-200 px-3 py-2
                                        text-sm text-red-500
                                    "
                                    onClick={remove}
                                >
                                    Remove
                                </button>
                            </div>
                        </fieldset>
                    )}
                </section>
            </div>

            {/* CONFIGURATION PREVIEW */}

            <section className={panelClass}>
                <h3 className="
                    mb-4 font-semibold
                    text-gray-800 dark:text-white
                ">
                    Dashboard layout preview
                </h3>

                <div className="grid grid-cols-12 gap-4">
                    {widgets
                        .map((widget, index) => ({
                            widget,
                            index,
                        }))
                        .filter(({ widget }) => widget.isVisible)
                        .map(({ widget, index }) => (
                            <button
                                key={`${widget.code}-${index}`}
                                type="button"
                                onClick={() =>
                                    setSelectedIndex(index)
                                }
                                className={[
                                    "col-span-12 rounded-xl border",
                                    "border-gray-200 p-4 text-left",
                                    "dark:border-gray-700",
                                    spans[widget.columnSpan] ??
                                    "lg:col-span-12",
                                    selectedIndex === index
                                        ? "ring-2 ring-brand-500"
                                        : "",
                                ].join(" ")}
                            >
                                <p className="
                                    text-sm font-medium
                                    text-gray-800
                                    dark:text-gray-200
                                ">
                                    {widget.title}
                                </p>

                                <div
                                    className="
                                        mt-3 flex items-center
                                        justify-center rounded-lg
                                        bg-gray-50 text-gray-400
                                        dark:bg-gray-800
                                    "
                                    style={{
                                        minHeight:
                                            widget.rowSpan > 1
                                                ? 160
                                                : 65,
                                    }}
                                >
                                    {humanizeDashboardText(
                                        widget.widgetType,
                                    )}
                                </div>
                            </button>
                        ))}
                </div>
            </section>
        </div>
    );
}

// {selected && definition && (
//     <DashboardWidgetConfiguration
//         widget={selected}
//         definition={definition}
//         disabled={disabled}
//         onChange={update}
//     />
// )}