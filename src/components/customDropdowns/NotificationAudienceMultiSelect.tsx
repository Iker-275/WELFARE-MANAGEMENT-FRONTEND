import { useEffect, useRef, useState } from "react";

export interface NotificationAudienceOption {
    value: string;
    label: string;
    description?: string;
}

interface Props {
    label?: string;
    placeholder?: string;
    options: NotificationAudienceOption[];
    values: string[];
    onChange: (values: string[]) => void;
    disabled?: boolean;
    loading?: boolean;
    error?: string;
    emptyMessage?: string;
}

export default function NotificationAudienceMultiSelect({
    label,
    placeholder = "Select options",
    options,
    values,
    onChange,
    disabled = false,
    loading = false,
    error,
    emptyMessage = "No options available.",
}: Props) {
    const containerRef = useRef<HTMLDivElement>(null);

    const [isOpen, setIsOpen] = useState(false);
    const [search, setSearch] = useState("");

    const selectedValues = Array.from(
        new Set(values.filter(Boolean)),
    );

    const selectedSet = new Set(selectedValues);

    const optionsById = new Map(
        options.map((option) => [option.value, option]),
    );

    const normalizedSearch = search.trim().toLowerCase();

    const filteredOptions = options.filter((option) => {
        if (!normalizedSearch) {
            return true;
        }

        return [
            option.label,
            option.description ?? "",
        ]
            .join(" ")
            .toLowerCase()
            .includes(normalizedSearch);
    });

    useEffect(() => {
        function handleOutsideClick(event: MouseEvent) {
            if (
                containerRef.current &&
                !containerRef.current.contains(event.target as Node)
            ) {
                setIsOpen(false);
                setSearch("");
            }
        }

        document.addEventListener(
            "mousedown",
            handleOutsideClick,
        );

        return () => {
            document.removeEventListener(
                "mousedown",
                handleOutsideClick,
            );
        };
    }, []);

    useEffect(() => {
        if (disabled) {
            setIsOpen(false);
            setSearch("");
        }
    }, [disabled]);

    function toggleOption(optionValue: string) {
        if (disabled || loading || !optionValue) {
            return;
        }

        if (selectedSet.has(optionValue)) {
            onChange(
                selectedValues.filter(
                    (value) => value !== optionValue,
                ),
            );

            return;
        }

        onChange([...selectedValues, optionValue]);
    }

    function removeOption(optionValue: string) {
        if (disabled) {
            return;
        }

        onChange(
            selectedValues.filter(
                (value) => value !== optionValue,
            ),
        );
    }

    function clearSelection() {
        if (disabled) {
            return;
        }

        onChange([]);
    }

    return (
        <div
            ref={containerRef}
            className="relative space-y-2"
            onKeyDown={(event) => {
                if (event.key === "Escape") {
                    setIsOpen(false);
                    setSearch("");
                }
            }}
        >
            {label && (
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                    {label}
                </label>
            )}

            {/* DROPDOWN TRIGGER */}

            <button
                type="button"
                disabled={disabled || loading}
                aria-expanded={isOpen}
                aria-label={label ?? placeholder}
                onClick={() => {
                    setIsOpen((current) => !current);
                    setSearch("");
                }}
                className={`
                    flex w-full items-center justify-between
                    rounded-lg border bg-white px-4 py-2.5
                    text-left text-sm shadow-sm transition
                    dark:bg-gray-900
                    ${error
                        ? "border-red-500"
                        : "border-gray-300 dark:border-gray-700"
                    }
                    ${disabled || loading
                        ? "cursor-not-allowed opacity-60"
                        : "hover:border-gray-400"
                    }
                `}
            >
                <span className="text-gray-700 dark:text-gray-200">
                    {loading
                        ? "Loading options..."
                        : selectedValues.length > 0
                            ? `${selectedValues.length} selected`
                            : placeholder}
                </span>

                <svg
                    className={`h-4 w-4 text-gray-500 transition-transform ${isOpen ? "rotate-180" : ""
                        }`}
                    viewBox="0 0 20 20"
                    fill="currentColor"
                    aria-hidden="true"
                >
                    <path
                        fillRule="evenodd"
                        d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z"
                        clipRule="evenodd"
                    />
                </svg>
            </button>

            {/* DROPDOWN CONTENT */}

            {isOpen && !disabled && (
                <div className="absolute left-0 right-0 top-full z-50 mt-1 rounded-lg border border-gray-200 bg-white shadow-lg dark:border-gray-700 dark:bg-gray-900">
                    <div className="border-b border-gray-200 p-3 dark:border-gray-700">
                        <input
                            type="search"
                            autoFocus
                            value={search}
                            aria-label="Search options"
                            placeholder="Search options..."
                            onChange={(event) =>
                                setSearch(event.target.value)
                            }
                            className="w-full rounded-lg border border-gray-300 bg-transparent px-3 py-2 text-sm outline-none focus:border-brand-500 dark:border-gray-700 dark:text-white"
                        />
                    </div>

                    <div className="max-h-64 overflow-y-auto p-1">
                        {loading ? (
                            <div className="p-3 text-sm text-gray-500">
                                Loading options...
                            </div>
                        ) : filteredOptions.length === 0 ? (
                            <div className="p-3 text-sm text-gray-500">
                                {normalizedSearch
                                    ? "No matching results."
                                    : emptyMessage}
                            </div>
                        ) : (
                            filteredOptions.map((option) => (
                                <label
                                    key={option.value}
                                    className={`
                                        flex cursor-pointer items-start
                                        gap-3 rounded-md px-3 py-2.5
                                        hover:bg-gray-50
                                        dark:hover:bg-gray-800
                                        ${selectedSet.has(option.value)
                                            ? "bg-gray-50 dark:bg-gray-800"
                                            : ""
                                        }
                                    `}
                                >
                                    <input
                                        type="checkbox"
                                        checked={selectedSet.has(
                                            option.value,
                                        )}
                                        onChange={() =>
                                            toggleOption(option.value)
                                        }
                                        className="mt-1"
                                    />

                                    <div className="min-w-0 flex-1">
                                        <div className="break-words text-sm font-medium text-gray-700 dark:text-gray-200">
                                            {option.label}
                                        </div>

                                        {option.description && (
                                            <div className="mt-0.5 break-words text-xs text-gray-500">
                                                {option.description}
                                            </div>
                                        )}
                                    </div>
                                </label>
                            ))
                        )}
                    </div>

                    <div className="flex items-center justify-between border-t border-gray-200 p-3 dark:border-gray-700">
                        <span className="text-xs text-gray-500">
                            {selectedValues.length} selected
                        </span>

                        <button
                            type="button"
                            onClick={() => {
                                setIsOpen(false);
                                setSearch("");
                            }}
                            className="text-sm font-medium text-brand-500"
                        >
                            Done
                        </button>
                    </div>
                </div>
            )}

            {/* SELECTED OPTIONS */}

            {selectedValues.length > 0 && (
                <div className="space-y-2">
                    <div className="flex flex-wrap gap-2">
                        {selectedValues.map((value) => {
                            const option = optionsById.get(value);

                            return (
                                <div
                                    key={value}
                                    className="inline-flex max-w-full items-center gap-2 rounded-lg border border-brand-200 bg-brand-50 px-3 py-1.5 text-xs text-brand-700 dark:border-brand-500/30 dark:bg-brand-500/10 dark:text-brand-400"
                                >
                                    {/* <span className="break-all">
                                        {option?.label ??
                                            `Selected record (${value})`}
                                    </span> */}
                                    <span className="break-all">
                                        {option?.label || "Selected record"}
                                    </span>

                                    <button
                                        type="button"
                                        disabled={disabled}
                                        aria-label={`Remove ${option?.label ?? value
                                            }`}
                                        onClick={() =>
                                            removeOption(value)
                                        }
                                        className="font-semibold hover:text-red-500 disabled:opacity-50"
                                    >
                                        ×
                                    </button>
                                </div>
                            );
                        })}
                    </div>

                    <button
                        type="button"
                        disabled={disabled}
                        onClick={clearSelection}
                        className="text-xs text-red-500 hover:text-red-600 disabled:opacity-50"
                    >
                        Clear selection
                    </button>
                </div>
            )}

            {error && (
                <p className="text-sm text-red-500">
                    {error}
                </p>
            )}
        </div>
    );
}