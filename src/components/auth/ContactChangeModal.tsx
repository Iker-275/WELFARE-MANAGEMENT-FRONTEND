import {
    useEffect,
    useState,
    type FormEvent,
} from "react";

import {
    Eye,
    EyeOff,
    Mail,
    Smartphone,
    ShieldCheck,
    X,
} from "lucide-react";

import {
    contactChangeApi,
} from "../../api/ContactChangeApi";

import type {
    ContactChangeType,
    ContactChangeChallenge,
} from "../../types/ContactChangeTypes";

import {
    normalizeContact,
    validateNewContact,
    getContactChangeError,
    formatContactCountdown,
} from "../../utils/contactChangeUtils";

// ======================================================
// PROPS
// ======================================================

interface ContactChangeModalProps {
    type: ContactChangeType;

    currentContact?: string | null;

    onClose: () => void;

    onSuccess: () => Promise<void>;
}

// ======================================================
// STYLES
// ======================================================

const inputClasses = `
    h-11 w-full rounded-lg
    border border-gray-300
    bg-transparent px-4
    text-sm text-gray-800
    outline-none
    focus:border-brand-500
    disabled:opacity-50
    dark:border-gray-700
    dark:text-white
`;

const primaryButtonClasses = `
    w-full rounded-lg
    bg-brand-500 px-4 py-3
    text-sm font-medium text-white
    hover:bg-brand-600
    disabled:cursor-not-allowed
    disabled:opacity-50
`;

// ======================================================
// COMPONENT
// ======================================================

export default function ContactChangeModal({
    type,
    currentContact,
    onClose,
    onSuccess,
}: ContactChangeModalProps) {
    const [destination, setDestination] =
        useState("");

    const [password, setPassword] =
        useState("");

    const [showPassword, setShowPassword] =
        useState(false);

    const [otp, setOtp] =
        useState("");

    const [challenge, setChallenge] =
        useState<ContactChangeChallenge | null>(
            null,
        );

    const [expiresAt, setExpiresAt] =
        useState(0);

    const [resendAt, setResendAt] =
        useState(0);

    const [now, setNow] =
        useState(Date.now());

    const [busy, setBusy] =
        useState(false);

    const [completed, setCompleted] =
        useState(false);

    const [error, setError] =
        useState("");

    const [message, setMessage] =
        useState("");

    const isPhone =
        type === "PHONE";

    const contactLabel =
        isPhone
            ? "phone number"
            : "email address";

    const remaining =
        Math.max(
            0,

            Math.ceil(
                (expiresAt - now) / 1000,
            ),
        );

    const resendRemaining =
        Math.max(
            0,

            Math.ceil(
                (resendAt - now) / 1000,
            ),
        );

    // ==================================================
    // COUNTDOWN
    // ==================================================

    useEffect(() => {
        const timer =
            window.setInterval(
                () => setNow(Date.now()),
                1000,
            );

        return () =>
            window.clearInterval(timer);
    }, []);

    // ==================================================
    // REQUEST VERIFICATION CODE
    // ==================================================

    const requestCode = async (
        event: FormEvent<HTMLFormElement>,
    ) => {
        event.preventDefault();

        if (busy || completed) {
            return;
        }

        setError("");

        setMessage("");

        const validationError =
            validateNewContact(
                type,
                destination,
            );

        if (validationError) {
            setError(validationError);

            return;
        }

        const normalized =
            normalizeContact(
                type,
                destination,
            );

        if (
            normalized ===
            normalizeContact(
                type,
                currentContact ?? "",
            )
        ) {
            setError(
                `Enter a different ${contactLabel}.`,
            );

            return;
        }

        if (!password) {
            setError(
                "Enter your current password.",
            );

            return;
        }

        setBusy(true);

        try {
            const response =
                isPhone
                    ? await contactChangeApi.requestPhoneChange({
                          phoneNumber:
                              normalized,

                          currentPassword:
                              password,
                      })
                    : await contactChangeApi.requestEmailChange({
                          email:
                              normalized,

                          currentPassword:
                              password,
                      });

            if (
                !response.success ||
                !response.data?.challengeId
            ) {
                throw new Error(
                    response.message ||
                        "Unable to send verification code.",
                );
            }

            const timestamp =
                Date.now();

            setChallenge(
                response.data,
            );

            setExpiresAt(
                timestamp +
                    response.data.expiresIn *
                        1000,
            );

            setResendAt(
                timestamp +
                    response.data.resendAfter *
                        1000,
            );

            setNow(timestamp);

            setOtp("");

            setPassword("");

            setShowPassword(false);

            setMessage(
                response.message,
            );
        } catch (error) {
            setError(
                getContactChangeError(error),
            );
        } finally {
            setPassword("");

            setBusy(false);
        }
    };

    // ==================================================
    // VERIFY CONTACT
    // ==================================================

    const verifyCode = async (
        event: FormEvent<HTMLFormElement>,
    ) => {
        event.preventDefault();

        if (
            busy ||
            completed ||
            !challenge
        ) {
            return;
        }

        setError("");

        setMessage("");

        if (remaining === 0) {
            setError(
                "Your verification code has expired. Request a new code.",
            );

            return;
        }

        if (
            !/^\d{6}$/.test(otp)
        ) {
            setError(
                "Enter the six-digit verification code.",
            );

            return;
        }

        setBusy(true);

        try {
            const response =
                await contactChangeApi.verifyChange(
                    type,

                    {
                        challengeId:
                            challenge.challengeId,

                        otp,
                    },
                );

            if (!response.success) {
                throw new Error(
                    response.message ||
                        "Verification failed.",
                );
            }

            setCompleted(true);

            setOtp("");

            setMessage(
                "Contact updated successfully. Please sign in again.",
            );
        } catch (error) {
            setError(
                getContactChangeError(error),
            );
        } finally {
            setBusy(false);
        }
    };

    // ==================================================
    // REQUEST ANOTHER CODE
    // ==================================================

    const restartRequest = () => {
        if (
            busy ||
            resendRemaining > 0
        ) {
            return;
        }

        setChallenge(null);

        setPassword("");

        setOtp("");

        setError("");

        setMessage("");
    };

    // ==================================================
    // COMPLETE AND SIGN OUT
    // ==================================================

    const finish = async () => {
        if (busy) {
            return;
        }

        setBusy(true);

        try {
            await onSuccess();
        } catch {
            setError(
                "Your contact was updated. Please sign out and sign in again.",
            );
        } finally {
            setBusy(false);
        }
    };

    // ==================================================
    // RENDER
    // ==================================================

    return (
        <div
            className="
                fixed inset-0 z-[99999]
                flex items-center justify-center
                bg-black/50 p-4
            "
        >
            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="contact-change-title"
                className="
                    max-h-[90vh] w-full
                    max-w-md overflow-y-auto
                    rounded-2xl bg-white p-6
                    shadow-xl dark:bg-gray-900
                "
            >
                {/* Header */}

                <div className="mb-6 flex items-start justify-between">
                    <div>
                        <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-brand-50 text-brand-500 dark:bg-brand-500/10">
                            {completed ? (
                                <ShieldCheck size={24} />
                            ) : isPhone ? (
                                <Smartphone size={24} />
                            ) : (
                                <Mail size={24} />
                            )}
                        </div>

                        <h2
                            id="contact-change-title"
                            className="text-xl font-semibold text-gray-800 dark:text-white"
                        >
                            {completed
                                ? "Contact Updated"
                                : currentContact
                                  ? `Change ${contactLabel}`
                                  : `Add ${contactLabel}`}
                        </h2>
                    </div>

                    {!completed && (
                        <button
                            type="button"
                            onClick={onClose}
                            disabled={busy}
                            aria-label="Close dialog"
                            className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800"
                        >
                            <X size={20} />
                        </button>
                    )}
                </div>

                {/* Messages */}

                {error && (
                    <div
                        role="alert"
                        className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700 dark:bg-red-500/10 dark:text-red-400"
                    >
                        {error}
                    </div>
                )}

                {message && (
                    <div
                        role="status"
                        className="mb-4 rounded-lg bg-green-50 p-3 text-sm text-green-700 dark:bg-green-500/10 dark:text-green-400"
                    >
                        {message}
                    </div>
                )}

                {/* Completed */}

                {completed ? (
                    <div className="space-y-5">
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                            Your contact information has
                            been updated and verified.
                            For your security, all existing
                            login sessions have been revoked.
                        </p>

                        {!isPhone && (
                            <div className="rounded-lg bg-gray-50 p-3 text-sm dark:bg-gray-800">
                                <p className="text-gray-500">
                                    Your new login email
                                </p>

                                <p className="mt-1 break-all font-medium text-gray-800 dark:text-white">
                                    {challenge?.destination}
                                </p>
                            </div>
                        )}

                        <button
                            type="button"
                            onClick={finish}
                            disabled={busy}
                            className={primaryButtonClasses}
                        >
                            Sign in again
                        </button>
                    </div>
                ) : !challenge ? (
                    /* Request form */

                    <form
                        onSubmit={requestCode}
                        className="space-y-5"
                    >
                        {currentContact && (
                            <div className="rounded-lg bg-gray-50 p-3 dark:bg-gray-800">
                                <p className="text-xs text-gray-500 dark:text-gray-400">
                                    Current {contactLabel}
                                </p>

                                <p className="mt-1 break-all text-sm font-medium text-gray-800 dark:text-white">
                                    {currentContact}
                                </p>
                            </div>
                        )}

                        <div>
                            <label
                                htmlFor="new-contact"
                                className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300"
                            >
                                New {contactLabel}
                            </label>

                            <input
                                id="new-contact"
                                type={
                                    isPhone
                                        ? "tel"
                                        : "email"
                                }
                                value={destination}
                                onChange={(event) =>
                                    setDestination(
                                        event.target.value,
                                    )
                                }
                                placeholder={
                                    isPhone
                                        ? "+254700000000"
                                        : "Enter new email"
                                }
                                autoComplete={
                                    isPhone
                                        ? "tel"
                                        : "email"
                                }
                                disabled={busy}
                                required
                                className={inputClasses}
                            />
                        </div>

                        <div>
                            <label
                                htmlFor="contact-password"
                                className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300"
                            >
                                Current password
                            </label>

                            <div className="relative">
                                <input
                                    id="contact-password"
                                    type={
                                        showPassword
                                            ? "text"
                                            : "password"
                                    }
                                    value={password}
                                    onChange={(event) =>
                                        setPassword(
                                            event.target.value,
                                        )
                                    }
                                    autoComplete="current-password"
                                    maxLength={128}
                                    disabled={busy}
                                    required
                                    className={`${inputClasses} pr-12`}
                                />

                                <button
                                    type="button"
                                    aria-label={
                                        showPassword
                                            ? "Hide password"
                                            : "Show password"
                                    }
                                    onClick={() =>
                                        setShowPassword(
                                            (previous) =>
                                                !previous,
                                        )
                                    }
                                    className="absolute right-3 top-3 text-gray-500"
                                >
                                    {showPassword ? (
                                        <EyeOff size={18} />
                                    ) : (
                                        <Eye size={18} />
                                    )}
                                </button>
                            </div>
                        </div>

                        <p className="text-xs leading-relaxed text-gray-500 dark:text-gray-400">
                            Your existing contact remains
                            unchanged until your new
                            contact has been verified.
                        </p>

                        <button
                            type="submit"
                            disabled={busy}
                            className={primaryButtonClasses}
                        >
                            {busy
                                ? "Sending code..."
                                : "Send verification code"}
                        </button>
                    </form>
                ) : (
                    /* Verification form */

                    <form
                        onSubmit={verifyCode}
                        className="space-y-5"
                    >
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                            Enter the six-digit code sent to
                            your new {contactLabel}.
                        </p>

                        <div className="break-all rounded-lg bg-gray-50 p-3 text-sm font-medium text-gray-800 dark:bg-gray-800 dark:text-white">
                            {challenge.destination}
                        </div>

                        <div>
                            <label
                                htmlFor="contact-otp"
                                className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300"
                            >
                                Verification code
                            </label>

                            <input
                                id="contact-otp"
                                type="text"
                                inputMode="numeric"
                                autoComplete="one-time-code"
                                maxLength={6}
                                value={otp}
                                onChange={(event) =>
                                    setOtp(
                                        event.target.value
                                            .replace(
                                                /\D/g,
                                                "",
                                            )
                                            .slice(0, 6),
                                    )
                                }
                                disabled={
                                    busy ||
                                    remaining === 0
                                }
                                className={`${inputClasses} text-center text-lg tracking-[0.5em]`}
                                placeholder="000000"
                            />
                        </div>

                        <p className="text-center text-xs text-gray-500 dark:text-gray-400">
                            {remaining > 0
                                ? `Code expires in ${formatContactCountdown(remaining)}`
                                : "Verification code expired"}
                        </p>

                        <button
                            type="submit"
                            disabled={
                                busy ||
                                remaining === 0 ||
                                otp.length !== 6
                            }
                            className={primaryButtonClasses}
                        >
                            {busy
                                ? "Verifying..."
                                : "Verify and update"}
                        </button>

                        <button
                            type="button"
                            onClick={restartRequest}
                            disabled={
                                busy ||
                                resendRemaining > 0
                            }
                            className="w-full text-center text-sm font-medium text-brand-500 disabled:text-gray-400"
                        >
                            {resendRemaining > 0
                                ? `Resend available in ${resendRemaining}s`
                                : "Request another code"}
                        </button>
                    </form>
                )}
            </div>
        </div>
    );
}