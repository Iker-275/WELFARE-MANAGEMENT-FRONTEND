import PageMeta from "../../components/common/PageMeta";
import PageBreadcrumb from "../../components/common/PageBreadCrumb";

import PermissionForm from "../../components/customforms/PermissionForm";

export default function CreatePermission() {
    return (
        <>
            <PageMeta
                title="Create Permission"
                description="Create a system permission."
            />

            <PageBreadcrumb
                pageTitle="Create Permission"
                backTo="/permissions"
                backLabel="Back to Permissions"
            />

            <PermissionForm mode="create" />
        </>
    );
}