import type {
    NotificationEventFilters as Filters,
} from "../../types/NotificationMonitoringType";

import {
    NotificationField,
    notificationInputClass,
    notificationSecondaryButtonClass,
} from "./NotificationSharedComponents";

import {
    formatNotificationEnum,
} from "../../utils/notificationUtils";

interface Props {
    filters: Filters;
    statuses: string[];
    loading?: boolean;
    onChange: (filters: Filters) => void;
}

export default function NotificationEventFilters({
    filters,
    statuses,
    loading = false,
    onChange,
}: Props) {
    function update<K extends keyof Filters>(
        key: K,
        value: Filters[K],
    ) {
        onChange({
            ...filters,
            [key]: value,
            page: 1,
        });
    }

    return (
        <div className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                <NotificationField label="Event code">
                    <input
                        className={notificationInputClass}
                        value={filters.eventCode ?? ""}
                        placeholder="PAYMENT_COMPLETED"
                        onChange={(event) =>
                            update(
                                "eventCode",
                                event.target.value || undefined,
                            )
                        }
                    />
                </NotificationField>

                <NotificationField label="Event status">
                    <select
                        className={notificationInputClass}
                        value={filters.status ?? ""}
                        onChange={(event) =>
                            update(
                                "status",
                                event.target.value || undefined,
                            )
                        }
                    >
                        <option value="">
                            All statuses
                        </option>

                        {statuses.map((status) => (
                            <option
                                key={status}
                                value={status}
                            >
                                {formatNotificationEnum(status)}
                            </option>
                        ))}
                    </select>
                </NotificationField>

                <NotificationField label="Event definition ID">
                    <input
                        className={notificationInputClass}
                        value={filters.eventDefinitionId ?? ""}
                        placeholder="Event definition UUID"
                        onChange={(event) =>
                            update(
                                "eventDefinitionId",
                                event.target.value || undefined,
                            )
                        }
                    />
                </NotificationField>

                <NotificationField label="Source entity type">
                    <input
                        className={notificationInputClass}
                        value={filters.sourceEntityType ?? ""}
                        placeholder="Source entity type"
                        onChange={(event) =>
                            update(
                                "sourceEntityType",
                                event.target.value || undefined,
                            )
                        }
                    />
                </NotificationField>

                <NotificationField label="Source entity ID">
                    <input
                        className={notificationInputClass}
                        value={filters.sourceEntityId ?? ""}
                        placeholder="Source entity identifier"
                        onChange={(event) =>
                            update(
                                "sourceEntityId",
                                event.target.value || undefined,
                            )
                        }
                    />
                </NotificationField>

                <NotificationField label="Occurred from">
                    <input
                        type="datetime-local"
                        className={notificationInputClass}
                        value={filters.occurredFrom ?? ""}
                        onChange={(event) =>
                            update(
                                "occurredFrom",
                                event.target.value || undefined,
                            )
                        }
                    />
                </NotificationField>

                <NotificationField label="Occurred to">
                    <input
                        type="datetime-local"
                        className={notificationInputClass}
                        value={filters.occurredTo ?? ""}
                        onChange={(event) =>
                            update(
                                "occurredTo",
                                event.target.value || undefined,
                            )
                        }
                    />
                </NotificationField>
            </div>

            <div className="flex justify-between gap-3">
                <p className="text-xs text-gray-500">
                    Date filters use your browser's local timezone.
                    Event codes and entity identifiers use exact matching.
                </p>

                <button
                    type="button"
                    disabled={loading}
                    className={notificationSecondaryButtonClass}
                    onClick={() =>
                        onChange({
                            page: 1,
                            limit: filters.limit ?? 20,
                        })
                    }
                >
                    Reset filters
                </button>
            </div>
        </div>
    );
}