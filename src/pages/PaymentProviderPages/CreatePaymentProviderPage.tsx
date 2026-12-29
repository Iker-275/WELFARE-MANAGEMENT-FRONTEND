import { useEffect } from "react";

import PageMeta from "../../components/common/PageMeta";
import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import ComponentCard from "../../components/common/ComponentCard";
import AlertMessage from "../../components/customComponents/AlertMessage";

import PaymentProviderForm from "../../components/customforms/PaymentProviderForm";

import {
    usePaymentProviders,
} from "../../hooks/usePaymentProviders";

import type {
    CreatePaymentProviderDto,
} from "../../types/PaymentProviderType";

const CreatePaymentProviderPage = () => {
    const {
        createPaymentProvider,
        loading,
        message,
        messageType,
        clearMessage,
    } = usePaymentProviders();

    useEffect(() => {
        clearMessage();

        return clearMessage;
    }, [clearMessage]);

    const handleSubmit = async (
        data: CreatePaymentProviderDto,
    ) => {
        clearMessage();

        await createPaymentProvider(data);
    };

    return (
        <>
            <PageMeta
                title="Create Payment Provider"
                description="Create a new payment provider"
            />

            <PageBreadcrumb
                pageTitle="Create Payment Provider"
                backTo="/payment-providers"
                backLabel="Back to Payment Providers"
            />

            <div className="space-y-6">
                <ComponentCard
                    title="Create Payment Provider"
                    desc="Enter the details below to register a new payment provider."
                >
                    <AlertMessage
                        message={message}
                        type={messageType}
                        onDismiss={clearMessage}
                        className="mb-5"
                    />

                    <PaymentProviderForm
                        onSubmit={handleSubmit}
                        loading={loading}
                    />
                </ComponentCard>
            </div>
        </>
    );
};

export default CreatePaymentProviderPage;