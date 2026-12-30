import {
  useState,
  type FormEvent,
} from "react";

import {
  Navigate,
  useLocation,
  useNavigate,
} from "react-router-dom";

import { Eye, EyeOff } from "lucide-react";

import AuthFlowLayout from "../../components/auth/AuthFlowLayout";
import Input from "../../components/form/input/InputField";
import Label from "../../components/form/Label";
import Button from "../../components/ui/button/Button";

import { useAuth } from "../../hooks/useAuth";

import type {
  AccountSetupLocationState,
} from "../../types/AuthTypes";

import {
  normalizeAuthEmail,
  normalizeAuthOtp,
  validateAuthEmail,
  validateAuthOtp,
  validatePasswordConfirmation,
} from "../../utils/authValidation";

export default function AccountSetupComplete() {
  const navigate = useNavigate();
  const location = useLocation();

  const state =
    location.state as
      | AccountSetupLocationState
      | null;

  const email = normalizeAuthEmail(
    typeof state?.email === "string"
      ? state.email
      : "",
  );

  const {
    requestAccountSetup,
    completeAccountSetup,
    loading,
    setMessage,
  } = useAuth();

  const [otp, setOtp] = useState("");

  const [password, setPassword] =
    useState("");

  const [confirmPassword, setConfirmPassword] =
    useState("");

  const [showPassword, setShowPassword] =
    useState(false);

  const [
    showConfirmPassword,
    setShowConfirmPassword,
  ] = useState(false);

  const passwordsDoNotMatch =
    confirmPassword.length > 0 &&
    password !== confirmPassword;

  const passwordsMatch =
    password.length > 0 &&
    password === confirmPassword;

  // ======================================================
  // INVALID NAVIGATION STATE
  // ======================================================

  if (validateAuthEmail(email)) {
    return (
      <Navigate
        to="/account-setup"
        replace
      />
    );
  }

  // ======================================================
  // COMPLETE ACCOUNT SETUP
  // ======================================================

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
      setMessage(validationError, "error");
      return;
    }

    const success =
      await completeAccountSetup({
        email,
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

  // ======================================================
  // RESEND ACCOUNT SETUP OTP
  // ======================================================

  const handleResend = async () => {
    if (loading) {
      return;
    }

    const success =
      await requestAccountSetup({
        email,
      });

    if (success) {
      setOtp("");
    }
  };

  // ======================================================
  // RENDER
  // ======================================================

  return (
    <AuthFlowLayout
      title="Complete Account Setup"
      description="Enter the verification code sent to your registered email address and create your account password."
      backTo="/account-setup"
      backLabel="Change Email Address"
    >
      <form
        onSubmit={handleSubmit}
        className="space-y-5"
      >
        <div>
          <Label>Registered Email Address</Label>

          <Input
            type="email"
            value={email}
            disabled
          />
        </div>

        <div>
          <Label>Verification Code</Label>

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
          <Label>New Password</Label>

          <div className="relative">
            <Input
              type={
                showPassword
                  ? "text"
                  : "password"
              }
              placeholder="Create your password"
              value={password}
              onChange={(event) =>
                setPassword(event.target.value)
              }
              disabled={loading}
            />

            <button
              type="button"
              onClick={() =>
                setShowPassword(
                  (previous) => !previous,
                )
              }
              disabled={loading}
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
          <Label>Confirm Password</Label>

          <div className="relative">
            <Input
              type={
                showConfirmPassword
                  ? "text"
                  : "password"
              }
              placeholder="Confirm your password"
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
              onClick={() =>
                setShowConfirmPassword(
                  (previous) => !previous,
                )
              }
              disabled={loading}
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
            ? "Completing Account Setup..."
            : "Complete Account Setup"}
        </Button>
      </form>

      <div className="mt-6 text-center">
        <p className="mb-2 text-sm text-gray-500 dark:text-gray-400">
          Didn't receive the verification code?
        </p>

        <button
          type="button"
          onClick={() => {
            void handleResend();
          }}
          disabled={loading}
          className="text-sm font-medium text-brand-500 hover:text-brand-600 disabled:cursor-not-allowed disabled:opacity-50"
        >
          Resend Verification Code
        </button>
      </div>

      <div className="mt-6 rounded-lg bg-gray-50 p-4 dark:bg-white/5">
        <p className="text-xs leading-5 text-gray-500 dark:text-gray-400">
          After completing account setup, you
          will be required to sign in using your
          new password and complete the normal
          login verification process.
        </p>
      </div>
    </AuthFlowLayout>
  );
}