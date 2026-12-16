import { useEffect, useState } from "react";

import { useRoles } from "../../hooks/useRoles";

import NotificationAudienceMultiSelect from
    "./NotificationAudienceMultiSelect";

interface Props {
    values: string[];
    onChange: (values: string[]) => void;
    disabled?: boolean;
}

export default function NotificationAudienceRoleDropdown({
    values,
    onChange,
    disabled = false,
}: Props) {
    const {
        roles,
        loading,
        fetchRoles,
    } = useRoles();

    const [loadError, setLoadError] = useState("");

    useEffect(() => {
        let mounted = true;

        async function loadRoles() {
            const success = await fetchRoles();

            if (mounted) {
                setLoadError(
                    success ? "" : "Unable to load roles.",
                );
            }
        }

        void loadRoles();

        return () => {
            mounted = false;
        };
    }, [fetchRoles]);

    const options = roles.map((role) => ({
        value: role.id,
        label: role.name,
        description: role.slug,
    }));

    return (
        <NotificationAudienceMultiSelect
            label="Roles"
            placeholder="Select recipient roles"
            options={options}
            values={values}
            onChange={onChange}
            disabled={disabled}
            loading={loading}
            error={loadError}
            emptyMessage="No roles available."
        />
    );
}