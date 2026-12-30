// import AlertMessage from "../../components/customComponents/AlertMessage";
// import {
//   useEffect,
//   useState,
// } from "react";

// import {
//   useLocation,
//   useNavigate,
// } from "react-router-dom";

// import OtpInput from "../../components/customforms/OTPForm";
// import Button from "../../components/ui/button/Button";

// import { useAuth } from "../../hooks/useAuth";

// import {
//   OtpChannel,
// } from "../../types/AuthTypes";

// interface VerifyOtpLocationState {
//   flow: "signup" | "signin";

//   email?: string;

//   identifier?: string;

//   otpChannel?: OtpChannel;
// }

// export default function VerifyOtp() {
//   const nav = useNavigate();
//   const location = useLocation();

//   const {
//     verifyEmail,
//     verifyLogin,
//     loading,
//     message,
//     messageType,
//     setMessage,
//   } = useAuth();

//   const state =
//     location.state as
//       | VerifyOtpLocationState
//       | null;

//   const flow = state?.flow;

//   const email =
//     state?.email;

//   const identifier =
//     state?.identifier;

//   const otpChannel =
//     state?.otpChannel;

//   const [otp, setOtp] =
//     useState("");

//   const [resetKey, setResetKey] =
//     useState(0);

//   /*
//    * ======================================================
//    * CLEAR MESSAGE WHEN USER STARTS TYPING
//    * ======================================================
//    */

//   useEffect(() => {
//     if (otp.length > 0) {
//       setMessage("");
//     }
//   }, [
//     otp,
//     setMessage,
//   ]);

//   /*
//    * ======================================================
//    * VALIDATE ROUTE STATE
//    * ======================================================
//    */

//   useEffect(() => {
//     if (!flow) {
//       setMessage("Authentication session not found. Please try again.", "error");
//     }
//   }, [
//     flow,
//     setMessage,
//   ]);

//   /*
//    * ======================================================
//    * VERIFY
//    * ======================================================
//    */

//   const handleVerify = async () => {
//     /*
//      * SIGN UP
//      */

//     if (flow === "signup") {
//       if (!email) {
//         setMessage("Email not found. Please register again.", "error");
//         return;
//       }

//       if (otp.length !== 6) {
//         setMessage("Please enter the 6-digit OTP code.", "error");
//         return;
//       }

//       const success =
//         await verifyEmail({
//           email,
//           otp,
//         });

//       if (success) {
//         nav("/");
//       } else {
//         resetOtp();
//       }

//       return;
//     }

//     /*
//      * SIGN IN
//      */

//     if (flow === "signin") {
//       if (!identifier) {
//         setMessage("Login identifier not found. Please sign in again.", "error");
//         return;
//       }

//       if (otp.length !== 6) {
//         setMessage("Please enter the 6-digit OTP code.", "error");
//         return;
//       }

//       const success =
//         await verifyLogin({
//           identifier,
//           otp,
//         });

//       if (success) {
//         nav("/");
//       } else {
//         resetOtp();
//       }

//       return;
//     }

//     setMessage("Invalid authentication flow. Please try again.", "error");
//   };

//   /*
//    * ======================================================
//    * RESET OTP
//    * ======================================================
//    */

//   const resetOtp = () => {
//     setOtp("");
//     setResetKey(
//       (previous) =>
//         previous + 1
//     );
//   };

//   /*
//    * ======================================================
//    * INVALID SESSION
//    * ======================================================
//    */

//   if (!flow) {
//     return (
//       <div className="flex min-h-screen items-center justify-center px-4">
//         <div className="text-center">
//           <p className="mb-4 text-red-500">
//             Authentication session not found.
//           </p>

//           <Button
//             onClick={() =>
//               nav("/signin")
//             }
//           >
//             Return to Sign In
//           </Button>
//         </div>
//       </div>
//     );
//   }

//   /*
//    * ======================================================
//    * DISPLAY TARGET
//    * ======================================================
//    */

//   const verificationTarget =
//     flow === "signup"
//       ? email
//       : identifier;

//   const channelLabel =
//     otpChannel === "SMS"
//       ? "SMS"
//       : otpChannel === "WHATSAPP"
//       ? "WhatsApp"
//       : "email";

//   /*
//    * ======================================================
//    * UI
//    * ======================================================
//    */

//   return (
//     <div className="flex min-h-screen flex-col items-center justify-center gap-6 px-4">

//       <div className="w-full max-w-md text-center">

//         <h2 className="mb-2 text-xl font-semibold">
//           Verify your account
//         </h2>

//         <p className="text-sm text-gray-500">
//           Enter the 6-digit verification code
//           sent via{" "}
//           <b>{channelLabel}</b>{" "}
//           to{" "}
//           <b>{verificationTarget}</b>
//         </p>

//       </div>

//       {/* MESSAGE */}

//       <AlertMessage
//     message={message}
//     type={messageType}
//     onDismiss={() => setMessage("")}
//     className="mb-4"
// />

//       {/* OTP */}

//       <OtpInput
//         onChange={setOtp}
//         resetKey={resetKey}
//       />

//       {/* VERIFY */}

//       <Button
//         onClick={handleVerify}
//         disabled={
//           loading ||
//           otp.length !== 6
//         }
//         className="w-64"
//       >
//         {loading
//           ? "Verifying..."
//           : "Verify OTP"}
//       </Button>

//     </div>
//   );
// }

import { useState } from "react";

import {
    Navigate,
    useLocation,
    useNavigate,
} from "react-router-dom";

import AuthFlowLayout from "../../components/auth/AuthFlowLayout";

import OtpInput from "../../components/customforms/OTPForm";

import Button from "../../components/ui/button/Button";

import { useAuth } from "../../hooks/useAuth";

import type {
    VerifyOtpLocationState,
} from "../../types/AuthTypes";

import {
    validateAuthOtp,
} from "../../utils/authValidation";

export default function VerifyOtp() {

    const navigate = useNavigate();

    const location = useLocation();

    const {
        verifyEmail,
        verifyLogin,
        loading,
        setMessage,
    } = useAuth();

    const state =
        location.state as
            | VerifyOtpLocationState
            | null;

    const [otp, setOtp] =
        useState("");

    const [resetKey, setResetKey] =
        useState(0);

    // ==================================================
    // VALIDATE AUTHENTICATION FLOW
    // ==================================================

    if (
        !state ||
        !["signup", "signin"].includes(
            state.flow,
        )
    ) {
        return (
            <Navigate
                to="/signin"
                replace
            />
        );
    }

    const flow = state.flow;

    const verificationTarget =
        flow === "signup"
            ? state.email
            : state.identifier;

    if (
        typeof verificationTarget !== "string" ||
        !verificationTarget.trim()
    ) {
        return (
            <Navigate
                to={
                    flow === "signup"
                        ? "/signup"
                        : "/signin"
                }
                replace
            />
        );
    }

    const channelLabel =
        state.otpChannel === "SMS"
            ? "SMS"
            : state.otpChannel === "WHATSAPP"
                ? "WhatsApp"
                : "email";

    // ==================================================
    // RESET OTP INPUT
    // ==================================================

    const resetOtp = () => {

        setOtp("");

        setResetKey(
            (previous) => previous + 1,
        );
    };

    // ==================================================
    // VERIFY OTP
    // ==================================================

    const handleVerify = async () => {

        if (loading) {
            return;
        }

        const validationError =
            validateAuthOtp(otp);

        if (validationError) {

            setMessage(
                validationError,
                "error",
            );

            return;
        }

        // ==============================================
        // REGISTRATION EMAIL VERIFICATION
        // ==============================================

        if (state.flow === "signup") {

            const success =
                await verifyEmail({
                    email: state.email,
                    otp,
                });

            if (!success) {
                resetOtp();

                return;
            }

            // Email verification does not issue
            // an authenticated session.

            navigate("/signin", {
                replace: true,
            });

            return;
        }

        // ==============================================
        // LOGIN OTP VERIFICATION
        // ==============================================

        const success =
            await verifyLogin({
                identifier: state.identifier,
                otp,
            });

        if (!success) {
            resetOtp();

            return;
        }

        navigate("/", {
            replace: true,
        });
    };

    // ==================================================
    // RENDER
    // ==================================================

    return (
        <AuthFlowLayout
            title={
                flow === "signup"
                    ? "Verify Your Account"
                    : "Verify Your Sign In"
            }
            description={`Enter the 6-digit verification code sent via ${channelLabel} to ${verificationTarget}.`}
            backTo={
                flow === "signup"
                    ? "/signup"
                    : "/signin"
            }
            backLabel={
                flow === "signup"
                    ? "Back to Registration"
                    : "Back to Sign In"
            }
        >

            <div className="space-y-6">

                <div className="flex justify-center">

                    <OtpInput
                        onChange={setOtp}
                        resetKey={resetKey}
                    />

                </div>

                <Button
                    className="w-full"
                    disabled={
                        loading ||
                        otp.length !== 6
                    }
                    onClick={() => {
                        void handleVerify();
                    }}
                >
                    {loading
                        ? "Verifying..."
                        : "Verify Code"}
                </Button>

                <div className="rounded-lg bg-gray-50 p-4 dark:bg-white/5">

                    <p className="text-sm leading-6 text-gray-500 dark:text-gray-400">

                        {flow === "signup"
                            ? "Once your account is verified, you can sign in using your registered credentials."
                            : "This additional verification step helps protect your account from unauthorized access."}

                    </p>

                </div>

                <div className="text-center">

                    <p className="mb-2 text-sm text-gray-500 dark:text-gray-400">
                        Didn't receive your verification code?
                    </p>

                    <button
                        type="button"
                        disabled={loading}
                        onClick={() => {

                            setMessage("");

                            navigate(
                                flow === "signup"
                                    ? "/signup"
                                    : "/signin",
                                {
                                    replace: true,
                                },
                            );
                        }}
                        className="text-sm font-medium text-brand-500 hover:text-brand-600 disabled:opacity-50"
                    >
                        Restart Verification
                    </button>

                </div>

            </div>

        </AuthFlowLayout>
    );
}