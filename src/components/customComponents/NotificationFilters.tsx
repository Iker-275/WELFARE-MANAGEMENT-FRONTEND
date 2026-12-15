import type {
    NotificationFilters as Filters,
    NotificationStatus,
    NotificationType,
    NotificationPriority,
} from "../../types/NotificationType";

import {
    NOTIFICATION_STATUSES,
    NOTIFICATION_TYPES,
    NOTIFICATION_PRIORITIES,
} from "../../constants/NotificationConstants";

import {
    formatNotificationEnum,
} from "../../utils/notificationUtils";

import {
    notificationInputClass,
    notificationSecondaryButtonClass,
} from "./NotificationSharedComponents";

interface Props {
    filters: Filters;
    onChange: (filters: Filters) => void;
    onReset: () => void;
}

export default function NotificationFilters({
    filters,
    onChange,
    onReset,
}: Props) {
    function update(patch: Partial<Filters>) {
        onChange({
            ...filters,
            ...patch,
            page: 1,
        });
    }

    return (
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-5">
            <input
                aria-label="Search notifications"
                className={notificationInputClass}
                placeholder="Search title or message"
                value={filters.search ?? ""}
                maxLength={200}
                onChange={(event) =>
                    update({ search: event.target.value })
                }
            />

            <select
                aria-label="Notification status"
                className={notificationInputClass}
                value={filters.status ?? ""}
                onChange={(event) =>
                    update({
                        status:
                            (event.target.value as NotificationStatus) ||
                            undefined,
                    })
                }
            >
                <option value="">All statuses</option>

                {NOTIFICATION_STATUSES.map((status) => (
                    <option key={status} value={status}>
                        {formatNotificationEnum(status)}
                    </option>
                ))}
            </select>

            <select
                aria-label="Notification type"
                className={notificationInputClass}
                value={filters.type ?? ""}
                onChange={(event) =>
                    update({
                        type:
                            (event.target.value as NotificationType) ||
                            undefined,
                    })
                }
            >
                <option value="">All types</option>

                {NOTIFICATION_TYPES.map((type) => (
                    <option key={type} value={type}>
                        {formatNotificationEnum(type)}
                    </option>
                ))}
            </select>

            <select
                aria-label="Notification priority"
                className={notificationInputClass}
                value={filters.priority ?? ""}
                onChange={(event) =>
                    update({
                        priority:
                            (event.target.value as NotificationPriority) ||
                            undefined,
                    })
                }
            >
                <option value="">All priorities</option>

                {NOTIFICATION_PRIORITIES.map((priority) => (
                    <option key={priority} value={priority}>
                        {formatNotificationEnum(priority)}
                    </option>
                ))}
            </select>

            <button
                type="button"
                className={notificationSecondaryButtonClass}
                onClick={onReset}
            >
                Reset filters
            </button>
        </div>
    );
}