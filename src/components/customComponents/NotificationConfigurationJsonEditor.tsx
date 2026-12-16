import {
    NotificationField,
    notificationInputClass,
} from "./NotificationSharedComponents";

interface Props {
    label: string;
    value: string;
    onChange?: (value: string) => void;
    description?: string;
    disabled?: boolean;
    required?: boolean;
    rows?: number;
}

export default function NotificationConfigurationJsonEditor({
    label,
    value,
    onChange,
    description,
    disabled = false,
    required = false,
    rows = 8,
}: Props) {
    return (
        <NotificationField
            label={label}
            required={required}
        >
            <textarea
                aria-label={label}
                spellCheck={false}
                autoComplete="off"
                rows={rows}
                disabled={disabled}
                readOnly={!onChange}
                value={value}
                className={`${notificationInputClass} font-mono text-xs leading-6`}
                onChange={(event) =>
                    onChange?.(event.target.value)
                }
            />

            {description && (
                <p className="mt-2 text-xs leading-5 text-gray-500">
                    {description}
                </p>
            )}
        </NotificationField>
    );
}