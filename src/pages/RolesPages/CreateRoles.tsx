import { useEffect } from "react";

import PageMeta from "../../components/common/PageMeta";
import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import AlertMessage from "../../components/customComponents/AlertMessage";
import RoleForm from "../../components/customforms/RolesForm";

import { useRoles } from "../../hooks/useRoles";

export default function CreateRole() {
    const {
        createRole,
        loading,
        message,
        messageType,
        clearMessage,
    } = useRoles();

    useEffect(() => {
        clearMessage();
        return clearMessage;
    }, [clearMessage]);

    const handleCreate = async (
        data: { name: string }
    ) => {
        clearMessage();

        await createRole({
            name: data.name,
            isSystem: false,
        });
    };

    return (
        <>
            <PageMeta
                title="Create Role"
                description="Create a new system role."
            />

            <PageBreadcrumb
                pageTitle="Create Role"
                backTo="/roles"
                backLabel="Back to Roles"
            />

            <div className="space-y-6">
                <AlertMessage
                    message={message}
                    type={messageType}
                    onDismiss={clearMessage}
                />

                <RoleForm
                    mode="create"
                    loading={loading}
                    onSubmit={handleCreate}
                />
            </div>
        </>
    );
}