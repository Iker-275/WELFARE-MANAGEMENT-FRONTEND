// import {
//   useState,
// } from "react";

// import {
//   useNavigate,
// } from "react-router";

// import MemberForm from "../../components/customforms/member/MemberForm";

// import {
//   useMember,
// } from "../../hooks/useMember";

// import type {
//   CreateMemberDto,
// } from "../../types/MemberType";


// const CreateMember = () => {

//   const navigate =
//     useNavigate();

//   const {
//     createMember,
//     loading,
//     message,
//     clearMessage,
//   } = useMember();

//   const [
//     error,
//     setError,
//   ] = useState("");


// //   const handleSubmit = async (
// //     payload: CreateMemberDto
// //   ) => {

// //     setError("");
// //     clearMessage();

// //     const success =
// //       await createMember(payload);

// //     if (!success) {

// //       setError(
// //         message ||
// //         "Failed to create member."
// //       );

// //       return;
// //     }

// //     navigate(
// //       "/members"
// //     );
// //   };

// const handleSubmit = async (
//   payload: CreateMemberDto
// ): Promise<boolean> => {

//   setError("");
//   clearMessage();

//   const success =
//     await createMember(payload);

//   if (!success) {
//     return false;
//   }

//   navigate("/members");

//   return true;
// };

//   const handleCancel = () => {

//     navigate(
//       "/members"
//     );
//   };


//   return (
//     <div
//       className="
//         space-y-6
//       "
//     >

//       {/* Page Header */}

//       <div>

//         <button
//           type="button"
//           onClick={handleCancel}
//           className="
//             mb-2
//             text-sm
//             font-medium
//             text-gray-500
//             hover:text-gray-700
//             dark:text-gray-400
//             dark:hover:text-gray-200
//           "
//         >
//           ← Back to Members
//         </button>

//         <h1
//           className="
//             text-2xl
//             font-semibold
//             text-gray-800
//             dark:text-white
//           "
//         >
//           Create Member
//         </h1>

//         <p
//           className="
//             mt-1
//             text-sm
//             text-gray-500
//             dark:text-gray-400
//           "
//         >
//           Create a new welfare member and assign their membership region.
//         </p>

//       </div>


//       {/* Error */}

//       {error && (

//         <div
//           className="
//             rounded-lg
//             border
//             border-red-200
//             bg-red-50
//             px-4
//             py-3
//             text-sm
//             text-red-700
//             dark:border-red-900/40
//             dark:bg-red-900/10
//             dark:text-red-400
//           "
//         >
//           {error}
//         </div>

//       )}


//       {/* Form */}

//       <MemberForm
//         mode="create"
//         onSubmit={handleSubmit}
//         onCancel={handleCancel}
//         loading={loading}
//       />

//     </div>
//   );
// };


// export default CreateMember;

import {
    useState,
} from "react";

import {
    useNavigate,
} from "react-router";

import MemberForm from
    "../../components/customforms/member/MemberForm";

import MemberManagementForm from "../../components/customforms/MemberManagementForm";
   

import PageMeta from
    "../../components/common/PageMeta";

import {
    useMember,
} from "../../hooks/useMember";

import memberManagementService from
    "../../api/MemberManagementApi";

import {
    getMemberManagementError,
} from "../../utils/memberManagementError";

import type {
    CreateMemberDto,
} from "../../types/MemberType";

import type {
    CreateMemberAccountDto,
} from "../../types/MemberManagementType";


type CreationMode =
    | "NEW_ACCOUNT"
    | "EXISTING_ACCOUNT";


export default function CreateMember() {
    const navigate =
        useNavigate();

    const {
        createMember,

        loading: existingLoading,

        message,

        clearMessage,
    } = useMember();

    const [mode, setMode] =
        useState<CreationMode>(
            "NEW_ACCOUNT",
        );

    const [submitting, setSubmitting] =
        useState(false);

    const [error, setError] =
        useState("");

    const loading =
        submitting ||
        existingLoading;


    // ==================================================
    // CREATE NEW ACCOUNT
    // ==================================================

    const handleCreateAccount = async (
        payload: CreateMemberAccountDto,
    ): Promise<boolean> => {
        setError("");
        setSubmitting(true);

        try {
            const response =
                await memberManagementService
                    .createAccount(payload);

            if (!response.success) {
                setError(
                    response.message ||
                    "Failed to create member account.",
                );

                return false;
            }

            const memberId =
                response.data?.member?.id;

            navigate(
                memberId
                    ? `/members/${memberId}`
                    : "/members",
            );

            return true;
        } catch (requestError) {
            setError(
                getMemberManagementError(
                    requestError,
                    "Failed to create member account.",
                ),
            );

            return false;
        } finally {
            setSubmitting(false);
        }
    };


    // ==================================================
    // REGISTER EXISTING USER
    // ==================================================

    const handleExistingAccount = async (
        payload: CreateMemberDto,
    ): Promise<boolean> => {
        setError("");
        clearMessage();

        try {
            const success =
                await createMember(payload);

            if (!success) {
                return false;
            }

            navigate("/members");

            return true;
        } catch (requestError) {
            setError(
                getMemberManagementError(
                    requestError,
                    "Failed to register member.",
                ),
            );

            return false;
        }
    };


    // ==================================================
    // CHANGE MODE
    // ==================================================

    const changeMode = (
        nextMode: CreationMode,
    ) => {
        if (loading) {
            return;
        }

        setError("");
        clearMessage();
        setMode(nextMode);
    };


    const handleCancel = () => {
        navigate("/members");
    };


    return (
        <>
            <PageMeta
                title="Create Member"
                description="Create a welfare member account"
            />

            <div className="space-y-6">

                <div>
                    <button
                        type="button"
                        onClick={handleCancel}
                        disabled={loading}
                        className="
                            mb-2 text-sm font-medium
                            text-gray-500 hover:text-gray-700
                            dark:text-gray-400
                        "
                    >
                        ← Back to Members
                    </button>

                    <h1 className="
                        text-2xl font-semibold
                        text-gray-800 dark:text-white
                    ">
                        Create Member
                    </h1>

                    <p className="
                        mt-1 text-sm text-gray-500
                        dark:text-gray-400
                    ">
                        Create a new member account or register
                        an existing user as a welfare member.
                    </p>
                </div>


                {/* Creation mode */}

                <div className="
                    grid grid-cols-1 gap-3
                    sm:grid-cols-2
                ">
                    {[
                        {
                            value: "NEW_ACCOUNT" as const,

                            title: "Create new account",

                            description:
                                "Create the user and membership together.",
                        },
                        {
                            value: "EXISTING_ACCOUNT" as const,

                            title: "Use existing account",

                            description:
                                "Register an existing user as a member.",
                        },
                    ].map((option) => (
                        <button
                            key={option.value}
                            type="button"
                            disabled={loading}
                            onClick={() =>
                                changeMode(option.value)
                            }
                            aria-pressed={
                                mode === option.value
                            }
                            className={`
                                rounded-xl border p-4
                                text-left transition
                                ${
                                    mode === option.value
                                        ? "border-brand-500 bg-brand-50 dark:bg-brand-500/10"
                                        : "border-gray-200 bg-white dark:border-gray-800 dark:bg-white/[0.03]"
                                }
                            `}
                        >
                            <p className="
                                font-medium text-gray-800
                                dark:text-gray-200
                            ">
                                {option.title}
                            </p>

                            <p className="
                                mt-1 text-xs text-gray-500
                                dark:text-gray-400
                            ">
                                {option.description}
                            </p>
                        </button>
                    ))}
                </div>


                {/* Error feedback */}

                {(error ||
                    (
                        mode === "EXISTING_ACCOUNT" &&
                        message
                    )) && (
                    <div
                        role="alert"
                        className="
                            rounded-lg border border-red-200
                            bg-red-50 p-4 text-sm text-red-700
                            dark:border-red-900/40
                            dark:bg-red-900/10
                        "
                    >
                        {error || message}
                    </div>
                )}


                {/* Selected form */}

                {/* Selected form */}

{mode === "NEW_ACCOUNT" ? (
    <MemberManagementForm
        mode="create"
        loading={loading}
        onSubmit={handleCreateAccount}
        onCancel={handleCancel}
    />
) : (
    <MemberForm
        loading={loading}
        onSubmit={handleExistingAccount}
        error={error}
        // onCancel={handleCancel}
    />
)}

            </div>
        </>
    );
}