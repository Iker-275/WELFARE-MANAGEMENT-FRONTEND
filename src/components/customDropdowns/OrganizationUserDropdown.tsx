import { useEffect, useState } from "react";

import { userService } from "../../api/UserApi";

import type { User } from "../../types/UserType";

import {
    OrganizationField,
    organizationInputClass,
} from "../customComponents/OrganizationSharedComponents";

import { getApiError } from "../../utils/apiError";

interface Props {
    value: string;
    onChange: (id: string) => void;

    label?: string;
    required?: boolean;
    disabled?: boolean;
    activeOnly?: boolean;
}

export default function OrganizationUserDropdown({
    value,
    onChange,
    label = "User",
    required = false,
    disabled = false,
    activeOnly = true,
}: Props) {
    const [search, setSearch] = useState("");

    const [users, setUsers] = useState<User[]>([]);

    const [selectedUser, setSelectedUser] =
        useState<User | null>(null);

    const [loading, setLoading] = useState(false);

    const [error, setError] = useState("");

    useEffect(() => {
        let cancelled = false;

        const timer = setTimeout(async () => {
            try {
                setLoading(true);
                setError("");

                const response = await userService.getAll({
                    page: 1,
                    limit: 50,
                    search: search.trim() || undefined,
                    accountStatus: activeOnly
                        ? "ACTIVE"
                        : undefined,
                });

                if (cancelled) return;

                if (!response.success) {
                    setError(response.message);
                    return;
                }

                setUsers(response.data.users);
            } catch (error) {
                if (!cancelled) {
                    setError(getApiError(error).message);
                }
            } finally {
                if (!cancelled) setLoading(false);
            }
        }, 400);

        return () => {
            cancelled = true;
            clearTimeout(timer);
        };
    }, [search, activeOnly]);

    useEffect(() => {
        if (!value) return;

        let cancelled = false;

        userService.getById(value)
            .then((response) => {
                if (!cancelled && response.success) {
                    setSelectedUser(response.data);
                }
            })
            .catch((error) => {
                if (!cancelled) {
                    setError(getApiError(error).message);
                }
            });

        return () => {
            cancelled = true;
        };
    }, [value]);

    const options =
        selectedUser &&
        selectedUser.id === value &&
        !users.some((user) => user.id === selectedUser.id)
            ? [selectedUser, ...users]
            : users;

    return (
        <div className="space-y-2">
            <OrganizationField label={label} required={required}>
                <input
                    type="search"
                    placeholder="Search name or email..."
                    value={search}
                    disabled={disabled}
                    onChange={(event) =>
                        setSearch(event.target.value)
                    }
                    className={organizationInputClass}
                />

                <select
                    value={value}
                    required={required}
                    disabled={disabled || loading}
                    onChange={(event) => {
                        const id = event.target.value;

                        setSelectedUser(
                            users.find((user) => user.id === id)
                            ?? null
                        );

                        onChange(id);
                    }}
                    className={organizationInputClass}
                >
                    <option value="">
                        {loading
                            ? "Searching users..."
                            : "Select user"}
                    </option>

                    {options.map((user) => (
                        <option key={user.id} value={user.id}>
                            {[
                                user.firstName,
                                user.lastName,
                            ].filter(Boolean).join(" ") || user.email}
                            {" — "}
                            {user.email}
                        </option>
                    ))}
                </select>
            </OrganizationField>

            {error && (
                <p className="text-sm text-red-500">
                    {error}
                </p>
            )}
        </div>
    );
}