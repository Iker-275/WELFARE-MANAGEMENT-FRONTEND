import { useEffect } from "react";

import PageMeta from "../../components/common/PageMeta";
import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import ComponentCard from "../../components/common/ComponentCard";
import AlertMessage from "../../components/customComponents/AlertMessage";

import {
    PermissionsTable,
} from "../../components/tables/BasicTables/BasicTableOne";

import { usePermissions } from "../../hooks/usePermission";

export default function PermissionsPage() {
    const {
        fetchPermissions,
        message,
        messageType,
        clearMessage,
    } = usePermissions();

    useEffect(() => {
        void fetchPermissions();

        return clearMessage;
    }, [fetchPermissions, clearMessage]);

    return (
        <>
            <PageMeta
                title="Permissions"
                description="System permissions"
            />

            <PageBreadcrumb pageTitle="Permissions" />

            <div className="space-y-6">
                <AlertMessage
                    message={message}
                    type={messageType}
                    onDismiss={clearMessage}
                />

                <ComponentCard title="Permissions">
                    <PermissionsTable />
                </ComponentCard>
            </div>
        </>
    );
}