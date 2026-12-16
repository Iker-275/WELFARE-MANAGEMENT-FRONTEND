import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import PageMeta from "../../components/common/PageMeta";
import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import ComponentCard from "../../components/common/ComponentCard";

import NotificationScheduleForm from
    "../../components/customforms/NotificationScheduleForm";

import type {
    NotificationScheduleIdentity,
} from "../../components/customforms/NotificationScheduleForm";

import NotificationScheduleVersionForm from
    "../../components/customforms/NotificationScheduleVersionForm";

import notificationScheduleService from
    "../../api/NotificationScheduleApi";

import {
    useNotificationConfigurationResource,
} from "../../hooks/useNotificationConfigurationResource";

import {
    NotificationFeedback,
} from "../../components/customComponents/NotificationSharedComponents";

export default function CreateNotificationSchedulePage() {
    const navigate = useNavigate();

    const resource =
        useNotificationConfigurationResource<unknown>();

    const [identity, setIdentity] =
        useState<NotificationScheduleIdentity>({
            name: "",
            code: "",
            description: "",
        });

    const [validationError, setValidationError] =
        useState<string | null>(null);

    return (
        <>
            <PageMeta
                title="Create Notification Schedule"
                description="Configure a new automated notification schedule"
            />

            <PageBreadcrumb pageTitle="Create Notification Schedule" />

            <div className="space-y-6">
                <Link
                    to="/notification-schedules"
                    className="text-sm font-medium text-brand-500"
                >
                    Back to schedules
                </Link>

                <NotificationFeedback
                    message={resource.message}
                    error={validationError || resource.error}
                />

                <ComponentCard title="Schedule information">
                    <NotificationScheduleForm
                        value={identity}
                        disabled={resource.submitting}
                        onChange={(next) => {
                            setIdentity(next);
                            setValidationError(null);
                        }}
                    />
                </ComponentCard>

                <ComponentCard title="Initial version configuration">
                    <NotificationScheduleVersionForm
                        submitting={resource.submitting}
                        onCancel={() =>
                            navigate("/notification-schedules")
                        }
                        onSubmit={async (version) => {
                            setValidationError(null);

                            if (
                                !identity.name.trim() ||
                                !identity.code.trim()
                            ) {
                                setValidationError(
                                    "Schedule name and code are required.",
                                );

                                return false;
                            }

                            const result =
                                await resource.mutate(() =>
                                    notificationScheduleService.create({
                                        schedule: {
                                            name: identity.name.trim(),

                                            code: identity.code.trim(),

                                            description:
                                                identity.description.trim() ||
                                                null,
                                        },

                                        version,
                                    }),
                                );

                            if (!result) return false;

                            navigate("/notification-schedules");

                            return true;
                        }}
                    />
                </ComponentCard>

                <NotificationFeedback
                    message={resource.message}
                    error={validationError || resource.error}
                />
            </div>
        </>
    );
}