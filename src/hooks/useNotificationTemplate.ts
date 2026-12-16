import { useContext } from "react";

import {
    NotificationTemplateContext,
} from "../context/NotificationTemplateContext";

export function useNotificationTemplate() {
    const context = useContext(
        NotificationTemplateContext,
    );

    if (!context) {
        throw new Error(
            "useNotificationTemplate must be used within NotificationTemplateProvider.",
        );
    }

    return context;
}