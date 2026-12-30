import {
    useState,
} from "react";

import {
    Mail,
    Smartphone,
    ShieldCheck,
} from "lucide-react";

import {
    useAuth,
} from "../../../hooks/useAuth";

import type {
    ContactChangeType,
} from "../../../types/ContactChangeTypes";

import ContactChangeModal from "../../auth/ContactChangeModal";

// ======================================================
// COMPONENT
// ======================================================

export default function MemberContactChangeCard() {
    const {
        user,
        logout,
    } = useAuth();

    const [changeType, setChangeType] =
        useState<ContactChangeType | null>(
            null,
        );

    if (!user) {
        return null;
    }

    const eligible =
        user.accountStatus === "ACTIVE" &&
        user.emailVerified === true;

    // ==================================================
    // SUCCESSFUL CONTACT CHANGE
    // ==================================================

    const handleSuccess = async () => {
        // The backend has already revoked all
        // sessions. Logout clears local auth state.

        await logout(false);

        setChangeType(null);
    };

    // ==================================================
    // RENDER
    // ==================================================

    return (
        <>
            <div className="rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-white/[0.03]">
                <div className="mb-5 flex items-start gap-3">
                    <div className="rounded-lg bg-brand-50 p-3 text-brand-500 dark:bg-brand-500/10">
                        <ShieldCheck size={22} />
                    </div>

                    <div>
                        <h3 className="text-lg font-semibold text-gray-800 dark:text-white">
                            Manage Contact Information
                        </h3>

                        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                            Securely update your email
                            address and phone number.
                        </p>
                    </div>
                </div>

                {/* Email */}

                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-gray-200 py-4 dark:border-gray-800">
                    <div className="flex min-w-0 items-center gap-3">
                        <Mail
                            size={20}
                            className="shrink-0 text-gray-500"
                        />

                        <div className="min-w-0">
                            <p className="text-xs text-gray-500 dark:text-gray-400">
                                Email Address
                            </p>

                            <p className="break-all text-sm font-medium text-gray-800 dark:text-white">
                                {user.email}
                            </p>
                        </div>
                    </div>

                    <button
                        type="button"
                        disabled={!eligible}
                        onClick={() =>
                            setChangeType("EMAIL")
                        }
                        className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-brand-500 hover:bg-gray-50 disabled:opacity-50 dark:border-gray-700 dark:hover:bg-gray-800"
                    >
                        Change Email
                    </button>
                </div>

                {/* Phone */}

                <div className="flex flex-wrap items-center justify-between gap-4 py-4">
                    <div className="flex items-center gap-3">
                        <Smartphone
                            size={20}
                            className="text-gray-500"
                        />

                        <div>
                            <p className="text-xs text-gray-500 dark:text-gray-400">
                                Phone Number
                            </p>

                            <p className="text-sm font-medium text-gray-800 dark:text-white">
                                {user.phoneNumber ||
                                    "Not provided"}
                            </p>
                        </div>
                    </div>

                    <button
                        type="button"
                        disabled={!eligible}
                        onClick={() =>
                            setChangeType("PHONE")
                        }
                        className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-brand-500 hover:bg-gray-50 disabled:opacity-50 dark:border-gray-700 dark:hover:bg-gray-800"
                    >
                        {user.phoneNumber
                            ? "Change Number"
                            : "Add Number"}
                    </button>
                </div>

                <div className="mt-3 rounded-lg bg-gray-50 p-3 text-xs leading-relaxed text-gray-500 dark:bg-gray-800 dark:text-gray-400">
                    Contact changes require your current
                    password and verification of the new
                    contact. You will be required to sign
                    in again after a successful change.
                </div>
            </div>

            {changeType && (
                <ContactChangeModal
                    key={changeType}
                    type={changeType}
                    currentContact={
                        changeType === "PHONE"
                            ? user.phoneNumber
                            : user.email
                    }
                    onClose={() =>
                        setChangeType(null)
                    }
                    onSuccess={handleSuccess}
                />
            )}
        </>
    );
}