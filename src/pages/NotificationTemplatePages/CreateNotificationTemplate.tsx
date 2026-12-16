import { useEffect } from "react";
import { useNavigate } from "react-router-dom";

import PageMeta from "../../components/common/PageMeta";
import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import ComponentCard from "../../components/common/ComponentCard";

import NotificationTemplateForm from
    "../../components/customforms/NotificationTemplateForm";

import {
    NotificationFeedback,
} from "../../components/customComponents/NotificationSharedComponents";

import {
    useNotificationTemplate,
} from "../../hooks/useNotificationTemplate";

export default function CreateNotificationTemplate() {
    const navigate = useNavigate();

    const {
        submitting,
        message,
        error,
        createTemplate,
        clearMessage,
    } = useNotificationTemplate();

    useEffect(() => {
        clearMessage();
    }, [clearMessage]);

    return (
        <>
            <PageMeta
                title="Create Notification Template"
                description="Create a reusable notification template"
            />

            <PageBreadcrumb pageTitle="Create Notification Template" />

            <ComponentCard title="Template information">
                <div className="space-y-5">
                    <NotificationFeedback
                        message={message}
                        error={error}
                    />

                    <NotificationTemplateForm
                        submitting={submitting}
                        onSubmit={async (payload) => {
                            const template =
                                await createTemplate(payload);

                            if (template) {
                                navigate(
                                    `/notification-templates/${template.id}`,
                                );
                            }
                        }}
                        onCancel={() =>
                            navigate("/notification-templates")
                        }
                    />
                </div>
            </ComponentCard>
        </>
    );
}