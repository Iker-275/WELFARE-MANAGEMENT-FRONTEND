import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import PageMeta from "../../components/common/PageMeta";
import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import ComponentCard from "../../components/common/ComponentCard";

import NotificationTemplateFilters from
    "../../components/customComponents/NotificationTemplateFilters";

import NotificationTemplatesTable from
    "../../components/tables/BasicTables/NotificationTemplatesTable";

import {
    NotificationFeedback,
    notificationButtonClass,
    notificationSecondaryButtonClass,
} from "../../components/customComponents/NotificationSharedComponents";

import {
    TemplatePaginationControls,
} from "../../components/customComponents/NotificationTemplateSharedComponents";

import type {
    NotificationTemplateFilters as Filters,
} from "../../types/NotificationTemplateType";

import {
    useNotificationTemplate,
} from "../../hooks/useNotificationTemplate";

const initialFilters: Filters = {
    page: 1,
    limit: 20,
};

export default function NotificationTemplatesPage() {
    const {
        templates,
        message,
        error,
        fetchTemplates,
    } = useNotificationTemplate();

    const [filters, setFilters] =
        useState<Filters>(initialFilters);

    useEffect(() => {
        const timer = window.setTimeout(() => {
            void fetchTemplates({
                ...filters,
                search: filters.search?.trim() || undefined,
            });
        }, 300);

        return () => window.clearTimeout(timer);
    }, [filters, fetchTemplates]);

    return (
        <>
            <PageMeta
                title="Notification Templates"
                description="Manage reusable notification templates"
            />

            <PageBreadcrumb pageTitle="Notification Templates" />

            <div className="space-y-6">
                <NotificationFeedback
                    message={message}
                    error={templates.error || error}
                />

                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <h2 className="text-xl font-semibold text-gray-800 dark:text-white">
                            Notification templates
                        </h2>

                        <p className="mt-1 text-sm text-gray-500">
                            Manage reusable content, channels and dynamic variables.
                        </p>
                    </div>

                    <div className="flex gap-3">
                        <button
                            type="button"
                            disabled={templates.loading}
                            className={notificationSecondaryButtonClass}
                            onClick={() =>
                                void fetchTemplates({
                                    ...filters,
                                    search:
                                        filters.search?.trim() ||
                                        undefined,
                                })
                            }
                        >
                            Refresh
                        </button>

                        <Link
                            to="/notification-templates/create"
                            className={notificationButtonClass}
                        >
                            + Create template
                        </Link>
                    </div>
                </div>

                <ComponentCard title="Template records">
                    <div className="space-y-5">
                        <NotificationTemplateFilters
                            filters={filters}
                            onChange={setFilters}
                            onReset={() =>
                                setFilters({
                                    ...initialFilters,
                                    limit: filters.limit,
                                })
                            }
                        />

                        <NotificationTemplatesTable
                            templates={templates.data}
                            loading={templates.loading}
                        />

                        <TemplatePaginationControls
                            pagination={templates.pagination}
                            loading={templates.loading}
                            onPageChange={(page) =>
                                setFilters((previous) => ({
                                    ...previous,
                                    page,
                                }))
                            }
                            onLimitChange={(limit) =>
                                setFilters((previous) => ({
                                    ...previous,
                                    page: 1,
                                    limit,
                                }))
                            }
                        />
                    </div>
                </ComponentCard>
            </div>
        </>
    );
}