import { useEffect } from "react";

import {
    Link,
    useParams,
} from "react-router-dom";

import PageMeta from "../../components/common/PageMeta";
import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import ComponentCard from "../../components/common/ComponentCard";

import notificationTriggerService from
    "../../api/NotificationTriggerApi";

import NotificationExecutionMonitoringPanel from
    "../../components/customComponents/NotificationExecutionMonitoringPanel";

import {
    NotificationFeedback,
} from "../../components/customComponents/NotificationSharedComponents";

import {
    useNotificationConfigurationResource,
} from "../../hooks/useNotificationConfigurationResource";

import type {
    NotificationTrigger,
} from "../../types/NotificationTriggerType";

function TriggerExecutions({
    triggerId,
}: {
    triggerId: string;
}) {
    const {
        data: trigger,
        error,
        load,
    } = useNotificationConfigurationResource<
        NotificationTrigger
    >();

    useEffect(() => {
        void load(() =>
            notificationTriggerService.getById(triggerId),
        );
    }, [triggerId, load]);

    return (
        <>
            <PageMeta
                title="Notification Trigger Executions"
                description="Monitor notification trigger processing"
            />

            <PageBreadcrumb pageTitle="Trigger Executions" />

            <div className="space-y-6">
                <Link
                    to={`/notification-triggers/${triggerId}`}
                    className="text-sm font-medium text-brand-500"
                >
                    Back to trigger
                </Link>

                <NotificationFeedback error={error} />

                <ComponentCard
                    title={
                        trigger
                            ? `${trigger.name} — Executions`
                            : "Trigger executions"
                    }
                >
                    <NotificationExecutionMonitoringPanel
                        scope={{
                            type: "TRIGGER",
                            id: triggerId,
                        }}
                    />
                </ComponentCard>
            </div>
        </>
    );
}

export default function NotificationTriggerExecutionsPage() {
    const { triggerId } = useParams();

    if (!triggerId) {
        return (
            <NotificationFeedback
                error="Trigger identifier is required."
            />
        );
    }

    return (
        <TriggerExecutions
            key={triggerId}
            triggerId={triggerId}
        />
    );
}