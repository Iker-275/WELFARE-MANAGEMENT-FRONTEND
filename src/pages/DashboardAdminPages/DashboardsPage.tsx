import {
    useEffect,
    useState,
} from "react";

import {
    Link,
} from "react-router-dom";

import PageMeta
    from "../../components/common/PageMeta";

import dashboardAdminService
    from "../../api/DashboardAdminApi";

import type {
    AdminDashboard,
    DashboardPage,
    DashboardStatus,
} from "../../types/DashboardAdminType";

import {
    DASHBOARD_INPUT_CLASS as inputClass,
    DASHBOARD_BUTTON_CLASS as buttonClass,
    DASHBOARD_PRIMARY_CLASS as primaryClass,
    DASHBOARD_PANEL_CLASS as panelClass,
    normalizeDashboardCode,
} from "../../utils/dashboardAdminUtils";

import {
    getDashboardError,
} from "../../utils/dashboardRuntimeUtils";
import useDashboardPermissions
    from "../../hooks/useDashboardPermissions";


export default function DashboardsPage() {
    const {
        canCreate,
        canDuplicate,
    } = useDashboardPermissions();
    const [result, setResult] =
        useState<DashboardPage<AdminDashboard> | null>(null);

    const [search, setSearch] = useState("");
    const [appliedSearch, setAppliedSearch] = useState("");

    const [status, setStatus] =
        useState<DashboardStatus | "">("");

    const [page, setPage] = useState(1);
    const [revision, setRevision] = useState(0);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [error, setError] =
        useState<string | null>(null);

    const [showForm, setShowForm] = useState(false);

    const [duplicateSource, setDuplicateSource] =
        useState<AdminDashboard | null>(null);

    const [code, setCode] = useState("");
    const [name, setName] = useState("");
    const [description, setDescription] = useState("");

    useEffect(() => {
        const controller = new AbortController();

        setLoading(true);
        setError(null);

        dashboardAdminService
            .list(
                {
                    page,
                    limit: 20,

                    ...(appliedSearch
                        ? { search: appliedSearch }
                        : {}),

                    ...(status ? { status } : {}),
                },
                controller.signal,
            )
            .then((data) => {
                if (!controller.signal.aborted) {
                    setResult(data);
                }
            })
            .catch((error) => {
                if (!controller.signal.aborted) {
                    setError(getDashboardError(error));
                }
            })
            .finally(() => {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            });

        return () => controller.abort();

    }, [page, status, appliedSearch, revision]);

    function openForm(source?: AdminDashboard) {
        setDuplicateSource(source ?? null);

        setCode(source ? `${source.code}_COPY` : "");
        setName(source ? `${source.name} Copy` : "");

        setDescription(source?.description ?? "");

        setShowForm(true);
        setError(null);
    }

    async function submit() {
        if (saving) {
            return;
        }

        setSaving(true);
        setError(null);

        try {
            const payload = {
                code: normalizeDashboardCode(code),
                name: name.trim(),
                description: description.trim(),
            };

            if (duplicateSource) {
                await dashboardAdminService.duplicate(
                    duplicateSource.id,
                    payload,
                );
            } else {
                await dashboardAdminService.create({
                    ...payload,

                    version: {
                        layoutConfig: {
                            columns: 12,
                        },

                        filterConfig: {
                            enabledFilters: [],
                            defaults: {},
                            datePreset: "ALL_TIME",
                        },
                    },
                });
            }

            setShowForm(false);
            setPage(1);
            setRevision((value) => value + 1);

        } catch (error) {
            setError(getDashboardError(error));

        } finally {
            setSaving(false);
        }
    }

    return (
        <>
            <PageMeta
                title="Dashboard Management"
                description="Configure association dashboards"
            />

            <div className="space-y-5">
                <div className="
                    flex flex-wrap items-center
                    justify-between gap-3
                ">
                    <div>
                        <h1 className="
                            text-2xl font-semibold
                            text-gray-900 dark:text-white
                        ">
                            Dashboard management
                        </h1>

                        <p className="
                            mt-1 text-sm text-gray-500
                        ">
                            Configure dashboards, widgets and audiences.
                        </p>
                    </div>

                    {/* <button
                        className={primaryClass}
                        onClick={() => openForm()}
                    >
                        Create dashboard
                    </button> */}
                    {canCreate && (
                        <button
                            type="button"
                            className={primaryClass}
                            onClick={() => openForm()}
                        >
                            Create dashboard
                        </button>
                    )}
                </div>

                {error && (
                    <p
                        role="alert"
                        className="
                            rounded-lg bg-red-50 p-3
                            text-sm text-red-600
                            dark:bg-red-500/10
                        "
                    >
                        {error}
                    </p>
                )}

                {showForm && (
                    <form
                        className={`${panelClass} space-y-4`}
                        onSubmit={(event) => {
                            event.preventDefault();
                            void submit();
                        }}
                    >
                        <h2 className="font-semibold">
                            {duplicateSource
                                ? "Duplicate dashboard"
                                : "Create dashboard"}
                        </h2>

                        <div className="grid gap-4 md:grid-cols-2">
                            <label className="block text-sm">
                                Dashboard code

                                <input
                                    className={`${inputClass} mt-1`}
                                    required
                                    maxLength={100}
                                    value={code}
                                    onChange={(event) =>
                                        setCode(
                                            normalizeDashboardCode(
                                                event.target.value,
                                            ),
                                        )
                                    }
                                />
                            </label>

                            <label className="block text-sm">
                                Dashboard name

                                <input
                                    className={`${inputClass} mt-1`}
                                    required
                                    maxLength={255}
                                    value={name}
                                    onChange={(event) =>
                                        setName(event.target.value)
                                    }
                                />
                            </label>
                        </div>

                        <label className="block text-sm">
                            Description

                            <textarea
                                rows={3}
                                maxLength={5000}
                                className="
                                    mt-1 w-full rounded-lg border
                                    border-gray-300 bg-transparent p-3
                                    dark:border-gray-700
                                "
                                value={description}
                                onChange={(event) =>
                                    setDescription(event.target.value)
                                }
                            />
                        </label>

                        <div className="flex justify-end gap-2">
                            <button
                                type="button"
                                className={buttonClass}
                                disabled={saving}
                                onClick={() => setShowForm(false)}
                            >
                                Cancel
                            </button>

                            <button
                                type="submit"
                                className={primaryClass}
                                disabled={saving}
                            >
                                {saving ? "Saving..." : "Save dashboard"}
                            </button>
                        </div>
                    </form>
                )}

                <section className={panelClass}>
                    <form
                        className="
                            mb-5 flex flex-wrap
                            items-center gap-3
                        "
                        onSubmit={(event) => {
                            event.preventDefault();
                            setPage(1);
                            setAppliedSearch(search.trim());
                        }}
                    >
                        <div className="min-w-48 flex-1">
                            <input
                                className={inputClass}
                                placeholder="Search dashboards..."
                                value={search}
                                onChange={(event) =>
                                    setSearch(event.target.value)
                                }
                            />
                        </div>

                        <div className="w-44">
                            <select
                                className={inputClass}
                                value={status}
                                onChange={(event) => {
                                    setStatus(
                                        event.target.value as
                                        DashboardStatus | "",
                                    );

                                    setPage(1);
                                }}
                            >
                                <option value="">All statuses</option>
                                <option value="ACTIVE">Active</option>
                                <option value="INACTIVE">Inactive</option>
                                <option value="ARCHIVED">Archived</option>
                            </select>
                        </div>

                        <button className={buttonClass}>
                            Search
                        </button>

                        <button
                            type="button"
                            className={buttonClass}
                            onClick={() => {
                                setSearch("");
                                setAppliedSearch("");
                                setStatus("");
                                setPage(1);
                            }}
                        >
                            Reset
                        </button>
                    </form>

                    {loading ? (
                        <p className="py-10 text-center text-gray-500">
                            Loading dashboards...
                        </p>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead className="
                                    border-b border-gray-200
                                    text-gray-500
                                    dark:border-gray-700
                                ">
                                    <tr>
                                        {[
                                            "Dashboard",
                                            "Code",
                                            "Status",
                                            "Type",
                                            "Updated",
                                            "Actions",
                                        ].map((title) => (
                                            <th
                                                key={title}
                                                className="px-3 py-3"
                                            >
                                                {title}
                                            </th>
                                        ))}
                                    </tr>
                                </thead>

                                <tbody className="
                                    divide-y divide-gray-100
                                    dark:divide-gray-800
                                ">
                                    {result?.items.map((item) => (
                                        <tr key={item.id}>
                                            <td className="px-3 py-4">
                                                <Link
                                                    to={`/admin/dashboards/${item.id}`}
                                                    className="
                                                        font-medium
                                                        text-brand-500
                                                    "
                                                >
                                                    {item.name}
                                                </Link>

                                                {item.description && (
                                                    <p className="
                                                        mt-1 max-w-xs
                                                        truncate text-xs
                                                        text-gray-500
                                                    ">
                                                        {item.description}
                                                    </p>
                                                )}
                                            </td>

                                            <td className="
                                                whitespace-nowrap px-3 py-4
                                            ">
                                                {item.code}
                                            </td>

                                            <td className="px-3 py-4">
                                                <span className={[
                                                    "rounded-full px-2 py-1 text-xs",
                                                    item.status === "ACTIVE"
                                                        ? "bg-green-50 text-green-600"
                                                        : "bg-gray-100 text-gray-600",
                                                ].join(" ")}>
                                                    {item.status}
                                                </span>
                                            </td>

                                            <td className="px-3 py-4">
                                                {item.isSystem
                                                    ? "System"
                                                    : "Custom"}
                                            </td>

                                            <td className="px-3 py-4">
                                                {new Date(
                                                    item.updatedAt,
                                                ).toLocaleDateString("en-KE")}
                                            </td>

                                            <td className="px-3 py-4">
                                                <div className="flex gap-3">
                                                    <Link
                                                        className="text-brand-500"
                                                        to={`/admin/dashboards/${item.id}`}
                                                    >
                                                        Manage
                                                    </Link>

                                                    {/* <button
                                                        className="text-gray-500"
                                                        onClick={() =>
                                                            openForm(item)
                                                        }
                                                    >
                                                        Duplicate
                                                    </button> */}

                                                    {canDuplicate && (
                                                        <button
                                                            type="button"
                                                            className="text-gray-500"
                                                            onClick={() => openForm(item)}
                                                        >
                                                            Duplicate
                                                        </button>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    ))}

                                    {!result?.items.length && (
                                        <tr>
                                            <td
                                                colSpan={6}
                                                className="
                                                    py-10 text-center
                                                    text-gray-500
                                                "
                                            >
                                                No dashboards found.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    )}

                    <div className="
                        mt-5 flex flex-wrap
                        items-center justify-between gap-3
                    ">
                        <p className="text-sm text-gray-500">
                            {result?.total ?? 0} dashboards
                            {" · "}
                            Page {result?.page ?? page}
                        </p>

                        <div className="flex gap-2">
                            <button
                                className={buttonClass}
                                disabled={
                                    loading || !result?.hasPrevious
                                }
                                onClick={() =>
                                    setPage((value) => value - 1)
                                }
                            >
                                Previous
                            </button>

                            <button
                                className={buttonClass}
                                disabled={
                                    loading || !result?.hasNext
                                }
                                onClick={() =>
                                    setPage((value) => value + 1)
                                }
                            >
                                Next
                            </button>
                        </div>
                    </div>
                </section>
            </div>
        </>
    );
}