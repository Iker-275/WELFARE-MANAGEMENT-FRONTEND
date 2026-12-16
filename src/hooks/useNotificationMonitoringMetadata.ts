import { useEffect } from "react";

import notificationMonitoringService from
    "../api/NotificationMonitoringApi";

import {
    useNotificationConfigurationResource,
} from "./useNotificationConfigurationResource";

import type {
    NotificationMonitoringMetadata,
} from "../types/NotificationMonitoringType";

export function useNotificationMonitoringMetadata() {
    const {
        data,
        loading,
        error,
        load,
    } = useNotificationConfigurationResource<
        NotificationMonitoringMetadata
    >();

    useEffect(() => {
        void load(() =>
            notificationMonitoringService.getMetadata(),
        );
    }, [load]);

    return {
        eventStatuses: data?.eventStatuses ?? [],

        executionStatuses:
            data?.executionStatuses ?? [],

        loading,

        error,

        refresh: () =>
            load(() =>
                notificationMonitoringService.getMetadata(),
            ),
    };
}