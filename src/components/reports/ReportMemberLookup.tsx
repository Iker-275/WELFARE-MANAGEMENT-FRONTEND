import {
    useEffect,
    useState,
} from "react";

import memberLookupService
    from "../../api/MemberLookupApi";

import type {
    MemberLookup,
} from "../../types/MemberIdentityType";

import type {
    ReportFilters,
} from "../../types/ReportTypes";

import {
    reportStyles as styles,
} from "./reportStyles";

interface Props {
    value: string;
    onChange: (value: string) => void;
    filters: ReportFilters;
    disabled?: boolean;
}

export default function ReportMemberLookup({
    value,
    onChange,
    filters,
    disabled = false,
}: Props) {
    const [search, setSearch] =
        useState("");

    const [options, setOptions] =
        useState<MemberLookup[]>([]);

    const [selected, setSelected] =
        useState<MemberLookup | null>(null);

    const [loading, setLoading] =
        useState(false);

    const [error, setError] =
        useState<string | null>(null);

    const {
        regionId,
        branchId,
        chapterId,
        countyId,
        groupId,
    } = filters;

    useEffect(() => {
        if (search.trim().length < 2) {
            setOptions([]);
            setLoading(false);
            setError(null);
            return;
        }

        const controller =
            new AbortController();

        setLoading(true);
        setError(null);
        setOptions([]);

        const timer = window.setTimeout(
            async () => {
                try {
                    const response =
                        await memberLookupService.getAll(
                            {
                                search: search.trim(),

                                regionId,
                                branchId,
                                chapterId,
                                countyId,
                                groupId,

                                includeContact: false,
                                includeEmployment: false,
                            },
                            controller.signal,
                        );

                    if (!controller.signal.aborted) {
                        setOptions(response.data);
                    }
                } catch {
                    if (!controller.signal.aborted) {
                        setError(
                            "Member lookup is unavailable.",
                        );
                    }
                } finally {
                    if (!controller.signal.aborted) {
                        setLoading(false);
                    }
                }
            },
            350,
        );

        return () => {
            controller.abort();
            window.clearTimeout(timer);
        };
    }, [
        search,
        regionId,
        branchId,
        chapterId,
        countyId,
        groupId,
    ]);

    return (
        <div>
            <label
                htmlFor="report-member-search"
                className={styles.label}
            >
                Member
            </label>

            {value ? (
                <div className="flex items-center gap-2">
                    <span className="
                        flex-1 rounded-lg border
                        border-gray-200 p-3 text-sm
                        dark:border-gray-700
                        dark:text-gray-200
                    ">
                        {selected?.id === value
                            ? `${selected.fullName} — ${selected.membershipNumber}`
                            : "Selected member"}
                    </span>

                    <button
                        type="button"
                        disabled={disabled}
                        className={styles.secondaryButton}
                        onClick={() => {
                            setSelected(null);
                            setSearch("");
                            onChange("");
                        }}
                    >
                        Clear
                    </button>
                </div>
            ) : (
                <>
                    <input
                        id="report-member-search"
                        className={styles.input}
                        value={search}
                        disabled={disabled}
                        placeholder="Search name or membership number"
                        onChange={(event) =>
                            setSearch(event.target.value)
                        }
                    />

                    {loading && (
                        <p className="mt-2 text-xs text-gray-500">
                            Searching members...
                        </p>
                    )}

                    {error && (
                        <p className="mt-2 text-xs text-red-500">
                            {error}
                        </p>
                    )}

                    {!loading && options.length > 0 && (
                        <div className="
                            mt-2 max-h-56 overflow-y-auto
                            rounded-lg border border-gray-200
                            dark:border-gray-700
                        ">
                            {options.map((member) => (
                                <button
                                    key={member.id}
                                    type="button"
                                    disabled={disabled}
                                    className="
                                        block w-full border-b
                                        border-gray-100 px-3 py-2
                                        text-left text-sm
                                        hover:bg-gray-50
                                        dark:border-gray-800
                                        dark:text-gray-200
                                        dark:hover:bg-gray-800
                                    "
                                    onClick={() => {
                                        setSelected(member);
                                        setSearch("");
                                        onChange(member.id);
                                    }}
                                >
                                    <div className="font-medium">
                                        {member.fullName}
                                    </div>

                                    <div className="text-xs text-gray-500">
                                        {member.membershipNumber}
                                    </div>
                                </button>
                            ))}
                        </div>
                    )}

                    {!loading &&
                        !error &&
                        search.trim().length >= 2 &&
                        options.length === 0 && (
                            <p className="mt-2 text-xs text-gray-500">
                                No matching members.
                            </p>
                        )}
                </>
            )}
        </div>
    );
}