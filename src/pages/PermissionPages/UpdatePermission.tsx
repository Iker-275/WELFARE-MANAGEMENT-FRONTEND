import {
    useEffect,
    useState,
} from "react";

import { useParams } from "react-router-dom";

import PageMeta from "../../components/common/PageMeta";
import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import AlertMessage from "../../components/customComponents/AlertMessage";

import PermissionForm from "../../components/customforms/PermissionForm";

import { usePermissions } from "../../hooks/usePermission";

import type {
    Permission,
} from "../../types/PermissionType";

export default function UpdatePermission() {
    const { id } = useParams<{ id: string }>();

    const {
        fetchPermission,
        message,
        messageType,
        clearMessage,
    } = usePermissions();

    const [permission, setPermission] =
        useState<Permission | null>(null);

    const [loadingPermission, setLoadingPermission] =
        useState(true);

    useEffect(() => {
        let active = true;

        clearMessage();
        setPermission(null);
        setLoadingPermission(true);

        const loadPermission = async () => {
            if (!id) {
                setLoadingPermission(false);
                return;
            }

            const result =
                await fetchPermission(id);

            if (active) {
                setPermission(result);
                setLoadingPermission(false);
            }
        };

        void loadPermission();

        return () => {
            active = false;
        };
    }, [
        id,
        fetchPermission,
        clearMessage,
    ]);

    return (
        <>
            <PageMeta
                title="Update Permission"
                description="Update a system permission."
            />

            <PageBreadcrumb
                pageTitle="Update Permission"
                backTo="/permissions"
                backLabel="Back to Permissions"
            />

            {loadingPermission ? (
                <div
                    role="status"
                    aria-label="Loading permission"
                    className="flex justify-center py-10"
                >
                    <div className="h-8 w-8 animate-spin rounded-full border-b-2 border-brand-500" />
                </div>
            ) : !permission ? (
                <AlertMessage
                    message={
                        message ||
                        "Permission not found."
                    }
                    type={
                        message
                            ? messageType
                            : "error"
                    }
                    onDismiss={clearMessage}
                />
            ) : (
                <PermissionForm
                    mode="edit"
                    initialData={permission}
                />
            )}
        </>
    );
}