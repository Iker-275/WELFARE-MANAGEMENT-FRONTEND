import {
    NotificationField,
    notificationInputClass,
} from "../customComponents/NotificationSharedComponents";

export interface NotificationScheduleIdentity {
    name: string;
    code: string;
    description: string;
}

interface Props {
    value: NotificationScheduleIdentity;

    onChange: (
        value: NotificationScheduleIdentity,
    ) => void;

    editing?: boolean;

    disabled?: boolean;
}

export default function NotificationScheduleForm({
    value,
    onChange,
    editing = false,
    disabled = false,
}: Props) {
    return (
        <fieldset
            disabled={disabled}
            className="space-y-4"
        >
            <NotificationField label="Schedule name" required>
                <input
                    required
                    maxLength={255}
                    className={notificationInputClass}
                    value={value.name}
                    onChange={(event) =>
                        onChange({
                            ...value,
                            name: event.target.value,
                        })
                    }
                    placeholder="Monthly contribution reminder"
                />
            </NotificationField>

            <NotificationField label="Schedule code" required>
                <input
                    required
                    disabled={disabled || editing}
                    maxLength={100}
                    className={notificationInputClass}
                    value={value.code}
                    onChange={(event) =>
                        onChange({
                            ...value,
                            code: event.target.value,
                        })
                    }
                    placeholder="MONTHLY_CONTRIBUTION_REMINDER"
                />

                {editing && (
                    <p className="mt-1 text-xs text-gray-500">
                        The schedule code cannot be changed.
                    </p>
                )}
            </NotificationField>

            <NotificationField label="Description">
                <textarea
                    rows={4}
                    maxLength={2000}
                    className={notificationInputClass}
                    value={value.description}
                    onChange={(event) =>
                        onChange({
                            ...value,
                            description: event.target.value,
                        })
                    }
                    placeholder="Describe the purpose of this schedule"
                />
            </NotificationField>
        </fieldset>
    );
}