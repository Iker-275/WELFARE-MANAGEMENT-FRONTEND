import {
    useEffect,
    useState,
} from "react";

import {
    Link,
} from "react-router-dom";

import PageMeta
    from "../../components/common/PageMeta";

import PageBreadcrumb
    from "../../components/common/PageBreadCrumb";

import ComponentCard
    from "../../components/common/ComponentCard";

import PermissionGuard
    from "../../components/auth/PermissionGuard";

import OrganizationUnitForm
    from "../../components/customforms/OrganizationUnitForm";

import OrganizationUnitDropdown
    from "../../components/customDropdowns/OrganizationUnitDropdown";

import OrganizationUnitsTable from "../../components/tables/BasicTables/OrganizationUnitsTable";
    
import organizationUnitService
    from "../../api/OrganizationUnitApi";

import {
    useAuthorization,
} from "../../hooks/useAuthorization";

import {
    useOrganizationUnits,
} from "../../hooks/useOrganizationUnits";

import {
    ORGANIZATION_UNIT_CONFIG,
    ORGANIZATION_UNIT_ORDER,
    ORGANIZATION_UNIT_PERMISSIONS,
} from "../../config/organizationUnitConfig";

import {
    getOrganizationError,
    getOrganizationHierarchy,
    getOrganizationParentName,
    formatOrganizationDate,
} from "../../utils/organizationUnitUtils";

import type {
    OrganizationUnit,
    OrganizationUnitType,
    OrganizationUnitFilters,
    OrganizationUnitPayload,
} from "../../types/OrganizationUnitType";

interface Props {
    type: OrganizationUnitType;
}

type EditorState =
    | { mode: "CREATE" }
    | {
        mode: "EDIT";
        unit: OrganizationUnit;
    }
    | null;

const inputClass = `
    h-11 w-full rounded-lg
    border border-gray-300
    bg-white px-3 text-sm
    text-gray-800 outline-none
    focus:border-brand-500
    dark:border-gray-700
    dark:bg-gray-900
    dark:text-gray-200
`;

export default function OrganizationUnitsPage({
    type,
}: Props) {
    return (
        <PermissionGuard
            allOf={[
                ORGANIZATION_UNIT_PERMISSIONS.MODULE,
            ]}
            anyOf={[
                ORGANIZATION_UNIT_PERMISSIONS.VIEW,
                ORGANIZATION_UNIT_PERMISSIONS.MANAGE,
            ]}
        >
            <OrganizationUnitsWorkspace
                key={type}
                type={type}
            />
        </PermissionGuard>
    );
}

function OrganizationUnitsWorkspace({
    type,
}: Props) {
    const config =
        ORGANIZATION_UNIT_CONFIG[type];

    const {
        hasAnyPermission,
    } = useAuthorization();

    const canManage =
        hasAnyPermission([
            ORGANIZATION_UNIT_PERMISSIONS.MANAGE,
        ]);

    const [search, setSearch] =
        useState("");

    const [debouncedSearch, setDebouncedSearch] =
        useState("");

    const [status, setStatus] =
        useState("");

    const [parentId, setParentId] =
        useState("");

    const [page, setPage] =
        useState(1);

    const [limit, setLimit] =
        useState(25);

    const [editor, setEditor] =
        useState<EditorState>(null);

    const [viewing, setViewing] =
        useState<OrganizationUnit | null>(
            null,
        );

    const [statusTarget, setStatusTarget] =
        useState<OrganizationUnit | null>(
            null,
        );

    const [statusSaving, setStatusSaving] =
        useState(false);

    const [message, setMessage] =
        useState<string | null>(null);

    const [actionError, setActionError] =
        useState<string | null>(null);

    useEffect(() => {
        const timer = window.setTimeout(
            () => {
                setDebouncedSearch(
                    search.trim(),
                );

                setPage(1);
            },
            350,
        );

        return () => {
            window.clearTimeout(timer);
        };
    }, [search]);

    const filters:
        OrganizationUnitFilters = {
            page,
            limit,

            search:
                debouncedSearch ||
                undefined,

            isActive:
                status === ""
                    ? undefined
                    : status === "ACTIVE",
        };

    if (
        config.parentField &&
        parentId
    ) {
        filters[config.parentField] =
            parentId;
    }

    const {
        items,
        pagination,
        loading,
        error,
        refresh,
    } = useOrganizationUnits(
        type,
        filters,
    );

    function resetFilters() {
        setSearch("");
        setDebouncedSearch("");
        setStatus("");
        setParentId("");
        setPage(1);
    }

    function openCreate() {
        if (!canManage) {
            return;
        }

        setMessage(null);
        setActionError(null);
        setViewing(null);
        setStatusTarget(null);

        setEditor({
            mode: "CREATE",
        });
    }

    function openEdit(
        unit: OrganizationUnit,
    ) {
        if (!canManage) {
            return;
        }

        setMessage(null);
        setActionError(null);
        setViewing(null);
        setStatusTarget(null);

        setEditor({
            mode: "EDIT",
            unit,
        });
    }

    async function save(
        payload: OrganizationUnitPayload,
    ) {
        if (
            !canManage ||
            !editor
        ) {
            return;
        }

        const response =
            editor.mode === "CREATE"
                ? await organizationUnitService.create(
                    type,
                    payload,
                )
                : await organizationUnitService.update(
                    type,
                    editor.unit.id,
                    payload,
                );

        setMessage(
            response.message,
        );

        setEditor(null);

        if (editor.mode === "CREATE") {
            setPage(1);
        }

        refresh();
    }

    async function changeStatus() {
        if (
            !canManage ||
            !statusTarget ||
            statusSaving
        ) {
            return;
        }

        setStatusSaving(true);
        setActionError(null);

        try {
            const response =
                await organizationUnitService.setStatus(
                    type,
                    statusTarget.id,
                    !statusTarget.isActive,
                );

            setMessage(
                response.message,
            );

            setStatusTarget(null);

            refresh();
        } catch (error) {
            setActionError(
                getOrganizationError(error),
            );
        } finally {
            setStatusSaving(false);
        }
    }

    return (
        <>
            <PageMeta
                title={config.pluralLabel}
                description={`Manage ${config.pluralLabel.toLowerCase()}`}
            />

            <PageBreadcrumb
                pageTitle={config.pluralLabel}
            />

            <div className="space-y-6">
                {/* ORGANIZATION NAVIGATION */}

                <div className="
                    flex flex-wrap gap-2
                    rounded-xl border
                    border-gray-200 bg-white
                    p-3 dark:border-gray-800
                    dark:bg-gray-900
                ">
                    {ORGANIZATION_UNIT_ORDER.map(
                        (unitType) => {
                            const item =
                                ORGANIZATION_UNIT_CONFIG[
                                    unitType
                                ];

                            return (
                                <Link
                                    key={unitType}
                                    to={item.route}
                                    className={`
                                        rounded-lg px-4 py-2
                                        text-sm font-medium

                                        ${unitType === type
                                            ? "bg-brand-500 text-white"
                                            : `
                                                text-gray-600
                                                hover:bg-gray-100
                                                dark:text-gray-300
                                                dark:hover:bg-gray-800
                                            `
                                        }
                                    `}
                                >
                                    {item.pluralLabel}
                                </Link>
                            );
                        },
                    )}
                </div>

                {/* SUCCESS MESSAGE */}

                {message && (
                    <div
                        role="status"
                        className="
                            flex items-center
                            justify-between gap-3
                            rounded-lg border
                            border-green-200
                            bg-green-50 p-3
                            text-sm text-green-700
                            dark:border-green-900
                            dark:bg-green-950/30
                            dark:text-green-300
                        "
                    >
                        <span>{message}</span>

                        <button
                            type="button"
                            onClick={() =>
                                setMessage(null)
                            }
                        >
                            Dismiss
                        </button>
                    </div>
                )}

                {/* FILTERS */}

                <ComponentCard title="Filters">
                    <div className="
                        grid grid-cols-1
                        gap-4 md:grid-cols-3
                    ">
                        <label className="
                            block space-y-2
                            text-sm font-medium
                            text-gray-700
                            dark:text-gray-300
                        ">
                            <span>Search</span>

                            <input
                                className={inputClass}
                                value={search}
                                placeholder={`Search ${config.pluralLabel.toLowerCase()}...`}
                                onChange={(event) =>
                                    setSearch(
                                        event.target.value,
                                    )
                                }
                            />
                        </label>

                        <label className="
                            block space-y-2
                            text-sm font-medium
                            text-gray-700
                            dark:text-gray-300
                        ">
                            <span>Status</span>

                            <select
                                className={inputClass}
                                value={status}
                                onChange={(event) => {
                                    setStatus(
                                        event.target.value,
                                    );

                                    setPage(1);
                                }}
                            >
                                <option value="">
                                    All statuses
                                </option>

                                <option value="ACTIVE">
                                    Active
                                </option>

                                <option value="INACTIVE">
                                    Inactive
                                </option>
                            </select>
                        </label>

                        {config.parentType && (
                            <OrganizationUnitDropdown
                                type={config.parentType}
                                value={parentId}
                                label={config.parentLabel}
                                activeOnly={false}
                                placeholder={`All ${ORGANIZATION_UNIT_CONFIG[config.parentType].pluralLabel.toLowerCase()}`}
                                onChange={(value) => {
                                    setParentId(value);
                                    setPage(1);
                                }}
                            />
                        )}
                    </div>

                    <div className="
                        mt-4 flex justify-end
                    ">
                        <button
                            type="button"
                            onClick={resetFilters}
                            className="
                                rounded-lg border
                                border-gray-300
                                px-4 py-2 text-sm
                                text-gray-600
                                dark:border-gray-700
                                dark:text-gray-300
                            "
                        >
                            Reset filters
                        </button>
                    </div>
                </ComponentCard>

                {/* CREATE AND EDIT WORKSPACE */}

                {editor && canManage && (
                    <ComponentCard
                        title={
                            editor.mode === "CREATE"
                                ? `Create ${config.label}`
                                : `Edit ${config.label}`
                        }
                    >
                        <OrganizationUnitForm
                            key={
                                editor.mode === "EDIT"
                                    ? editor.unit.id
                                    : "create"
                            }
                            type={type}
                            initialData={
                                editor.mode === "EDIT"
                                    ? editor.unit
                                    : null
                            }
                            onSubmit={save}
                            onCancel={() =>
                                setEditor(null)
                            }
                        />
                    </ComponentCard>
                )}

                {/* DETAILS WORKSPACE */}

                {viewing && (
                    <ComponentCard
                        title={`${config.label} details`}
                    >
                        <div className="
                            grid grid-cols-1 gap-4
                            md:grid-cols-2
                        ">
                            <Detail
                                label="Name"
                                value={viewing.name}
                            />

                            <Detail
                                label="Code"
                                value={viewing.code}
                            />

                            <Detail
                                label="Status"
                                value={
                                    viewing.isActive
                                        ? "Active"
                                        : "Inactive"
                                }
                            />

                            <Detail
                                label="Members"
                                value={String(
                                    viewing._count?.members ?? 0,
                                )}
                            />

                            {config.parentType && (
                                <Detail
                                    label={
                                        config.parentLabel ??
                                        "Parent"
                                    }
                                    value={getOrganizationParentName(
                                        type,
                                        viewing,
                                    )}
                                />
                            )}

                            <Detail
                                label="Hierarchy"
                                value={getOrganizationHierarchy(
                                    type,
                                    viewing,
                                )}
                            />

                            <Detail
                                label="Created"
                                value={formatOrganizationDate(
                                    viewing.createdAt,
                                )}
                            />

                            <Detail
                                label="Updated"
                                value={formatOrganizationDate(
                                    viewing.updatedAt,
                                )}
                            />

                            <Detail
                                label="Description"
                                value={
                                    viewing.description ||
                                    "No description"
                                }
                            />
                        </div>

                        <div className="
                            mt-5 flex justify-end
                        ">
                            <button
                                type="button"
                                onClick={() =>
                                    setViewing(null)
                                }
                                className="
                                    rounded-lg border
                                    border-gray-300
                                    px-4 py-2 text-sm
                                    dark:border-gray-700
                                    dark:text-gray-300
                                "
                            >
                                Close
                            </button>
                        </div>
                    </ComponentCard>
                )}

                {/* STATUS CONFIRMATION */}

                {statusTarget && canManage && (
                    <ComponentCard
                        title={
                            statusTarget.isActive
                                ? `Deactivate ${config.label}`
                                : `Activate ${config.label}`
                        }
                    >
                        <div className="space-y-4">
                            <p className="
                                text-sm text-gray-700
                                dark:text-gray-300
                            ">
                                Are you sure you want to{" "}
                                {statusTarget.isActive
                                    ? "deactivate"
                                    : "activate"}{" "}
                                <strong>
                                    {statusTarget.name}
                                </strong>
                                ?
                            </p>

                            {statusTarget.isActive && (
                                <p className="
                                    text-sm text-gray-500
                                ">
                                    Historical records will
                                    be retained. The backend
                                    will reject deactivation
                                    if the unit has assigned
                                    members or active child
                                    units.
                                </p>
                            )}

                            {actionError && (
                                <p
                                    role="alert"
                                    className="
                                        rounded-lg
                                        bg-red-50 p-3
                                        text-sm text-red-700
                                        dark:bg-red-950/30
                                        dark:text-red-300
                                    "
                                >
                                    {actionError}
                                </p>
                            )}

                            <div className="
                                flex justify-end gap-3
                            ">
                                <button
                                    type="button"
                                    disabled={statusSaving}
                                    onClick={() => {
                                        setStatusTarget(null);
                                        setActionError(null);
                                    }}
                                    className="
                                        rounded-lg border
                                        border-gray-300
                                        px-4 py-2 text-sm
                                        dark:border-gray-700
                                        dark:text-gray-300
                                    "
                                >
                                    Cancel
                                </button>

                                <button
                                    type="button"
                                    disabled={statusSaving}
                                    onClick={() =>
                                        void changeStatus()
                                    }
                                    className={`
                                        rounded-lg
                                        px-4 py-2 text-sm
                                        text-white
                                        disabled:opacity-60

                                        ${statusTarget.isActive
                                            ? "bg-red-600"
                                            : "bg-green-600"}
                                    `}
                                >
                                    {statusSaving
                                        ? "Processing..."
                                        : statusTarget.isActive
                                            ? "Deactivate"
                                            : "Activate"}
                                </button>
                            </div>
                        </div>
                    </ComponentCard>
                )}

                {/* MANAGEMENT TABLE */}

                <ComponentCard
                    title={config.pluralLabel}
                >
                    <div className="
                        mb-4 flex flex-wrap
                        items-center
                        justify-between gap-3
                    ">
                        <p className="
                            text-sm text-gray-500
                        ">
                            {pagination
                                ? `${pagination.total} records`
                                : "Organization records"}
                        </p>

                        <div className="
                            flex items-center gap-2
                        ">
                            <button
                                type="button"
                                disabled={loading}
                                onClick={refresh}
                                className="
                                    rounded-lg border
                                    border-gray-300
                                    px-4 py-2 text-sm
                                    dark:border-gray-700
                                    dark:text-gray-300
                                "
                            >
                                Refresh
                            </button>

                            {canManage && (
                                <button
                                    type="button"
                                    onClick={openCreate}
                                    className="
                                        rounded-lg
                                        bg-brand-500
                                        px-4 py-2 text-sm
                                        font-medium
                                        text-white
                                    "
                                >
                                    Create {config.label}
                                </button>
                            )}
                        </div>
                    </div>

                    {error ? (
                        <div className="
                            rounded-lg border
                            border-red-200
                            bg-red-50 p-4
                            text-sm text-red-700
                            dark:border-red-900
                            dark:bg-red-950/30
                            dark:text-red-300
                        ">
                            <p>{error}</p>

                            <button
                                type="button"
                                onClick={refresh}
                                className="mt-2 underline"
                            >
                                Retry
                            </button>
                        </div>
                    ) : (
                        <OrganizationUnitsTable
                            type={type}
                            items={items}
                            loading={loading}
                            canManage={canManage}
                            onEdit={openEdit}
                            onView={(unit) => {
                                setEditor(null);
                                setStatusTarget(null);
                                setViewing(unit);
                            }}
                            onStatusChange={(unit) => {
                                setEditor(null);
                                setViewing(null);
                                setActionError(null);
                                setStatusTarget(unit);
                            }}
                        />
                    )}

                    {/* PAGINATION */}

                    {pagination && !error && (
                        <div className="
                            mt-5 flex flex-wrap
                            items-center
                            justify-between gap-4
                            border-t border-gray-200
                            pt-4 dark:border-gray-800
                        ">
                            <div className="
                                flex items-center gap-2
                                text-sm text-gray-500
                            ">
                                Rows per page

                                <select
                                    value={limit}
                                    onChange={(event) => {
                                        setLimit(
                                            Number(
                                                event.target.value,
                                            ),
                                        );

                                        setPage(1);
                                    }}
                                    className="
                                        rounded-lg border
                                        border-gray-300
                                        bg-transparent
                                        px-2 py-1
                                        dark:border-gray-700
                                    "
                                >
                                    {[10, 25, 50, 100].map(
                                        (size) => (
                                            <option
                                                key={size}
                                                value={size}
                                            >
                                                {size}
                                            </option>
                                        ),
                                    )}
                                </select>
                            </div>

                            <div className="
                                flex items-center gap-3
                                text-sm text-gray-600
                                dark:text-gray-400
                            ">
                                <button
                                    type="button"
                                    disabled={
                                        loading ||
                                        !pagination.hasPreviousPage
                                    }
                                    onClick={() =>
                                        setPage(
                                            (value) =>
                                                Math.max(
                                                    1,
                                                    value - 1,
                                                ),
                                        )
                                    }
                                    className="
                                        rounded-lg border
                                        border-gray-300
                                        px-3 py-2
                                        disabled:opacity-40
                                        dark:border-gray-700
                                    "
                                >
                                    Previous
                                </button>

                                <span>
                                    Page {pagination.page}{" "}
                                    of{" "}
                                    {Math.max(
                                        1,
                                        pagination.totalPages,
                                    )}
                                </span>

                                <button
                                    type="button"
                                    disabled={
                                        loading ||
                                        !pagination.hasNextPage
                                    }
                                    onClick={() =>
                                        setPage(
                                            (value) => value + 1,
                                        )
                                    }
                                    className="
                                        rounded-lg border
                                        border-gray-300
                                        px-3 py-2
                                        disabled:opacity-40
                                        dark:border-gray-700
                                    "
                                >
                                    Next
                                </button>
                            </div>
                        </div>
                    )}
                </ComponentCard>
            </div>
        </>
    );
}

function Detail({
    label,
    value,
}: {
    label: string;
    value: string;
}) {
    return (
        <div className="
            rounded-lg border
            border-gray-200 p-4
            dark:border-gray-800
        ">
            <p className="
                text-xs font-medium
                text-gray-500
            ">
                {label}
            </p>

            <p className="
                mt-2 break-words
                text-sm font-medium
                text-gray-800
                dark:text-gray-200
            ">
                {value}
            </p>
        </div>
    );
}