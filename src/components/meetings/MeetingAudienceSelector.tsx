import {
    useEffect,
    useState,
} from "react";

import regionService
    from "../../api/RegionApi";

import memberLookupService
    from "../../api/MemberLookupApi";

import {
    getApiError,
} from "../../utils/apiError";

import {
    MEETING_AUDIENCE_OPTIONS,
} from "../../constants/meetingConstants";

import {
    getAudienceKey,
    normalizeMeetingAudiences,
} from "../../utils/meetingUtils";

import type {
    MeetingAudienceInput,
    MeetingAudienceType,
} from "../../types/MeetingType";

interface Option {
    id: string;
    name: string;
}

type ScopedAudienceType =
    Exclude<MeetingAudienceType, "GLOBAL">;

type AudienceOptions =
    Record<ScopedAudienceType, Option[]>;

interface Props {
    value: MeetingAudienceInput[];

    onChange: (
        value: MeetingAudienceInput[],
    ) => void;

    disabled?: boolean;
}

const initialOptions: AudienceOptions = {
    REGION: [],
    BRANCH: [],
    CHAPTER: [],
    GROUP: [],
    MEMBER: [],
};

const fieldMap = {
    REGION: "regionId",
    BRANCH: "branchId",
    CHAPTER: "chapterId",
    GROUP: "groupId",
    MEMBER: "memberId",
} as const;

const inputClass =
    "h-11 w-full rounded-lg border " +
    "border-gray-300 bg-transparent px-3 " +
    "text-sm dark:border-gray-700 " +
    "dark:text-white/90";

function uniqueOptions(
    values: (
        Option | null | undefined
    )[],
): Option[] {
    const result =
        new Map<string, Option>();

    for (const value of values) {
        if (value?.id && value.name) {
            result.set(
                value.id,
                value,
            );
        }
    }

    return [...result.values()].sort(
        (first, second) =>
            first.name.localeCompare(
                second.name,
            ),
    );
}

export default function MeetingAudienceSelector({
    value,
    onChange,
    disabled = false,
}: Props) {
    const [options, setOptions] =
        useState<AudienceOptions>(
            initialOptions,
        );

    const [type, setType] =
        useState<MeetingAudienceType>(
            "GLOBAL",
        );

    const [selectedId, setSelectedId] =
        useState("");

    const [search, setSearch] =
        useState("");

    const [loading, setLoading] =
        useState(true);

    const [error, setError] =
        useState("");

    useEffect(() => {
        let active = true;

        const controller =
            new AbortController();

        async function loadOptions() {
            try {
                setLoading(true);
                setError("");

                const [regions, members] =
                    await Promise.allSettled([
                        regionService.getAll(),

                        memberLookupService.getAll(
                            {
                                status: "ACTIVE",
                            },
                            controller.signal,
                        ),
                    ]);

                if (!active) {
                    return;
                }

                const regionData =
                    regions.status === "fulfilled"
                        ? regions.value.data
                        : [];

                const memberData =
                    members.status === "fulfilled"
                        ? members.value.data
                        : [];

                setOptions({
                    REGION: uniqueOptions([
                        ...regionData,
                        ...memberData.map(
                            (member) =>
                                member.region,
                        ),
                    ]),

                    BRANCH: uniqueOptions(
                        memberData.map(
                            (member) =>
                                member.branch,
                        ),
                    ),

                    CHAPTER: uniqueOptions(
                        memberData.map(
                            (member) =>
                                member.chapter,
                        ),
                    ),

                    GROUP: uniqueOptions(
                        memberData.map(
                            (member) =>
                                member.group,
                        ),
                    ),

                    MEMBER: uniqueOptions(
                        memberData.map(
                            (member) => ({
                                id: member.id,

                                name:
                                    `${member.fullName || "Member"} — ${member.membershipNumber}`,
                            }),
                        ),
                    ),
                });

                if (
                    regions.status === "rejected"
                ) {
                    setError(
                        getApiError(
                            regions.reason,
                        ).message,
                    );
                }

                if (
                    members.status === "rejected"
                ) {
                    setError(
                        getApiError(
                            members.reason,
                        ).message,
                    );
                }
            } finally {
                if (active) {
                    setLoading(false);
                }
            }
        }

        void loadOptions();

        return () => {
            active = false;
            controller.abort();
        };
    }, []);

    function addAudience() {
        if (type === "GLOBAL") {
            onChange([
                { type: "GLOBAL" },
            ]);

            return;
        }

        if (!selectedId) {
            return;
        }

        const audience: MeetingAudienceInput = {
            type,

            [fieldMap[type]]: selectedId,
        };

        onChange(
            normalizeMeetingAudiences([
                ...value.filter(
                    (item) =>
                        item.type !== "GLOBAL",
                ),

                audience,
            ]),
        );

        setSelectedId("");
        setSearch("");
    }

    function removeAudience(
        key: string,
    ) {
        onChange(
            value.filter(
                (item) =>
                    getAudienceKey(item) !== key,
            ),
        );
    }

    function audienceLabel(
        audience: MeetingAudienceInput,
    ) {
        if (audience.type === "GLOBAL") {
            return "All Members";
        }

        const id =
            audience[
                fieldMap[audience.type]
            ];

        const name =
            options[audience.type].find(
                (option) => option.id === id,
            )?.name;

        return (
            name ??
            `Selected ${audience.type.toLowerCase()}`
        );
    }

    const availableOptions =
        type === "GLOBAL"
            ? []
            : options[type].filter(
                (option) =>
                    option.name
                        .toLowerCase()
                        .includes(
                            search.toLowerCase(),
                        ),
            );

    return (
        <div className="
            space-y-4 rounded-xl
            border border-gray-200 p-4
            dark:border-gray-800
        ">
            <div>
                <h3 className="
                    font-medium text-gray-800
                    dark:text-white/90
                ">
                    Meeting Audience
                </h3>

                <p className="
                    mt-1 text-sm text-gray-500
                ">
                    Select the members or
                    organizational units to invite.
                </p>
            </div>

            {error && (
                <p
                    role="alert"
                    className="text-sm text-red-500"
                >
                    {error}
                </p>
            )}

            <div className="grid gap-3 md:grid-cols-2">
                <select
                    aria-label="Audience type"
                    className={inputClass}
                    value={type}
                    disabled={disabled}
                    onChange={(event) => {
                        setType(
                            event.target.value as
                                MeetingAudienceType,
                        );

                        setSelectedId("");
                        setSearch("");
                    }}
                >
                    {MEETING_AUDIENCE_OPTIONS.map(
                        (option) => (
                            <option
                                key={option.value}
                                value={option.value}
                            >
                                {option.label}
                            </option>
                        ),
                    )}
                </select>

                {type !== "GLOBAL" && (
                    <div className="space-y-2">
                        <input
                            type="search"
                            aria-label="Search audience"
                            placeholder="Search by name..."
                            className={inputClass}
                            value={search}
                            disabled={
                                disabled || loading
                            }
                            onChange={(event) =>
                                setSearch(
                                    event.target.value,
                                )
                            }
                        />

                        <select
                            aria-label="Select audience"
                            className={inputClass}
                            value={selectedId}
                            disabled={
                                disabled ||
                                loading ||
                                !availableOptions.length
                            }
                            onChange={(event) =>
                                setSelectedId(
                                    event.target.value,
                                )
                            }
                        >
                            <option value="">
                                {loading
                                    ? "Loading..."
                                    : availableOptions.length
                                        ? "Select an option"
                                        : "No available options"}
                            </option>

                            {availableOptions.map(
                                (option) => (
                                    <option
                                        key={option.id}
                                        value={option.id}
                                    >
                                        {option.name}
                                    </option>
                                ),
                            )}
                        </select>
                    </div>
                )}
            </div>

            <button
                type="button"
                disabled={
                    disabled ||
                    (
                        type !== "GLOBAL" &&
                        !selectedId
                    )
                }
                onClick={addAudience}
                className="
                    rounded-lg bg-brand-500
                    px-4 py-2 text-sm
                    font-medium text-white
                    hover:bg-brand-600
                    disabled:opacity-50
                "
            >
                Add Audience
            </button>

            {value.length === 0 ? (
                <p className="text-sm text-gray-500">
                    No audience selected.
                </p>
            ) : (
                <div className="flex flex-wrap gap-2">
                    {value.map((audience) => (
                        <div
                            key={getAudienceKey(
                                audience,
                            )}
                            className="
                                flex items-center gap-2
                                rounded-lg bg-gray-100
                                px-3 py-2 text-sm
                                dark:bg-gray-800
                                dark:text-gray-300
                            "
                        >
                            {audienceLabel(audience)}

                            <button
                                type="button"
                                disabled={disabled}
                                aria-label={`Remove ${audienceLabel(audience)}`}
                                onClick={() =>
                                    removeAudience(
                                        getAudienceKey(
                                            audience,
                                        ),
                                    )
                                }
                                className="
                                    text-gray-500
                                    hover:text-red-500
                                "
                            >
                                ×
                            </button>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}