import {
    useEffect,
    useState,
} from "react";

import {
    useNavigate,
} from "react-router-dom";

import AlertMessage from "../../components/customComponents/AlertMessage";

import MemberProfileForm from "../../components/customforms/member/MemberProfileForm";

import MemberSelfMembershipCard from "../../components/customforms/member/MemberSelfMembershipCard";
import {
    useAuth,
} from "../../hooks/useAuth";

import {
    useMember,
} from "../../hooks/useMember";

import type {
    UpdateMemberSelfProfileDto,
} from "../../types/MemberSelfProfileType";

// ======================================================
// PAGE
// ======================================================

const UpdateMyProfile = () => {
    const navigate = useNavigate();

    const { user } = useAuth();

    const {
        selectedMember,
        loading,
        message,
        fetchMemberByUserId,
        updateMemberProfile,
        clearMessage,
    } = useMember();

    const [pageLoading, setPageLoading] =
        useState(true);

    const [error, setError] =
        useState("");

    // ==================================================
    // LOAD OWN PROFILE
    // ==================================================

    useEffect(() => {
        let cancelled = false;

        const loadMember = async () => {
            if (!user?.id) {
                setError(
                    "Authenticated user could not be identified.",
                );

                setPageLoading(false);

                return;
            }

            setPageLoading(true);

            setError("");

            try {
                const member =
                    await fetchMemberByUserId(
                        user.id,
                    );

                if (
                    !cancelled &&
                    !member
                ) {
                    setError(
                        "Your member profile could not be found.",
                    );
                }
            } catch (error) {
                if (!cancelled) {
                    setError(
                        error instanceof Error
                            ? error.message
                            : "Unable to load your profile.",
                    );
                }
            } finally {
                if (!cancelled) {
                    setPageLoading(false);
                }
            }
        };

        void loadMember();

        return () => {
            cancelled = true;
        };
    }, [
        user?.id,
        fetchMemberByUserId,
    ]);

    // ==================================================
    // SAVE PROFILE
    // ==================================================

    const handleSubmit = async (
        payload: UpdateMemberSelfProfileDto,
    ): Promise<boolean> => {
        if (
            !selectedMember ||
            selectedMember.userId !== user?.id
        ) {
            setError(
                "Your member profile could not be identified.",
            );

            return false;
        }

        setError("");

        clearMessage();

        const success =
            await updateMemberProfile(
                selectedMember.id,

                payload,
            );

        if (!success) {
            setError(
                "Failed to update your profile.",
            );

            return false;
        }

        navigate("/profile");

        return true;
    };

    // ==================================================
    // NAVIGATION
    // ==================================================

    const handleCancel = () => {
        navigate("/profile");
    };

    // ==================================================
    // LOADING
    // ==================================================

    if (pageLoading) {
        return (
            <div className="flex min-h-[400px] items-center justify-center">
                <p className="text-sm text-gray-500 dark:text-gray-400">
                    Loading your profile...
                </p>
            </div>
        );
    }

    // ==================================================
    // PROFILE NOT FOUND
    // ==================================================

    if (
        !selectedMember ||
        selectedMember.userId !== user?.id
    ) {
        return (
            <div className="rounded-2xl border border-gray-200 bg-white p-8 text-center dark:border-gray-800 dark:bg-white/[0.03]">
                <h2 className="text-lg font-semibold text-gray-800 dark:text-white">
                    Profile Not Found
                </h2>

                <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                    {error ||
                        message ||
                        "Your member profile could not be found."}
                </p>

                <button
                    type="button"
                    onClick={handleCancel}
                    className="mt-5 rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white hover:bg-brand-600"
                >
                    Back to Profile
                </button>
            </div>
        );
    }

    const profile =
        selectedMember.profile;

    // ==================================================
    // RENDER
    // ==================================================

    return (
        <div className="space-y-6">
            {/* Page header */}

            <div>
                <button
                    type="button"
                    onClick={handleCancel}
                    className="mb-2 text-sm font-medium text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
                >
                    {"\u2190"} Back to Profile
                </button>

                <h1 className="text-2xl font-semibold text-gray-800 dark:text-white">
                    Update My Profile
                </h1>

                <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                    Manage your personal information
                    and review your membership details.
                </p>
            </div>

            {error && (
                <AlertMessage
                    message={message || error}
                    type="error"
                />
            )}

            {/* Read-only membership information */}

            <MemberSelfMembershipCard
                member={selectedMember}
            />

            {/* Personal information */}

            <MemberProfileForm
                key={selectedMember.id}
                initialData={{
                    firstName:
                        profile?.firstName ?? "",

                    lastName:
                        profile?.lastName ?? "",

                    otherNames:
                        profile?.otherNames ?? null,

                    gender:
                        profile?.gender ?? null,

                    dateOfBirth:
                        profile?.dateOfBirth ?? null,

                    nationalId:
                        profile?.nationalId ?? null,

                    address:
                        profile?.address ?? null,
                }}
                onSubmit={handleSubmit}
                onCancel={handleCancel}
                loading={loading}
            />
        </div>
    );
};

export default UpdateMyProfile;