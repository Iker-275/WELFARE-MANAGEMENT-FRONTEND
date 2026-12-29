import {
    useEffect,
    useState,
} from "react";

import {
    useNavigate,
    useParams,
} from "react-router-dom";

import PageMeta from "../../components/common/PageMeta";
import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import AlertMessage from "../../components/customComponents/AlertMessage";

import RegionForm from "../../components/customforms/RegionForm";

import { useRegion } from "../../hooks/useRegion";

import type {
    Region,
    UpdateRegionDto,
} from "../../types/RegionType";

export default function UpdateRegion() {

    const { id } =
        useParams<{ id: string }>();

    const navigate = useNavigate();

    const {
        fetchRegion,
        updateRegion,
        loading,
        message,
        messageType,
        clearMessage,
    } = useRegion();

    const [region, setRegion] =
        useState<Region | null>(null);

    const [loadingRegion, setLoadingRegion] =
        useState(true);

    useEffect(() => {

        let mounted = true;

        clearMessage();
        setRegion(null);

        if (!id) {

            setLoadingRegion(false);

            return;
        }

        const loadRegion = async () => {

            setLoadingRegion(true);

            const result =
                await fetchRegion(id);

            if (mounted) {

                setRegion(result);
                setLoadingRegion(false);
            }
        };

        void loadRegion();

        return () => {
            mounted = false;
        };

    }, [
        id,
        fetchRegion,
        clearMessage,
    ]);

    const handleUpdate = async (
        data: UpdateRegionDto,
    ) => {

        if (!id) {
            return;
        }

        clearMessage();

        const success =
            await updateRegion(id, data);

        if (success) {
            navigate("/regions");
        }
    };

    return (
        <>
            <PageMeta
                title="Update Region"
                description="Update an existing organization region."
            />

            <PageBreadcrumb
                pageTitle="Update Region"
                backTo="/regions"
                backLabel="Back to Regions"
            />

            <div className="space-y-5">

                <AlertMessage
                    message={message}
                    type={messageType}
                    onDismiss={clearMessage}
                />

                {loadingRegion ? (

                    <div
                        role="status"
                        className="py-10 text-center text-sm text-gray-500 dark:text-gray-400"
                    >
                        Loading region...
                    </div>

                ) : !region ? (

                    !message && (
                        <AlertMessage
                            message="Region not found."
                            type="error"
                        />
                    )

                ) : (

                    <RegionForm
                        mode="edit"
                        loading={loading}
                        initialData={{
                            name: region.name,
                            code: region.code ?? "",
                            description:
                                region.description ?? "",
                        }}
                        onSubmit={handleUpdate}
                    />

                )}

            </div>
        </>
    );
}