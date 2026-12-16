import { useEffect, useState } from "react";

import notificationTemplateService from
    "../../api/NotificationTemplateApi";

import type {
    NotificationTemplate,
} from "../../types/NotificationTemplateType";

import {
    getApiError,
} from "../../utils/apiError";

import {
    notificationInputClass,
} from "../customComponents/NotificationSharedComponents";

interface Props {
    value: string;
    onChange: (value: string) => void;
    disabled?: boolean;
    required?: boolean;
}

export default function NotificationTemplateDropdown({
    value,
    onChange,
    disabled = false,
    required = false,
}: Props) {
    const [templates, setTemplates] =
        useState<NotificationTemplate[]>([]);

    const [loading, setLoading] =
        useState(true);

    const [error, setError] =
        useState<string | null>(null);

    const [reload, setReload] =
        useState(0);

    useEffect(() => {
        let cancelled = false;

        async function load() {
            setLoading(true);
            setError(null);

            try {
                const records: NotificationTemplate[] = [];

                let page = 1;

                while (!cancelled) {
                    const response =
                        await notificationTemplateService.getTemplates({
                            page,
                            limit: 100,
                            isActive: true,
                        });

                    if (!response.success) {
                        throw new Error(response.message);
                    }

                    records.push(...response.data.data);

                    if (page >= response.data.totalPages) {
                        break;
                    }

                    page++;
                }

                if (!cancelled) {
                    const unique = Array.from(
                        new Map(
                            records
                                .filter((item) => item.isActive)
                                .map((item) => [
                                    item.id,
                                    item,
                                ]),
                        ).values(),
                    );

                    setTemplates(
                        unique.sort((first, second) =>
                            first.name.localeCompare(second.name),
                        ),
                    );
                }
            } catch (exception) {
                if (!cancelled) {
                    setTemplates([]);
                    setError(
                        getApiError(exception).message,
                    );
                }
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        }

        void load();

        return () => {
            cancelled = true;
        };
    }, [reload]);

    return (
        <div className="space-y-2">
            <select
                aria-label="Notification template"
                required={required}
                disabled={disabled || loading}
                className={notificationInputClass}
                value={value}
                onChange={(event) =>
                    onChange(event.target.value)
                }
            >
                <option value="">
                    {loading
                        ? "Loading templates..."
                        : "Select notification template"}
                </option>

                {templates.map((template) => (
                    <option
                        key={template.id}
                        value={template.id}
                    >
                        {template.name} ({template.code})
                    </option>
                ))}
            </select>

            {error && (
                <div className="flex items-center gap-3">
                    <p className="text-xs text-red-500">
                        {error}
                    </p>

                    <button
                        type="button"
                        disabled={disabled || loading}
                        className="text-xs font-medium text-brand-500"
                        onClick={() =>
                            setReload((previous) => previous + 1)
                        }
                    >
                        Retry
                    </button>
                </div>
            )}

            {!loading && !error && !templates.length && (
                <p className="text-xs text-gray-500">
                    No active notification templates are available.
                </p>
            )}
        </div>
    );
}