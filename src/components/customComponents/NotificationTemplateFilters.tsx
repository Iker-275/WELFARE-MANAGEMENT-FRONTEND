import type {
    NotificationTemplateFilters as Filters,
    TemplateNotificationType,
} from "../../types/NotificationTemplateType";

import {
    MANUAL_NOTIFICATION_TYPES,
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

export default function NotificationTemplateFilters({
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
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
            <input
                aria-label="Search templates"
                className={notificationInputClass}
                placeholder="Search name or code"
                value={filters.search ?? ""}
                onChange={(event) =>
                    update({
                        search: event.target.value,
                    })
                }
            />

            <select
                aria-label="Notification type"
                className={notificationInputClass}
                value={filters.type ?? ""}
                onChange={(event) =>
                    update({
                        type:
                            (event.target.value as TemplateNotificationType) ||
                            undefined,
                    })
                }
            >
                <option value="">All types</option>

                {MANUAL_NOTIFICATION_TYPES.map((type) => (
                    <option key={type} value={type}>
                        {formatNotificationEnum(type)}
                    </option>
                ))}
            </select>

            <select
                aria-label="Template status"
                className={notificationInputClass}
                value={
                    filters.isActive === undefined
                        ? ""
                        : String(filters.isActive)
                }
                onChange={(event) =>
                    update({
                        isActive:
                            event.target.value === ""
                                ? undefined
                                : event.target.value === "true",
                    })
                }
            >
                <option value="">All statuses</option>
                <option value="true">Active</option>
                <option value="false">Inactive</option>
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