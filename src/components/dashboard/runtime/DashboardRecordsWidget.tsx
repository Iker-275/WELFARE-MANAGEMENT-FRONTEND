import type {
    DashboardProviderData,
    DashboardWidget,
} from "../../../types/DashboardRuntimeType";

import {
    formatDashboardCell,
    formatDashboardMoney,
    humanizeDashboardText,
} from "../../../utils/dashboardRuntimeUtils";

interface Props {
    widget: DashboardWidget;
    data: DashboardProviderData;
}

const DISPLAY_FIELDS = [
    "membershipNumber",
    "fullName",
    "firstName",
    "lastName",
    "displayName",
    "name",
    "title",
    "label",
    "member",
    "claimNumber",
    "claimType",
    "receiptNumber",
    "internalReference",
    "paymentReference",
    "meetingNumber",
    "electionNumber",
    "action",
    "entity",
    "category",
    "status",
    "method",
    "channel",
    "amount",
    "requestedAmount",
    "approvedAmount",
    "amountDue",
    "amountPaid",
    "outstandingAmount",
    "value",
    "currency",
    "dueAt",
    "issuedAt",
    "submittedAt",
    "assignedAt",
    "scheduledAt",
    "startsAt",
    "startAt",
    "completedAt",
    "initiatedAt",
    "createdAt",
] as const;

const MONEY_FIELDS = new Set([
    "amount",
    "requestedAmount",
    "approvedAmount",
    "amountDue",
    "amountPaid",
    "outstandingAmount",
]);

function renderCell(
    record: Record<string, unknown>,
    field: string,
): string {
    const value = record[field];

    if (
        MONEY_FIELDS.has(field) &&
        (
            typeof value === "number" ||
            typeof value === "string"
        ) &&
        typeof record.currency === "string"
    ) {
        return formatDashboardMoney(
            value,
            record.currency,
        );
    }

    return formatDashboardCell(value);
}

export default function DashboardRecordsWidget({
    widget,
    data,
}: Props) {
    const records =
        Array.isArray(data.items)
            ? data.items
            : [];

    if (!records.length) {
        return (
            <div className="
                flex min-h-28 items-center
                justify-center text-sm
                text-gray-500 dark:text-gray-400
            ">
                No records available.
            </div>
        );
    }

    const columns = DISPLAY_FIELDS.filter(
    (field) =>
        records.some(
            (record) =>
                Object.prototype.hasOwnProperty.call(
                    record,
                    field,
                ),
        ),
);

    const isList = [
        "UPCOMING_LIST",
        "ACTION_LIST",
        "ACTIVITY_FEED",
        "QUICK_ACTIONS",
    ].includes(widget.type);

    if (!columns.length) {
        return (
            <p className="
                py-4 text-sm text-gray-500
                dark:text-gray-400
            ">
                No supported display fields are available.
            </p>
        );
    }

    return (
        <div>
            {isList ? (
                <div className="
                    divide-y divide-gray-100
                    dark:divide-gray-800
                ">
                    {records.map((record, index) => {
                        const primary =
                            record.title ??
                            record.name ??
                            record.label ??
                            record.claimNumber ??
                            record.meetingNumber ??
                            record.electionNumber ??
                            record.action ??
                            record.membershipNumber ??
                            `Record ${index + 1}`;

                        return (
                            <div
                                key={String(
                                    record.id ?? index,
                                )}
                                className="py-3"
                            >
                                <div className="
                                    flex items-start
                                    justify-between gap-3
                                ">
                                    <span className="
                                        text-sm font-medium
                                        text-gray-800
                                        dark:text-gray-200
                                    ">
                                        {formatDashboardCell(primary)}
                                    </span>

                                    {Boolean(record.status)  && (
                                        <span className="
                                            rounded-full
                                            bg-gray-100 px-2 py-1
                                            text-xs text-gray-600
                                            dark:bg-gray-800
                                            dark:text-gray-300
                                        ">
                                            {formatDashboardCell(
                                                record.status,
                                            )}
                                        </span>
                                    )}
                                </div>

                                <div className="
                                    mt-2 flex flex-wrap
                                    gap-x-4 gap-y-1
                                ">
                                    {columns
                                        .filter(
                                            (field) =>
                                                ![
                                                    "title",
                                                    "name",
                                                    "label",
                                                    "status",
                                                ].includes(field),
                                        )
                                        .slice(0, 5)
                                        .map((field) => (
                                            <span
                                                key={field}
                                                className="
                                                    text-xs
                                                    text-gray-500
                                                    dark:text-gray-400
                                                "
                                            >
                                                {humanizeDashboardText(field)}
                                                {": "}
                                                {renderCell(record, field)}
                                            </span>
                                        ))}
                                </div>
                            </div>
                        );
                    })}
                </div>
            ) : (
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="
                            border-b border-gray-100
                            dark:border-gray-800
                        ">
                            <tr>
                                {columns.map((field) => (
                                    <th
                                        key={field}
                                        className="
                                            whitespace-nowrap
                                            px-3 py-3 text-xs
                                            font-medium
                                            text-gray-500
                                            dark:text-gray-400
                                        "
                                    >
                                        {humanizeDashboardText(field)}
                                    </th>
                                ))}
                            </tr>
                        </thead>

                        <tbody className="
                            divide-y divide-gray-100
                            dark:divide-gray-800
                        ">
                            {records.map((record, index) => (
                                <tr key={String(
                                    record.id ?? index,
                                )}>
                                    {columns.map((field) => (
                                        <td
                                            key={field}
                                            className="
                                                whitespace-nowrap
                                                px-3 py-3 text-sm
                                                text-gray-700
                                                dark:text-gray-300
                                            "
                                        >
                                            {renderCell(record, field)}
                                        </td>
                                    ))}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            <div className="
                mt-3 text-xs text-gray-500
                dark:text-gray-400
            ">
                Showing {records.length} records
                {data.hasMore
                    ? " · More records available"
                    : ""}
            </div>
        </div>
    );
}