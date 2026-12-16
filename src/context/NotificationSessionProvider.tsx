import type { ReactNode } from "react";

import { useAuth } from "../hooks/useAuth";

import {
    NotificationProvider,
} from "./NotificationContext";

import {
    NotificationInboxProvider,
} from "./NotificationInboxContext";

import {
    NotificationTemplateProvider,
} from "./NotificationTemplateContext";

import {
    NotificationTemplateBuilderProvider,
} from "./NotificationTemplateBuilderContext";

export function NotificationSessionProvider({
    children,
}: {
    children: ReactNode;
}) {
    const { user } = useAuth();

    const sessionKey = user?.id ?? "anonymous";

    return (
        <NotificationProvider key={sessionKey}>
            <NotificationInboxProvider>
                <NotificationTemplateProvider>
                    <NotificationTemplateBuilderProvider>
                        {children}
                    </NotificationTemplateBuilderProvider>
                </NotificationTemplateProvider>
            </NotificationInboxProvider>
        </NotificationProvider>
    );
}