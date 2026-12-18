import type {
    MeetingQuorum,
} from "../../types/MeetingOperationsType";

interface Props {
    quorum: MeetingQuorum | null;
    loading?: boolean;
}

export default function MeetingQuorumCard({
    quorum,
    loading = false,
}: Props) {
    if (loading && !quorum) {
        return (
            <p className="text-sm text-gray-500">
                Loading quorum information...
            </p>
        );
    }

    if (!quorum) {
        return (
            <p className="text-sm text-gray-500">
                Quorum information is unavailable.
            </p>
        );
    }

    const statistics = [
        {
            label: "Eligible Members",
            value: quorum.eligibleMemberCount,
        },
        {
            label: "Required Quorum",
            value: quorum.requiredQuorumCount,
        },
        {
            label: "Present",
            value: quorum.presentCount,
        },
        {
            label: "Absent",
            value: quorum.absentCount,
        },
        {
            label: "Excused",
            value: quorum.excusedCount,
        },
        {
            label: "Not Recorded",
            value: quorum.notRecordedCount,
        },
    ];

    const percentage =
        quorum.attendancePercentage;

    return (
        <div className="space-y-5">
            <div className="
                grid grid-cols-2 gap-3
                lg:grid-cols-3
            ">
                {statistics.map((item) => (
                    <div
                        key={item.label}
                        className="
                            rounded-xl border
                            border-gray-200 p-4
                            dark:border-gray-800
                        "
                    >
                        <p className="
                            text-sm text-gray-500
                        ">
                            {item.label}
                        </p>

                        <p className="
                            mt-2 text-2xl
                            font-semibold text-gray-800
                            dark:text-white/90
                        ">
                            {item.value ?? "—"}
                        </p>
                    </div>
                ))}
            </div>

            {percentage !== null && (
                <div className="space-y-2">
                    <div className="
                        flex justify-between
                        text-sm text-gray-600
                        dark:text-gray-300
                    ">
                        <span>
                            Attendance Percentage
                        </span>

                        <span>
                            {percentage}%
                        </span>
                    </div>

                    <div className="
                        h-3 overflow-hidden
                        rounded-full bg-gray-100
                        dark:bg-gray-800
                    ">
                        <div
                            className="
                                h-full rounded-full
                                bg-brand-500
                            "
                            style={{
                                width: `${
                                    Math.min(
                                        100,
                                        Math.max(
                                            0,
                                            percentage,
                                        ),
                                    )
                                }%`,
                            }}
                        />
                    </div>
                </div>
            )}

            {quorum.quorumType === "NONE" ? (
                <p className="text-sm text-gray-500">
                    No quorum is required for this meeting.
                </p>
            ) : quorum.quorumMet === null ? (
                <p className="text-sm text-gray-500">
                    Quorum will be calculated when
                    the meeting is scheduled.
                </p>
            ) : quorum.quorumMet ? (
                <p className="
                    text-sm font-medium text-green-600
                ">
                    Quorum achieved.
                </p>
            ) : (
                <p className="
                    text-sm font-medium text-amber-600
                ">
                    Quorum not achieved.
                    {" "}
                    {quorum.additionalMembersRequired}
                    {" "}
                    additional members required.
                </p>
            )}
        </div>
    );
}