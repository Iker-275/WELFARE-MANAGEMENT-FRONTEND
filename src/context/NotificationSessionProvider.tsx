import type { ReactNode } from "react";

import { useAuth } from "../hooks/useAuth";

import {
    NotificationProvider,
} from "./NotificationContext";

import {
    NotificationInboxProvider,
} from "./NotificationInboxContext";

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
                {children}
            </NotificationInboxProvider>
        </NotificationProvider>
    );
}