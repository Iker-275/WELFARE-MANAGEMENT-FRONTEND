import { useEffect } from "react";

import PageMeta from "../../components/common/PageMeta";
import ComponentCard from "../../components/common/ComponentCard";
import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import AlertMessage from "../../components/customComponents/AlertMessage";

import {
    RolesTable,
} from "../../components/tables/BasicTables/BasicTableOne";

import { useRoles } from "../../hooks/useRoles";

export default function Roles() {
    const {
        fetchRoles,
        message,
        messageType,
        clearMessage,
    } = useRoles();

    useEffect(() => {
        void fetchRoles();

        return clearMessage;
    }, [fetchRoles, clearMessage]);

    return (
        <>
            <PageMeta
                title="Roles"
                description="Manage roles"
            />

            <PageBreadcrumb pageTitle="Roles" />

            <div className="space-y-6">
                <AlertMessage
                    message={message}
                    type={messageType}
                    onDismiss={clearMessage}
                />

                <ComponentCard title="Roles">
                    <RolesTable />
                </ComponentCard>
            </div>
        </>
    );
}