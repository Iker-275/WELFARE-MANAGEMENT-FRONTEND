import {
    useEffect,
    useState,
} from "react";

import { useParams } from "react-router-dom";

import PageMeta from "../../components/common/PageMeta";
import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import AlertMessage from "../../components/customComponents/AlertMessage";
import RoleForm from "../../components/customforms/RolesForm";

import { useRoles } from "../../hooks/useRoles";

import type {
    Role,
    UpdateRolePayload,
} from "../../types/RoleType";

export default function UpdateRole() {
    const { id } = useParams<{ id: string }>();

    const {
        fetchRole,
        updateRole,
        loading,
        message,
        messageType,
        clearMessage,
    } = useRoles();

    const [role, setRole] =
        useState<Role | null>(null);

    const [pageLoading, setPageLoading] =
        useState(true);

    useEffect(() => {
        let active = true;

        clearMessage();
        setRole(null);
        setPageLoading(true);

        const loadRole = async () => {
            if (!id) {
                setPageLoading(false);
                return;
            }

            const result = await fetchRole(id);

            if (active) {
                setRole(result);
                setPageLoading(false);
            }
        };

        void loadRole();

        return () => {
            active = false;
            clearMessage();
        };
    }, [id, fetchRole, clearMessage]);

    const handleUpdate = async (
        data: UpdateRolePayload,
    ) => {
        if (!id) {
            return;
        }

        clearMessage();

        await updateRole(id, data);
    };

    return (
        <>
            <PageMeta
                title="Update Role"
                description="Update an existing system role."
            />

            <PageBreadcrumb
                pageTitle="Update Role"
                backTo="/roles"
                backLabel="Back to Roles"
            />

            <div className="space-y-6">
                <AlertMessage
                    message={message}
                    type={messageType}
                    onDismiss={clearMessage}
                />

                {pageLoading ? (
                    <div
                        role="status"
                        className="py-10 text-center text-sm text-gray-500 dark:text-gray-400"
                    >
                        Loading role...
                    </div>
                ) : !role ? (
                    <AlertMessage
                        message={
                            message
                                ? undefined
                                : "Role not found."
                        }
                        type="error"
                    />
                ) : (
                    <RoleForm
                        mode="edit"
                        loading={loading}
                        initialData={{
                            name: role.name,
                            isSystem: role.isSystem,
                            description:
                                role.description ?? "",
                        }}
                        onSubmit={handleUpdate}
                    />
                )}
            </div>
        </>
    );
}