import { useContext } from "react";

import {
    NotificationTemplateBuilderContext,
} from "../context/NotificationTemplateBuilderContext";

export function useNotificationTemplateBuilder() {
    const context = useContext(
        NotificationTemplateBuilderContext,
    );

    if (!context) {
        throw new Error(
            "useNotificationTemplateBuilder must be used within NotificationTemplateBuilderProvider.",
        );
    }

    return context;
}