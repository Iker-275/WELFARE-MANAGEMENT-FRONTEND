import NotificationAudienceMultiSelect from
    "./NotificationAudienceMultiSelect";

interface Props {
    label: string;
    values: string[];
    onChange: (values: string[]) => void;
    disabled?: boolean;
}

export default function NotificationAudienceUnavailableDropdown({
    label,
    values,
    onChange,
    disabled = false,
}: Props) {
    return (
        <div className="space-y-2">
            <NotificationAudienceMultiSelect
                label={label}
                placeholder={`${label} lookup unavailable`}
                options={[]}
                values={values}
                onChange={onChange}
                disabled={disabled}
                emptyMessage={`No ${label.toLowerCase()} lookup service is currently available.`}
            />

            <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-700 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-400">
                {label} targeting will become available once
                its organizational lookup service is implemented.
                Select another condition to continue.
            </div>
        </div>
    );
}