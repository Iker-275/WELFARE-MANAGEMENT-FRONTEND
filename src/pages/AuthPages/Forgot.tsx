// import AlertMessage from "../../components/customComponents/AlertMessage";
// import { useState } from "react";
// import { useNavigate } from "react-router-dom";

// import Input from "../../components/form/input/InputField";
// import Button from "../../components/ui/button/Button";
// import Label from "../../components/form/Label";
// import OtpChannelDropdown from "../../components/customDropdowns/OtpChannelDropdown";

// import { useAuth } from "../../hooks/useAuth";
// import { OtpChannel } from "../../types/AuthTypes";

// export default function ForgotPassword() {
//   const nav = useNavigate();

//   const {
//     forgotPassword,
//     loading,
//     message,
//     messageType,
//     setMessage,
//   } = useAuth();

//   const [identifier, setIdentifier] = useState("");
//   const [otpChannel, setOtpChannel] =
//     useState<OtpChannel>("EMAIL");

//   const handleSubmit = async (
//     e: React.FormEvent
//   ) => {
//     e.preventDefault();

//     const trimmedIdentifier =
//       identifier.trim();

//     if (!trimmedIdentifier) {
//       setMessage("Email is required.", "error");
//       return;
//     }

//     const success = await forgotPassword({
//       identifier: trimmedIdentifier,
//       otpChannel,
//     });

//     if (success) {
//       setMessage(`OTP sent via ${
//           otpChannel === "EMAIL"
//             ? "email"
//             : "SMS"
//         }.`, "success");

//       nav("/reset-password", {
//         state: {
//           identifier: trimmedIdentifier,
//           otpChannel,
//         },
//       });

//       return;
//     }

//     setMessage("Failed to send reset OTP. Please try again.", "error");
//   };

//   return (
//     <div className="flex min-h-screen flex-col items-center justify-center px-4">
//       <h2 className="mb-4 text-xl font-semibold">
//         Forgot Password
//       </h2>

//       <AlertMessage
//     message={message}
//     type={messageType}
//     onDismiss={() => setMessage("")}
//     className="mb-4"
// />

//       <form
//         onSubmit={handleSubmit}
//         className="w-full max-w-sm space-y-4"
//       >
//         <div>
//           <Label>Email</Label>

//           <Input
//             type="email"
//             placeholder="Enter your email"
//             value={identifier}
//             onChange={(e) =>
//               setIdentifier(e.target.value)
//             }
//             disabled={loading}
//           />
//         </div>

//         <OtpChannelDropdown
//           value={otpChannel}
//           onChange={setOtpChannel}
//           label="Send reset code via"
//           placeholder="Select verification method"
//           required
//           disabled={loading}
//         />

//         <Button
//           className="w-full"
//           disabled={loading}
//         >
//           {loading
//             ? "Sending OTP..."
//             : "Send Reset OTP"}
//         </Button>
//       </form>
//     </div>
//   );
// }


import {
    useState,
    type FormEvent,
} from "react";

import { useNavigate } from "react-router-dom";

import AuthFlowLayout from "../../components/auth/AuthFlowLayout";

import Input from "../../components/form/input/InputField";
import Button from "../../components/ui/button/Button";
import Label from "../../components/form/Label";

import OtpChannelDropdown from "../../components/customDropdowns/OtpChannelDropdown";

import { useAuth } from "../../hooks/useAuth";

import type {
    OtpChannel,
    ResetPasswordLocationState,
} from "../../types/AuthTypes";

import {
    normalizeAuthEmail,
    validateAuthEmail,
} from "../../utils/authValidation";

export default function ForgotPassword() {

    const navigate = useNavigate();

    const {
        forgotPassword,
        loading,
        setMessage,
    } = useAuth();

    const [identifier, setIdentifier] =
        useState("");

    const [otpChannel, setOtpChannel] =
        useState<OtpChannel>("EMAIL");

    // ==================================================
    // REQUEST PASSWORD RESET
    // ==================================================

    const handleSubmit = async (
        event: FormEvent<HTMLFormElement>,
    ) => {

        event.preventDefault();

        if (loading) {
            return;
        }

        const email =
            normalizeAuthEmail(identifier);

        const validationError =
            validateAuthEmail(email);

        if (validationError) {
            setMessage(
                validationError,
                "error",
            );

            return;
        }

        const success =
            await forgotPassword({
                identifier: email,
                otpChannel,
            });

        // Preserve feedback provided by AuthContext.

        if (!success) {
            return;
        }

        const state: ResetPasswordLocationState = {
            identifier: email,
            otpChannel,
        };

        navigate("/reset-password", {
            state,
        });
    };

    // ==================================================
    // RENDER
    // ==================================================

    return (
        <AuthFlowLayout
            title="Forgot Password"
            description="Enter your registered email address and select how you would like to receive your password reset verification code."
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
                        placeholder="Enter your registered email"
                        value={identifier}
                        onChange={(event) =>
                            setIdentifier(
                                event.target.value,
                            )
                        }
                        disabled={loading}
                    />
                </div>

                <OtpChannelDropdown
                    value={otpChannel}
                    onChange={setOtpChannel}
                    label="Send reset code via"
                    placeholder="Select verification method"
                    required
                    disabled={loading}
                />

                <Button
                    className="w-full"
                    disabled={
                        loading ||
                        !identifier.trim()
                    }
                >
                    {loading
                        ? "Requesting Verification Code..."
                        : "Send Verification Code"}
                </Button>

            </form>

            <div className="mt-6 rounded-lg border border-gray-200 bg-gray-50 p-4 dark:border-gray-800 dark:bg-white/5">

                <p className="text-sm leading-6 text-gray-500 dark:text-gray-400">
                    If your account is eligible for
                    password recovery, a verification
                    code will be sent using your
                    selected verification method.
                </p>

            </div>

        </AuthFlowLayout>
    );
}