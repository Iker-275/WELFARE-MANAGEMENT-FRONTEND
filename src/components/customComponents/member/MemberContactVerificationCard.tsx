import { useState } from "react";

import {
    Mail,
    Smartphone,
    ShieldCheck,
    CheckCircle2,
    AlertCircle,
} from "lucide-react";

import { useAuth } from "../../../hooks/useAuth";

import {
    useContactVerification,
} from "../../../hooks/useContactVerification";

import ContactVerificationModal from "../../auth/ContactVerificationModal";

import AlertMessage from "../AlertMessage";

interface VerificationBadgeProps {
    verified: boolean;
}

function VerificationBadge({
    verified,
}: VerificationBadgeProps) {

    return (
        <span
            className={`
                inline-flex items-center gap-1.5
                rounded-full px-2.5 py-1
                text-xs font-medium
                ${
                    verified
                        ? "bg-success-50 text-success-700 dark:bg-success-500/10 dark:text-success-400"
                        : "bg-warning-50 text-warning-700 dark:bg-warning-500/10 dark:text-warning-400"
                }
            `}
        >

            {verified
                ? <CheckCircle2 size={13} />
                : <AlertCircle size={13} />}

            {verified
                ? "Verified"
                : "Not Verified"}

        </span>
    );
}

export default function MemberContactVerificationCard() {

    const { user } = useAuth();

    const [modalOpen, setModalOpen] =
        useState(false);

    const verification =
        useContactVerification();

    if (!user) {
        return null;
    }

    const currentContact =
        verification.contact?.id === user.id
            ? verification.contact
            : null;

    const email =
        currentContact?.email ??
        user.email;

    const emailVerified =
        currentContact?.emailVerified ??
        user.emailVerified;

    const phoneNumber =
        currentContact?.phoneNumber ??
        user.phoneNumber;

    const phoneVerified =
        currentContact?.phoneVerified ??
        user.phoneVerified;

    const canVerifyPhone =
        Boolean(phoneNumber) &&
        !phoneVerified &&
        emailVerified &&
        user.accountStatus === "ACTIVE";

    const openVerification = () => {

        verification.clearMessage();

        setModalOpen(true);
    };

    const closeVerification = () => {
        setModalOpen(false);
    };

    return (
        <section className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03] sm:p-6">

            {/* HEADER */}

            <div className="mb-6 flex items-start justify-between gap-3">

                <div>

                    <h2 className="text-lg font-semibold text-gray-800 dark:text-white">

                        Contact Information

                    </h2>

                    <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">

                        View and verify your registered
                        contact information.

                    </p>

                </div>

                <ShieldCheck
                    size={23}
                    className="shrink-0 text-brand-500"
                />

            </div>

            {!modalOpen && (

                <AlertMessage
                    message={verification.message}
                    type={verification.messageType}
                    onDismiss={
                        verification.clearMessage
                    }
                    className="mb-4"
                />

            )}

            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">

                {/* EMAIL */}

                <div className="rounded-xl border border-gray-200 p-4 dark:border-gray-800">

                    <div className="flex items-start gap-3">

                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gray-100 text-gray-600 dark:bg-white/5 dark:text-gray-300">

                            <Mail size={21} />

                        </div>

                        <div className="min-w-0 flex-1">

                            <p className="text-xs font-medium text-gray-500 dark:text-gray-400">

                                Email Address

                            </p>

                            <p className="mt-1 break-all text-sm font-semibold text-gray-900 dark:text-white">

                                {email || "Not provided"}

                            </p>

                            <div className="mt-3">

                                <VerificationBadge
                                    verified={emailVerified}
                                />

                            </div>

                        </div>

                    </div>

                </div>

                {/* PHONE NUMBER */}

                <div className="rounded-xl border border-gray-200 p-4 dark:border-gray-800">

                    <div className="flex items-start gap-3">

                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gray-100 text-gray-600 dark:bg-white/5 dark:text-gray-300">

                            <Smartphone size={21} />

                        </div>

                        <div className="min-w-0 flex-1">

                            <p className="text-xs font-medium text-gray-500 dark:text-gray-400">

                                Phone Number

                            </p>

                            <p className="mt-1 break-all text-sm font-semibold text-gray-900 dark:text-white">

                                {phoneNumber ||
                                    "Not provided"}

                            </p>

                            <div className="mt-3 flex flex-wrap items-center gap-3">

                                <VerificationBadge
                                    verified={phoneVerified}
                                />

                                {canVerifyPhone && (

                                    <button
                                        type="button"
                                        onClick={
                                            openVerification
                                        }
                                        className="
                                            rounded-lg border
                                            border-brand-200
                                            px-3 py-1.5
                                            text-xs font-semibold
                                            text-brand-600
                                            transition-colors
                                            hover:bg-brand-50
                                            dark:border-brand-500/30
                                            dark:text-brand-400
                                            dark:hover:bg-brand-500/10
                                        "
                                    >

                                        Verify Number

                                    </button>

                                )}

                            </div>

                        </div>

                    </div>

                </div>

            </div>

            {!phoneVerified && phoneNumber && (

                <p className="mt-4 text-xs leading-5 text-gray-500 dark:text-gray-400">

                    Verifying your phone number confirms
                    that you own the registered number.

                </p>

            )}

            {!emailVerified && (

                <p className="mt-3 text-xs leading-5 text-warning-600 dark:text-warning-400">

                    Your email address requires
                    verification. Contact your
                    administrator if you cannot
                    complete account verification.

                </p>

            )}

            <ContactVerificationModal
                isOpen={modalOpen && !phoneVerified}

                phoneNumber={
                    verification.challenge?.phoneNumber ??
                    phoneNumber ??
                    ""
                }

                loading={verification.loading}

                hasChallenge={
                    Boolean(verification.challenge)
                }

                remainingSeconds={
                    verification.remainingSeconds
                }

                resendSeconds={
                    verification.resendSeconds
                }

                message={verification.message}

                messageType={
                    verification.messageType
                }

                onClose={closeVerification}

                onRequest={
                    verification.requestPhoneVerification
                }

                onVerify={verification.verifyPhone}

                onClearMessage={
                    verification.clearMessage
                }
            />

        </section>
    );
}