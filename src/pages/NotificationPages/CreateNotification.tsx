import { useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";

import PageMeta from "../../components/common/PageMeta";
import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import ComponentCard from "../../components/common/ComponentCard";

import NotificationForm from
    "../../components/customforms/NotificationForm";

import { useNotification } from "../../hooks/useNotification";

export default function CreateNotification() {
    const navigate = useNavigate();

    const {
        clearMessage,
        clearAudiencePreview,
    } = useNotification();

    useEffect(() => {
        clearMessage();
        clearAudiencePreview();

        return () => clearAudiencePreview();
    }, [clearMessage, clearAudiencePreview]);

    return (
        <>
            <PageMeta
                title="Create Notification"
                description="Create and configure notification delivery"
            />

            <PageBreadcrumb pageTitle="Create Notification" />

            <div className="space-y-5">
                <Link
                    to="/admin-notifications"
                    className="text-sm font-medium text-brand-500"
                >
                    Back to notifications
                </Link>

                <ComponentCard title="New notification">
                    <NotificationForm
                        onSuccess={() =>
                            navigate("/admin-notifications")
                        }
                        onCancel={() =>
                            navigate("/admin-notifications")
                        }
                    />
                </ComponentCard>
            </div>
        </>
    );
}