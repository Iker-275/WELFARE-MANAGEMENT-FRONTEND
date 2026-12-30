import {
    useEffect,
    useState,
    type FormEvent,
} from "react";

import {
    ShieldCheck,
    Smartphone,
    RefreshCw,
} from "lucide-react";

import { Modal } from "../ui/modal";

import AlertMessage from "../customComponents/AlertMessage";

import Button from "../ui/button/Button";

import type {
    FeedbackType,
} from "../customComponents/AlertMessage";

import {
    formatVerificationCountdown,
} from "../../utils/contactVerificationUtils";

interface Props {
    isOpen: boolean;

    phoneNumber: string;

    loading: boolean;

    hasChallenge: boolean;

    remainingSeconds: number;

    resendSeconds: number;

    message: string;

    messageType: FeedbackType;

    onClose: () => void;

    onRequest: () => Promise<boolean>;

    onVerify: (otp: string) => Promise<boolean>;

    onClearMessage: () => void;
}

export default function ContactVerificationModal({
    isOpen,
    phoneNumber,
    loading,
    hasChallenge,
    remainingSeconds,
    resendSeconds,
    message,
    messageType,
    onClose,
    onRequest,
    onVerify,
    onClearMessage,
}: Props) {

    const [otp, setOtp] = useState("");

    useEffect(() => {

        if (!isOpen) {
            setOtp("");
        }

    }, [isOpen]);

    const expired =
        hasChallenge &&
        remainingSeconds === 0;

    const canVerify =
        hasChallenge &&
        !expired &&
        otp.length === 6 &&
        !loading;

    // ======================================================
    // REQUEST / RESEND
    // ======================================================

    const handleRequest = async () => {

        const success =
            await onRequest();

        if (success) {
            setOtp("");
        }
    };

    // ======================================================
    // VERIFY
    // ======================================================

    const handleSubmit = async (
        event: FormEvent<HTMLFormElement>,
    ) => {

        event.preventDefault();

        if (!canVerify) {
            return;
        }

        const success =
            await onVerify(otp);

        if (success) {
            setOtp("");
            onClose();
        }
    };

    return (
        <Modal
            isOpen={isOpen}
            onClose={() => {
                if (!loading) {
                    onClose();
                }
            }}
            showCloseButton={!loading}
            className="mx-4 max-w-[460px] p-6 sm:p-8"
        >

            <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50 text-brand-600 dark:bg-brand-500/10 dark:text-brand-400">

                <ShieldCheck size={28} />

            </div>

            <h2 className="mb-2 text-xl font-semibold text-gray-900 dark:text-white">

                Verify Phone Number

            </h2>

            <p className="text-sm leading-6 text-gray-500 dark:text-gray-400">

                Confirm ownership of your registered
                phone number to improve your account
                security.

            </p>

            <div className="my-5 flex items-center gap-3 rounded-xl border border-gray-200 bg-gray-50 p-4 dark:border-gray-800 dark:bg-white/5">

                <Smartphone
                    size={20}
                    className="text-gray-500"
                />

                <div>

                    <p className="text-xs text-gray-500 dark:text-gray-400">

                        Registered phone number

                    </p>

                    <p className="mt-1 text-sm font-semibold text-gray-900 dark:text-white">

                        {phoneNumber}

                    </p>

                </div>

            </div>

            <AlertMessage
                message={message}
                type={messageType}
                onDismiss={onClearMessage}
                autoDismissMs={0}
                className="mb-4"
            />

            {!hasChallenge ? (

                <Button
                    className="w-full"
                    disabled={
                        loading ||
                        resendSeconds > 0
                    }
                    onClick={() => {
                        void handleRequest();
                    }}
                >

                    {loading
                        ? "Sending Verification Code..."
                        : "Send Verification Code"}

                </Button>

            ) : (

                <form
                    onSubmit={handleSubmit}
                    className="space-y-5"
                >

                    <div>

                        <label
                            htmlFor="contact-verification-otp"
                            className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300"
                        >

                            Verification Code

                        </label>

                        <input
                            id="contact-verification-otp"
                            type="text"
                            inputMode="numeric"
                            autoComplete="one-time-code"
                            maxLength={6}
                            value={otp}
                            disabled={
                                loading ||
                                expired
                            }
                            onChange={(event) => {
                                setOtp(
                                    event.target.value
                                        .replace(/\D/g, "")
                                        .slice(0, 6),
                                );
                            }}
                            placeholder="000000"
                            className="
                                h-14 w-full rounded-xl
                                border border-gray-300
                                bg-transparent px-4
                                text-center text-2xl
                                font-semibold tracking-[0.4em]
                                text-gray-900 outline-none
                                focus:border-brand-500
                                focus:ring-2
                                focus:ring-brand-500/20
                                disabled:opacity-60
                                dark:border-gray-700
                                dark:text-white
                            "
                        />

                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2">

                        <span
                            className={`text-xs ${
                                expired
                                    ? "text-error-500"
                                    : "text-gray-500 dark:text-gray-400"
                            }`}
                        >

                            {expired
                                ? "Verification code expired"
                                : `Expires in ${formatVerificationCountdown(
                                    remainingSeconds,
                                )}`}

                        </span>

                        <button
                            type="button"
                            disabled={
                                loading ||
                                resendSeconds > 0
                            }
                            onClick={() => {
                                void handleRequest();
                            }}
                            className="
                                inline-flex items-center
                                gap-1.5 text-xs font-medium
                                text-brand-500
                                hover:text-brand-600
                                disabled:cursor-not-allowed
                                disabled:opacity-50
                            "
                        >

                            <RefreshCw size={13} />

                            {resendSeconds > 0
                                ? `Resend in ${formatVerificationCountdown(
                                    resendSeconds,
                                )}`
                                : "Resend Code"}

                        </button>

                    </div>

                    <Button
                        className="w-full"
                        disabled={!canVerify}
                    >

                        {loading
                            ? "Verifying..."
                            : "Verify Phone Number"}

                    </Button>

                </form>

            )}

            <button
                type="button"
                disabled={loading}
                onClick={onClose}
                className="
                    mt-3 w-full rounded-lg
                    border border-gray-200
                    px-4 py-2.5 text-sm
                    font-medium text-gray-600
                    hover:bg-gray-50
                    disabled:opacity-50
                    dark:border-gray-700
                    dark:text-gray-300
                    dark:hover:bg-white/5
                "
            >

                Cancel

            </button>

            <p className="mt-5 text-center text-xs leading-5 text-gray-400">

                Never share your verification code
                with anyone.

            </p>

        </Modal>
    );
}