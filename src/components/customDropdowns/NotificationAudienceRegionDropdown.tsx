import { useEffect } from "react";

import { useRegion } from "../../hooks/useRegion";

import NotificationAudienceMultiSelect from
    "./NotificationAudienceMultiSelect";

interface Props {
    values: string[];
    onChange: (values: string[]) => void;
    disabled?: boolean;
}

export default function NotificationAudienceRegionDropdown({
    values,
    onChange,
    disabled = false,
}: Props) {
    const {
        regions,
        loading,
        ensureRegionsLoaded,
    } = useRegion();

    useEffect(() => {
        void ensureRegionsLoaded();
    }, [ensureRegionsLoaded]);

    const options = regions.map((region) => ({
        value: region.id,
        label: region.name,
        description: region.code ?? undefined,
    }));

    return (
        <NotificationAudienceMultiSelect
            label="Regions"
            placeholder="Select recipient regions"
            options={options}
            values={values}
            onChange={onChange}
            disabled={disabled}
            loading={loading}
            emptyMessage="No regions available."
        />
    );
}