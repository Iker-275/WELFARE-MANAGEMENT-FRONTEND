import { useEffect } from "react";
import { useNavigate } from "react-router-dom";

import PageMeta from "../../components/common/PageMeta";
import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import AlertMessage from "../../components/customComponents/AlertMessage";

import RegionForm from "../../components/customforms/RegionForm";

import { useRegion } from "../../hooks/useRegion";

import type {
    CreateRegionDto,
} from "../../types/RegionType";

export default function CreateRegion() {

    const navigate = useNavigate();

    const {
        createRegion,
        loading,
        message,
        messageType,
        clearMessage,
    } = useRegion();

    useEffect(() => {
        clearMessage();
    }, [clearMessage]);

    const handleCreate = async (
        data: {
            name: string;
            code?: string;
            description?: string;
        },
    ) => {

        clearMessage();

        const payload: CreateRegionDto = {
            name: data.name,
            code: data.code ?? "",
            description: data.description,
        };

        const success =
            await createRegion(payload);

        if (success) {
            navigate("/regions");
        }
    };

    return (
        <>
            <PageMeta
                title="Create Region"
                description="Create a new organization region."
            />

            <PageBreadcrumb
                pageTitle="Create Region"
                backTo="/regions"
                backLabel="Back to Regions"
            />

            <div className="space-y-5">

                <AlertMessage
                    message={message}
                    type={messageType}
                    onDismiss={clearMessage}
                />

                <RegionForm
                    mode="create"
                    loading={loading}
                    onSubmit={handleCreate}
                />

            </div>
        </>
    );
}