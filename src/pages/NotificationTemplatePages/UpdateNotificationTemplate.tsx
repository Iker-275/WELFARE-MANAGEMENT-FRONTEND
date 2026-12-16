import { useEffect } from "react";
import {
    Link,
    useNavigate,
    useParams,
} from "react-router-dom";

import PageMeta from "../../components/common/PageMeta";
import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import ComponentCard from "../../components/common/ComponentCard";

import NotificationTemplateForm from
    "../../components/customforms/NotificationTemplateForm";

import {
    NotificationFeedback,
    NotificationEmptyState,
} from "../../components/customComponents/NotificationSharedComponents";

import {
    useNotificationTemplate,
} from "../../hooks/useNotificationTemplate";

export default function UpdateNotificationTemplate() {
    const { templateId } = useParams<{
        templateId: string;
    }>();

    const navigate = useNavigate();

    const {
        selectedTemplate,
        detailLoading,
        submitting,
        message,
        error,
        fetchTemplate,
        updateTemplate,
        clearMessage,
    } = useNotificationTemplate();

    useEffect(() => {
        clearMessage();

        if (templateId) {
            void fetchTemplate(templateId);
        }
    }, [
        templateId,
        fetchTemplate,
        clearMessage,
    ]);

    const template =
        selectedTemplate?.id === templateId
            ? selectedTemplate
            : null;

    return (
        <>
            <PageMeta
                title="Update Notification Template"
                description="Update notification template information"
            />

            <PageBreadcrumb pageTitle="Update Notification Template" />

            <div className="space-y-5">
                <Link
                    to="/notification-templates"
                    className="text-sm font-medium text-brand-500"
                >
                    Back to templates
                </Link>

                <NotificationFeedback
                    message={message}
                    error={error}
                />

                <ComponentCard title="Template information">
                    {detailLoading ? (
                        <p className="py-10 text-center text-sm text-gray-500">
                            Loading template...
                        </p>
                    ) : !template ? (
                        <NotificationEmptyState
                            title="Template unavailable"
                        />
                    ) : (
                        <NotificationTemplateForm
                            key={template.id}
                            initialData={template}
                            submitting={submitting}
                            onSubmit={async (payload) => {
                                const success =
                                    await updateTemplate(
                                        template.id,
                                        {
                                            name: payload.name,
                                            description: payload.description,
                                            defaultPriority:
                                                payload.defaultPriority,
                                        },
                                    );

                                if (success) {
                                    navigate(
                                        `/notification-templates/${template.id}`,
                                    );
                                }
                            }}
                            onCancel={() =>
                                navigate(
                                    `/notification-templates/${template.id}`,
                                )
                            }
                        />
                    )}
                </ComponentCard>
            </div>
        </>
    );
}