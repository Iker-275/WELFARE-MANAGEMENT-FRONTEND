// import AlertMessage from "../../components/customComponents/AlertMessage";
// import {
//   useLocation,
//   useNavigate,
// } from "react-router-dom";
// import { useState } from "react";

// import Input from "../../components/form/input/InputField";
// import Button from "../../components/ui/button/Button";
// import Label from "../../components/form/Label";

// import { useAuth } from "../../hooks/useAuth";
// import { OtpChannel } from "../../types/AuthTypes";

// interface ResetPasswordLocationState {
//   identifier?: string;
//   otpChannel?: OtpChannel;
// }

// export default function ResetPassword() {
//   const nav = useNavigate();
//   const location = useLocation();

//   const state =
//     location.state as
//       | ResetPasswordLocationState
//       | null;

//   const identifier = state?.identifier;
//   const otpChannel = state?.otpChannel;

//   const {
//     resetPassword,
//     loading,
//     message,
//     messageType,
//     setMessage,
//   } = useAuth();

//   const [otp, setOtp] = useState("");
//   const [password, setPassword] =
//     useState("");
//   const [confirmPassword, setConfirmPassword] =
//     useState("");

//   const handleSubmit = async (
//     e: React.FormEvent
//   ) => {
//     e.preventDefault();

//     if (!identifier) {
//       setMessage("Email is missing. Please restart the password reset process.", "error");
//       return;
//     }

//     if (!otp || otp.length !== 6) {
//       setMessage("Enter the valid 6-digit OTP.", "error");
//       return;
//     }

//     if (!password || !confirmPassword) {
//       setMessage("Password fields are required.", "error");
//       return;
//     }

//     if (password !== confirmPassword) {
//       setMessage("Passwords do not match.", "error");
//       return;
//     }

//     const success =
//       await resetPassword({
//         identifier,
//         otp,
//         newPassword: password,
//         confirmPassword,
//       });

//     if (success) {
//       setMessage("Password reset successful. Redirecting...", "success");

//       setTimeout(() => {
//         nav("/signin");
//       }, 1500);

//       return;
//     }

//     setMessage("Password reset failed. Check the OTP or try again.", "error");
//   };

//   if (!identifier) {
//     return (
//       <div className="mt-10 text-center text-red-500">
//         Missing email. Please restart the password
//         reset process.
//       </div>
//     );
//   }

//   const channelLabel =
//     otpChannel === "SMS"
//       ? "SMS"
//       : "email";

//   return (
//     <div className="flex min-h-screen flex-col items-center justify-center px-4">
//       <h2 className="mb-4 text-xl font-semibold">
//         Reset Password
//       </h2>

//       <AlertMessage
//     message={message}
//     type={messageType}
//     onDismiss={() => setMessage("")}
//     className="mb-4"
// />

//       <div className="mb-4 text-center text-sm text-gray-500">
//         Enter the 6-digit OTP sent via{" "}
//         <span className="font-medium">
//           {channelLabel}
//         </span>
//         .
//       </div>

//       <form
//         onSubmit={handleSubmit}
//         className="w-full max-w-sm space-y-4"
//       >
//         <div>
//           <Label>Email</Label>

//           <Input
//             value={identifier}
//             disabled
//           />
//         </div>

//         <div>
//           <Label>OTP</Label>

//           <Input
//             type="text"
//             placeholder="Enter 6-digit OTP"
//             value={otp}
//             onChange={(e) =>
//               setOtp(
//                 e.target.value
//                   .replace(/\D/g, "")
//                   .slice(0, 6)
//               )
//             }
//             disabled={loading}
//           />
//         </div>

//         <div>
//           <Label>New Password</Label>

//           <Input
//             type="password"
//             placeholder="Enter new password"
//             value={password}
//             onChange={(e) =>
//               setPassword(e.target.value)
//             }
//             disabled={loading}
//           />
//         </div>

//         <div>
//           <Label>Confirm Password</Label>

//           <Input
//             type="password"
//             placeholder="Confirm password"
//             value={confirmPassword}
//             onChange={(e) =>
//               setConfirmPassword(
//                 e.target.value
//               )
//             }
//             disabled={loading}
//           />
//         </div>

//         <Button
//           className="w-full"
//           disabled={
//             loading ||
//             otp.length !== 6
//           }
//         >
//           {loading
//             ? "Resetting..."
//             : "Reset Password"}
//         </Button>
//       </form>
//     </div>
//   );
// }


import {
    useState,
    type FormEvent,
} from "react";

import {
    Navigate,
    useLocation,
    useNavigate,
} from "react-router-dom";

import {
    Eye,
    EyeOff,
} from "lucide-react";

import AuthFlowLayout from "../../components/auth/AuthFlowLayout";

import Input from "../../components/form/input/InputField";
import Button from "../../components/ui/button/Button";
import Label from "../../components/form/Label";

import { useAuth } from "../../hooks/useAuth";

import type {
    ResetPasswordLocationState,
} from "../../types/AuthTypes";

import {
    normalizeAuthEmail,
    normalizeAuthOtp,
    validateAuthEmail,
    validateAuthOtp,
    validatePasswordConfirmation,
} from "../../utils/authValidation";

export default function ResetPassword() {

    const navigate = useNavigate();

    const location = useLocation();

    const state =
        location.state as
            | ResetPasswordLocationState
            | null;

    const identifier =
        normalizeAuthEmail(
            typeof state?.identifier === "string"
                ? state.identifier
                : "",
        );

    const otpChannel = state?.otpChannel;

    const {
        forgotPassword,
        resetPassword,
        loading,
        setMessage,
    } = useAuth();

    const [otp, setOtp] =
        useState("");

    const [password, setPassword] =
        useState("");

    const [
        confirmPassword,
        setConfirmPassword,
    ] = useState("");

    const [
        showPassword,
        setShowPassword,
    ] = useState(false);

    const [
        showConfirmPassword,
        setShowConfirmPassword,
    ] = useState(false);

    const passwordsMatch =
        password.length > 0 &&
        password === confirmPassword;

    const passwordsDoNotMatch =
        confirmPassword.length > 0 &&
        password !== confirmPassword;

    // ==================================================
    // VALIDATE NAVIGATION STATE
    // ==================================================

    if (
        validateAuthEmail(identifier) ||
        !otpChannel ||
        !["EMAIL", "SMS", "WHATSAPP"].includes(
            otpChannel,
        )
    ) {
        return (
            <Navigate
                to="/forgot-password"
                replace
            />
        );
    }

    const channelLabel =
        otpChannel === "SMS"
            ? "SMS"
            : otpChannel === "WHATSAPP"
                ? "WhatsApp"
                : "email";

    // ==================================================
    // RESET PASSWORD
    // ==================================================

    const handleSubmit = async (
        event: FormEvent<HTMLFormElement>,
    ) => {

        event.preventDefault();

        if (loading) {
            return;
        }

        const validationError =
            validateAuthOtp(otp) ||
            validatePasswordConfirmation(
                password,
                confirmPassword,
            );

        if (validationError) {
            setMessage(
                validationError,
                "error",
            );

            return;
        }

        const success =
            await resetPassword({
                identifier,
                otp,
                newPassword: password,
                confirmPassword,
            });

        if (!success) {
            return;
        }

        setOtp("");

        setPassword("");

        setConfirmPassword("");

        navigate("/signin", {
            replace: true,
        });
    };

    // ==================================================
    // RESEND PASSWORD RESET OTP
    // ==================================================

    const handleResend = async () => {

        if (loading) {
            return;
        }

        const success =
            await forgotPassword({
                identifier,
                otpChannel,
            });

        if (success) {
            setOtp("");
        }
    };

    // ==================================================
    // RENDER
    // ==================================================

    return (
        <AuthFlowLayout
            title="Reset Password"
            description={`Enter the verification code sent via ${channelLabel} and establish your new password.`}
            backTo="/forgot-password"
            backLabel="Back to Password Recovery"
        >

            <form
                onSubmit={handleSubmit}
                className="space-y-5"
            >

                <div>
                    <Label>
                        Registered Email Address
                    </Label>

                    <Input
                        type="email"
                        value={identifier}
                        disabled
                    />
                </div>

                <div>
                    <Label>
                        Verification Code
                    </Label>

                    <Input
                        type="text"
                        placeholder="Enter the 6-digit code"
                        value={otp}
                        onChange={(event) =>
                            setOtp(
                                normalizeAuthOtp(
                                    event.target.value,
                                ),
                            )
                        }
                        disabled={loading}
                    />
                </div>

                <div>
                    <Label>
                        New Password
                    </Label>

                    <div className="relative">

                        <Input
                            type={
                                showPassword
                                    ? "text"
                                    : "password"
                            }
                            placeholder="Enter your new password"
                            value={password}
                            onChange={(event) =>
                                setPassword(
                                    event.target.value,
                                )
                            }
                            disabled={loading}
                        />

                        <button
                            type="button"
                            disabled={loading}
                            onClick={() =>
                                setShowPassword(
                                    (previous) =>
                                        !previous,
                                )
                            }
                            aria-label={
                                showPassword
                                    ? "Hide password"
                                    : "Show password"
                            }
                            aria-pressed={showPassword}
                            className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-600 dark:text-gray-300"
                        >
                            {showPassword
                                ? <Eye size={20} />
                                : <EyeOff size={20} />}
                        </button>

                    </div>
                </div>

                <div>
                    <Label>
                        Confirm Password
                    </Label>

                    <div className="relative">

                        <Input
                            type={
                                showConfirmPassword
                                    ? "text"
                                    : "password"
                            }
                            placeholder="Confirm your new password"
                            value={confirmPassword}
                            onChange={(event) =>
                                setConfirmPassword(
                                    event.target.value,
                                )
                            }
                            disabled={loading}
                        />

                        <button
                            type="button"
                            disabled={loading}
                            onClick={() =>
                                setShowConfirmPassword(
                                    (previous) =>
                                        !previous,
                                )
                            }
                            aria-label={
                                showConfirmPassword
                                    ? "Hide confirm password"
                                    : "Show confirm password"
                            }
                            aria-pressed={
                                showConfirmPassword
                            }
                            className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-600 dark:text-gray-300"
                        >
                            {showConfirmPassword
                                ? <Eye size={20} />
                                : <EyeOff size={20} />}
                        </button>

                    </div>

                    {passwordsDoNotMatch && (
                        <p
                            role="status"
                            className="mt-2 text-xs text-error-500"
                        >
                            Passwords do not match.
                        </p>
                    )}

                    {passwordsMatch && (
                        <p
                            role="status"
                            className="mt-2 text-xs text-success-600"
                        >
                            Passwords match.
                        </p>
                    )}

                </div>

                <Button
                    className="w-full"
                    disabled={
                        loading ||
                        otp.length !== 6 ||
                        !passwordsMatch
                    }
                >
                    {loading
                        ? "Resetting Password..."
                        : "Reset Password"}
                </Button>

            </form>

            <div className="mt-6 text-center">

                <p className="mb-2 text-sm text-gray-500 dark:text-gray-400">
                    Didn't receive the verification code?
                </p>

                <button
                    type="button"
                    disabled={loading}
                    onClick={() => {
                        void handleResend();
                    }}
                    className="text-sm font-medium text-brand-500 hover:text-brand-600 disabled:cursor-not-allowed disabled:opacity-50"
                >
                    Resend Verification Code
                </button>

            </div>

        </AuthFlowLayout>
    );
}