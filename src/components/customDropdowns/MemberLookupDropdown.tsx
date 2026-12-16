import {
    useEffect,
    useId,
    useRef,
    useState,
} from "react";

import {
    useMemberLookup,
} from "../../hooks/useMemberLookup";

import type {
    MembershipStatus,
} from "../../types/MemberType";

import type {
    MemberLookup,
} from "../../types/MemberIdentityType";

import {
    getMemberLabel,
    getMemberDescription,
} from "../../utils/memberIdentityUtils";


export interface MemberLookupDropdownProps {
    value: string;

    onChange: (value: string) => void;

    onMemberChange?: (
        member: MemberLookup | null,
    ) => void;

    label?: string;

    placeholder?: string;

    disabled?: boolean;

    required?: boolean;

    error?: string;

    status?: MembershipStatus;

    regionId?: string;

    includeContact?: boolean;

    includeEmployment?: boolean;

    includeAllOption?: boolean;

    allOptionLabel?: string;

    className?: string;
}


export default function MemberLookupDropdown({
    value,

    onChange,

    onMemberChange,

    label = "Member",

    placeholder = "Select member",

    disabled = false,

    required = false,

    error,

    status,

    regionId,

    includeContact = false,

    includeEmployment = false,

    includeAllOption = false,

    allOptionLabel = "All members",

    className = "",
}: MemberLookupDropdownProps) {
    const fieldId = useId();

    const panelId = `${fieldId}-panel`;

    const containerRef =
        useRef<HTMLDivElement>(null);

    const triggerRef =
        useRef<HTMLButtonElement>(null);

    const searchRef =
        useRef<HTMLInputElement>(null);

    const [isOpen, setIsOpen] =
        useState(false);

    const {
        members,

        filteredMembers,

        search,

        setSearch,

        loading,

        error: lookupError,

        refresh,

        total,
    } = useMemberLookup({
        status,

        regionId,

        includeContact,

        includeEmployment,
    });

    const selectedMember =
        members.find(
            (member) => member.id === value,
        );


    // ==================================================
    // OUTSIDE CLICK AND ESCAPE
    // ==================================================

    useEffect(() => {
        if (!isOpen) {
            return;
        }

        searchRef.current?.focus();

        const handleOutsideClick = (
            event: MouseEvent,
        ) => {
            if (
                event.target instanceof Node &&
                !containerRef.current?.contains(
                    event.target,
                )
            ) {
                setIsOpen(false);
            }
        };

        const handleEscape = (
            event: KeyboardEvent,
        ) => {
            if (event.key === "Escape") {
                setIsOpen(false);

                triggerRef.current?.focus();
            }
        };

        document.addEventListener(
            "mousedown",
            handleOutsideClick,
        );

        document.addEventListener(
            "keydown",
            handleEscape,
        );

        return () => {
            document.removeEventListener(
                "mousedown",
                handleOutsideClick,
            );

            document.removeEventListener(
                "keydown",
                handleEscape,
            );
        };
    }, [isOpen]);


    // ==================================================
    // CLOSE WHEN DISABLED
    // ==================================================

    useEffect(() => {
        if (disabled) {
            setIsOpen(false);
        }
    }, [disabled]);


    // ==================================================
    // SELECT MEMBER
    // ==================================================

    const handleSelect = (
        member: MemberLookup | null,
    ) => {
        onChange(member?.id ?? "");

        onMemberChange?.(member);

        setIsOpen(false);

        setSearch("");

        triggerRef.current?.focus();
    };


    // ==================================================
    // DISPLAY LABEL
    // ==================================================

    const selectedLabel = selectedMember
        ? getMemberLabel(selectedMember)
        : value
            ? loading
                ? "Loading selected member..."
                : "Selected member unavailable"
            : includeAllOption
                ? allOptionLabel
                : placeholder;

    const displayError =
        error || lookupError;


    return (
        <div
            ref={containerRef}
            className={`relative w-full ${className}`}
        >
            {label && (
                <label
                    htmlFor={fieldId}
                    className="
                        mb-1.5 block text-sm font-medium
                        text-gray-700 dark:text-gray-300
                    "
                >
                    {label}

                    {required && (
                        <span className="ml-1 text-red-500">
                            *
                        </span>
                    )}
                </label>
            )}

            <button
                ref={triggerRef}
                id={fieldId}
                type="button"
                disabled={disabled}
                aria-expanded={isOpen}
                aria-controls={panelId}
                aria-invalid={Boolean(displayError)}
                aria-describedby={
                    displayError
                        ? `${fieldId}-error`
                        : undefined
                }
                onClick={() => {
                    setIsOpen(
                        (previous) => !previous,
                    );

                    setSearch("");
                }}
                className={`
                    flex w-full items-center
                    justify-between gap-3
                    rounded-lg border bg-white
                    px-4 py-2.5 text-left text-sm
                    shadow-sm transition
                    dark:bg-gray-900
                    ${
                        displayError
                            ? "border-red-500"
                            : "border-gray-300 dark:border-gray-700"
                    }
                    ${
                        disabled
                            ? "cursor-not-allowed opacity-60"
                            : "hover:border-gray-400"
                    }
                `}
            >
                <span
                    className={`
                        truncate
                        ${
                            selectedMember
                                ? "text-gray-800 dark:text-gray-200"
                                : "text-gray-500"
                        }
                    `}
                >
                    {selectedLabel}
                </span>

                <svg
                    className={`
                        h-4 w-4 shrink-0
                        text-gray-500 transition-transform
                        ${isOpen ? "rotate-180" : ""}
                    `}
                    viewBox="0 0 20 20"
                    fill="currentColor"
                    aria-hidden="true"
                >
                    <path
                        fillRule="evenodd"
                        d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.51a.75.75 0 01-1.08 0l-4.25-4.51a.75.75 0 01.02-1.06z"
                        clipRule="evenodd"
                    />
                </svg>
            </button>

            {isOpen && (
                <div
                    id={panelId}
                    className="
                        absolute left-0 right-0 z-50
                        mt-2 overflow-hidden rounded-xl
                        border border-gray-200 bg-white
                        shadow-lg dark:border-gray-700
                        dark:bg-gray-900
                    "
                >
                    <div
                        className="
                            border-b border-gray-100 p-3
                            dark:border-gray-800
                        "
                    >
                        <input
                            ref={searchRef}
                            type="search"
                            aria-label="Search members"
                            value={search}
                            onChange={(event) =>
                                setSearch(
                                    event.target.value,
                                )
                            }
                            placeholder={
                                includeContact
                                    ? "Name, number, email or phone..."
                                    : "Name or membership number..."
                            }
                            className="
                                w-full rounded-lg border
                                border-gray-300 bg-transparent
                                px-3 py-2 text-sm
                                text-gray-800 outline-none
                                focus:border-blue-500
                                dark:border-gray-700
                                dark:text-gray-200
                            "
                        />

                        <p
                            aria-live="polite"
                            className="
                                mt-2 text-xs text-gray-500
                            "
                        >
                            {loading
                                ? "Loading members..."
                                : `${filteredMembers.length} of ${total} members`}
                        </p>
                    </div>

                    <div
                        className="
                            max-h-72 overflow-y-auto
                            py-1
                        "
                    >
                        {loading ? (
                            <p className="px-4 py-4 text-sm text-gray-500">
                                Loading members...
                            </p>
                        ) : lookupError ? (
                            <div className="space-y-3 p-4">
                                <p className="text-sm text-red-500">
                                    {lookupError}
                                </p>

                                <button
                                    type="button"
                                    onClick={refresh}
                                    className="text-sm font-medium text-blue-600"
                                >
                                    Retry
                                </button>
                            </div>
                        ) : (
                            <>
                                {includeAllOption && (
                                    <button
                                        type="button"
                                        onClick={() =>
                                            handleSelect(null)
                                        }
                                        className="
                                            block w-full px-4
                                            py-3 text-left text-sm
                                            text-gray-700
                                            hover:bg-gray-50
                                            dark:text-gray-200
                                            dark:hover:bg-gray-800
                                        "
                                    >
                                        {allOptionLabel}
                                    </button>
                                )}

                                {filteredMembers.length === 0 ? (
                                    <p className="px-4 py-4 text-sm text-gray-500">
                                        No matching members found.
                                    </p>
                                ) : (
                                    filteredMembers.map(
                                        (member) => {
                                            const selected =
                                                member.id === value;

                                            return (
                                                <button
                                                    key={member.id}
                                                    type="button"
                                                    aria-pressed={selected}
                                                    onClick={() =>
                                                        handleSelect(member)
                                                    }
                                                    className={`
                                                        flex w-full
                                                        items-center
                                                        justify-between
                                                        gap-3 px-4 py-3
                                                        text-left
                                                        ${
                                                            selected
                                                                ? "bg-blue-50 dark:bg-blue-900/20"
                                                                : "hover:bg-gray-50 dark:hover:bg-gray-800"
                                                        }
                                                    `}
                                                >
                                                    <div className="min-w-0">
                                                        <p
                                                            className="
                                                                break-words text-sm
                                                                font-medium
                                                                text-gray-800
                                                                dark:text-gray-200
                                                            "
                                                        >
                                                            {getMemberLabel(member)}
                                                        </p>

                                                        <p
                                                            className="
                                                                mt-1 break-words
                                                                text-xs text-gray-500
                                                            "
                                                        >
                                                            {getMemberDescription(member)}
                                                        </p>
                                                    </div>

                                                    {selected && (
                                                        <span
                                                            className="
                                                                shrink-0 font-semibold
                                                                text-blue-600
                                                            "
                                                        >
                                                            ✓
                                                        </span>
                                                    )}
                                                </button>
                                            );
                                        },
                                    )
                                )}
                            </>
                        )}
                    </div>

                    {value && !required && !includeAllOption && (
                        <div
                            className="
                                border-t border-gray-100
                                p-3 dark:border-gray-800
                            "
                        >
                            <button
                                type="button"
                                onClick={() =>
                                    handleSelect(null)
                                }
                                className="text-sm text-gray-500 hover:text-red-500"
                            >
                                Clear selection
                            </button>
                        </div>
                    )}
                </div>
            )}

            {displayError && (
                <p
                    id={`${fieldId}-error`}
                    role="alert"
                    className="mt-1.5 text-sm text-red-500"
                >
                    {displayError}
                </p>
            )}
        </div>
    );
}