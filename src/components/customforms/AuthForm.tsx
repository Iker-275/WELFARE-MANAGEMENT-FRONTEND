import AlertMessage from "../customComponents/AlertMessage";

import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";



import { Eye, EyeOff } from "lucide-react";

import Label from "../form/Label";
import Input from "../form/input/InputField";
import Checkbox from "../form/input/Checkbox";
import Button from "../ui/button/Button";

import { useAuth } from "../../hooks/useAuth";

import {
  Gender,
  OtpChannel,
} from "../../types/AuthTypes";

import OtpChannelDropdown from "../customDropdowns/OtpChannelDropdown";

interface Props {
  mode: "signin" | "signup";
}

export default function AuthForm({ mode }: Props) {
  const nav = useNavigate();

  const {
    login,
    register,
    loading,
    message,
    messageType,
    setMessage,
  } = useAuth();

  const isSignup = mode === "signup";

  // ======================================================
  // FORM STATE
  // ======================================================

  const [email, setEmail] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");

  const [gender, setGender] = useState<Gender | "">("");

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [otpChannel, setOtpChannel] =
    useState<OtpChannel>("EMAIL");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] =
    useState(false);

  const [passwordError, setPasswordError] = useState("");
  const [isChecked, setIsChecked] = useState(false);

  // ======================================================
  // PASSWORD HANDLERS
  // ======================================================

  const handlePasswordChange = (value: string) => {
    setPassword(value);
    setPasswordError("");
  };

  const handleConfirmPasswordChange = (value: string) => {
    setConfirmPassword(value);
    setPasswordError("");
  };

  const passwordsDoNotMatch =
    isSignup &&
    confirmPassword.length > 0 &&
    password !== confirmPassword;

  const passwordsMatch =
    isSignup &&
    password.length > 0 &&
    confirmPassword.length > 0 &&
    password === confirmPassword;

  // ======================================================
  // SUBMIT
  // ======================================================

  const handleSubmit = async (
    e: FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();

    setMessage("");
    setPasswordError("");

    if (!email.trim()) {
      setMessage("Email is required.", "error");
      return;
    }

    if (!password) {
      setPasswordError("Password is required.");
      return;
    }

    // ==================================================
    // SIGN UP
    // ==================================================

    if (isSignup) {
      if (!firstName.trim()) {
        setMessage("First name is required.", "error");
        return;
      }

      if (!lastName.trim()) {
        setMessage("Last name is required.", "error");
        return;
      }

      if (!phoneNumber.trim()) {
        setMessage("Phone number is required.", "error");
        return;
      }

      if (!gender) {
        setMessage("Please select your gender.", "error");
        return;
      }

      if (!confirmPassword) {
        setPasswordError("Please confirm your password.");
        return;
      }

      if (password !== confirmPassword) {
        setPasswordError("Passwords do not match.");
        return;
      }

      if (!isChecked) {
        setMessage("Please agree to the Terms & Privacy Policy.", "error");
        return;
      }

      const success = await register({
        email: email.trim(),
        phoneNumber: phoneNumber.trim(),
        password,
        otpChannel,
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        gender,
      });

      if (success) {
        nav("/verify-otp", {
          state: {
            flow: "signup",
            email: email.trim(),
            otpChannel,
          },
        });
      }

      return;
    }

    // ==================================================
    // SIGN IN
    // ==================================================

    const success = await login({
      identifier: email.trim(),
      password,
      otpChannel,
    });

    if (success) {
      nav("/verify-otp", {
        state: {
          flow: "signin",
          identifier: email.trim(),
          otpChannel,
        },
      });
    }
  };

  // ======================================================
  // UI
  // ======================================================

  return (
    <div className="flex flex-col flex-1 w-full overflow-y-auto lg:w-1/2">

      {/* GLOBAL MESSAGE */}
      <AlertMessage
    message={message}
    type={messageType}
    onDismiss={() => setMessage("")}
    className="mb-4"
/>

      {/* LOADING */}
      {loading && (
        <div className="flex justify-center py-6">
          <div className="h-8 w-8 animate-spin rounded-full border-b-2 border-brand-500" />
        </div>
      )}

      <div className="flex flex-col justify-center flex-1 w-full max-w-md mx-auto">

        {/* HEADER */}
        <div className="mb-6">
          <h1 className="mb-2 font-semibold text-title-md">
            {isSignup ? "Sign Up" : "Sign In"}
          </h1>

          <p className="text-sm text-gray-500 dark:text-gray-400">
            {isSignup
              ? "Create your account"
              : "Enter your credentials to continue"}
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="space-y-5">

            {/* ==========================================
                SIGN UP FIELDS
            ========================================== */}

            {isSignup && (
              <>
                {/* FIRST NAME */}
                <div>
                  <Label>First Name</Label>

                  <Input
                    type="text"
                    placeholder="Enter first name"
                    value={firstName}
                    onChange={(e) =>
                      setFirstName(e.target.value)
                    }
                    disabled={loading}
                  />
                </div>

                {/* LAST NAME */}
                <div>
                  <Label>Last Name</Label>

                  <Input
                    type="text"
                    placeholder="Enter last name"
                    value={lastName}
                    onChange={(e) =>
                      setLastName(e.target.value)
                    }
                    disabled={loading}
                  />
                </div>

                {/* PHONE NUMBER */}
                <div>
                  <Label>Phone Number</Label>

                  <Input
                    type="tel"
                    placeholder="Enter phone number"
                    value={phoneNumber}
                    onChange={(e) =>
                      setPhoneNumber(e.target.value)
                    }
                    disabled={loading}
                  />
                </div>

                {/* GENDER */}
                <div>
                  <Label>Gender</Label>

                  <select
                    value={gender}
                    onChange={(e) =>
                      setGender(e.target.value as Gender)
                    }
                    disabled={loading}
                    className="
                      w-full rounded-lg border border-gray-300
                      bg-white px-4 py-2.5 text-sm text-gray-800
                      outline-none transition
                      focus:border-brand-500
                      focus:ring-2 focus:ring-brand-500/20
                      disabled:cursor-not-allowed disabled:opacity-60
                      dark:border-gray-700 dark:bg-gray-dark
                      dark:text-white
                    "
                  >
                    <option value="">Select gender</option>
                    <option value="MALE">Male</option>
                    <option value="FEMALE">Female</option>
                    <option value="OTHER">Other</option>
                  </select>
                </div>
              </>
            )}

            {/* ==========================================
                EMAIL
            ========================================== */}

            <div>
              <Label>Email</Label>

              <Input
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) =>
                  setEmail(e.target.value)
                }
                disabled={loading}
              />
            </div>

            {/* ==========================================
                PASSWORD
            ========================================== */}

            <div>
              <Label>Password</Label>

              <div className="relative">
                <Input
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter password"
                  value={password}
                  onChange={(e) =>
                    handlePasswordChange(e.target.value)
                  }
                  disabled={loading}
                />


                <button
                  type="button"
                  onClick={() => setShowPassword((previous) => !previous)}
                  disabled={loading}
                  className="absolute right-4 top-1/2 z-10 -translate-y-1/2 text-gray-900 transition-colors hover:text-brand-600 dark:text-white dark:hover:text-brand-400"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  aria-pressed={showPassword}
                >
                  {showPassword ? (
                    <Eye size={22} strokeWidth={2.5} />
                  ) : (
                    <EyeOff size={22} strokeWidth={2.5} />
                  )}
                </button>

              </div>
            </div>



            {/* ==========================================
    CONFIRM PASSWORD - SIGN UP ONLY
========================================== */}

            {isSignup && (
              <div>
                <Label>Confirm Password</Label>

                <div className="relative">
                  <Input
                    type={showConfirmPassword ? "text" : "password"}
                    placeholder="Re-enter your password"
                    value={confirmPassword}
                    onChange={(e) =>
                      handleConfirmPasswordChange(e.target.value)
                    }
                    disabled={loading}
                  />

                  {/* INDEPENDENT CONFIRM PASSWORD TOGGLE */}
                  <button
                    type="button"
                    onClick={() =>
                      setShowConfirmPassword((previous) => !previous)
                    }
                    disabled={loading}
                    className="
          absolute right-4 top-1/2 z-10 -translate-y-1/2
          flex items-center justify-center
          text-gray-900 transition-colors
          hover:text-brand-600
          dark:text-white dark:hover:text-brand-400
          disabled:cursor-not-allowed disabled:opacity-60
        "
                    aria-label={
                      showConfirmPassword
                        ? "Hide confirm password"
                        : "Show confirm password"
                    }
                    aria-pressed={showConfirmPassword}
                  >
                    {showConfirmPassword ? (
                      <Eye size={22} strokeWidth={2.5} />
                    ) : (
                      <EyeOff size={22} strokeWidth={2.5} />
                    )}
                  </button>
                </div>

                {/* LIVE PASSWORD VALIDATION */}
                {passwordsDoNotMatch && (
                  <p
                    className="mt-2 text-xs text-error-500"
                    role="status"
                  >
                    Passwords do not match.
                  </p>
                )}

                {passwordsMatch && (
                  <p
                    className="mt-2 text-xs text-success-600 dark:text-success-400"
                    role="status"
                  >
                    Passwords match.
                  </p>
                )}
              </div>
            )}


            {/* PASSWORD ERROR */}
            {passwordError && (
              <p
                className="text-sm text-error-500"
                role="alert"
              >
                {passwordError}
              </p>
            )}

            {/* ==========================================
                OTP CHANNEL
            ========================================== */}

            <OtpChannelDropdown
              value={otpChannel}
              onChange={setOtpChannel}
              label="Send verification code via"
              placeholder="Select verification method"
              required
              disabled={loading}
            />

            {/* ==========================================
                REMEMBER / TERMS
            ========================================== */}

            {!isSignup ? (
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Checkbox
                    checked={isChecked}
                    onChange={setIsChecked}
                    disabled={loading}
                  />

                  <span className="text-sm text-gray-600 dark:text-gray-400">
                    Keep me logged in
                  </span>
                </div>

                <Link
                  to="/forgot-password"
                  className="text-sm text-brand-500 hover:text-brand-600"
                >
                  Forgot password?
                </Link>
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <Checkbox
                  checked={isChecked}
                  onChange={setIsChecked}
                  disabled={loading}
                />

                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Agree to Terms &amp; Privacy Policy
                </p>
              </div>
            )}

            {/* ==========================================
                SUBMIT
            ========================================== */}

            <Button
              variant="outline"
              className="w-full"
              size="sm"
              disabled={
                loading ||
                (isSignup &&
                  (!confirmPassword ||
                    password !== confirmPassword))
              }
            >
              {loading
                ? isSignup
                  ? "Creating Account..."
                  : "Signing In..."
                : isSignup
                  ? "Create Account"
                  : "Sign In"}
            </Button>
          </div>
        </form>

        {/* ==========================================
            SWITCH AUTH MODE
        ========================================== */}

        <div className="mt-6 text-center text-sm">
          {isSignup ? (
            <>
              Already have an account?{" "}
              <Link
                to="/signin"
                className="text-brand-500 hover:text-brand-600"
              >
                Sign In
              </Link>
            </>
          ) : (
            <>
              Don't have an account?{" "}
              <Link
                to="/signup"
                className="text-brand-500 hover:text-brand-600"
              >
                Sign Up
              </Link>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
