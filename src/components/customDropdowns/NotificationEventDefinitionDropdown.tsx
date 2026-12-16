import { useEffect, useState } from "react";

import notificationEventDefinitionService from
    "../../api/NotificationEventDefinitionApi";

import type {
    NotificationEventDefinition,
} from "../../types/NotificationTriggerType";

import {
    unwrapConfiguration,
} from "../../utils/notificationTriggerUtils";

import { getApiError } from "../../utils/apiError";

import {
    notificationInputClass,
    NotificationFeedback,
} from "../customComponents/NotificationSharedComponents";

interface Props {
    value: string;
    onChange: (value: string) => void;
    disabled?: boolean;
    required?: boolean;
    activeOnly?: boolean;
    includeAllOption?: boolean;
}

export default function NotificationEventDefinitionDropdown({
    value,
    onChange,
    disabled = false,
    required = false,
    activeOnly = true,
    includeAllOption = false,
}: Props) {
    const [definitions, setDefinitions] =
        useState<NotificationEventDefinition[]>([]);

    const [loading, setLoading] =
        useState(true);

    const [error, setError] =
        useState<string | null>(null);

    useEffect(() => {
        let cancelled = false;

        async function load() {
            setLoading(true);
            setError(null);

            try {
                const records: NotificationEventDefinition[] = [];

                let page = 1;

                while (!cancelled) {
                    const result =
                        unwrapConfiguration(
                            await notificationEventDefinitionService.getAll({
                                page,
                                limit: 100,

                                ...(activeOnly
                                    ? { isActive: true }
                                    : {}),
                            }),
                        );

                    records.push(...result.items);

                    if (
                        page >= result.pagination.totalPages
                    ) {
                        break;
                    }

                    page++;
                }

                if (!cancelled) {
                    setDefinitions(
                        Array.from(
                            new Map(
                                records.map((item) => [
                                    item.id,
                                    item,
                                ]),
                            ).values(),
                        ).sort((a, b) =>
                            a.name.localeCompare(b.name),
                        ),
                    );
                }
            } catch (exception) {
                if (!cancelled) {
                    setDefinitions([]);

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
    }, [activeOnly]);

    return (
        <div className="space-y-2">
            <select
                aria-label="Event definition"
                value={value}
                required={required}
                disabled={disabled || loading}
                className={notificationInputClass}
                onChange={(event) =>
                    onChange(event.target.value)
                }
            >
                <option value="">
                    {loading
                        ? "Loading events..."
                        : includeAllOption
                            ? "All event definitions"
                            : "Select event definition"}
                </option>

                {definitions.map((definition) => (
                    <option
                        key={definition.id}
                        value={definition.id}
                    >
                        {definition.name} ({definition.code})
                    </option>
                ))}
            </select>

            <NotificationFeedback error={error} />
        </div>
    );
}