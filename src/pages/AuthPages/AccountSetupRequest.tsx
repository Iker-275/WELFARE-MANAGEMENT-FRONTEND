import {
  useState,
  type FormEvent,
} from "react";

import {
  Link,
  useNavigate,
} from "react-router-dom";

import AuthFlowLayout from "../../components/auth/AuthFlowLayout";
import Input from "../../components/form/input/InputField";
import Label from "../../components/form/Label";
import Button from "../../components/ui/button/Button";

import { useAuth } from "../../hooks/useAuth";

import {
  normalizeAuthEmail,
  validateAuthEmail,
} from "../../utils/authValidation";

import type {
  AccountSetupLocationState,
} from "../../types/AuthTypes";

export default function AccountSetupRequest() {
  const navigate = useNavigate();

  const {
    requestAccountSetup,
    loading,
    setMessage,
  } = useAuth();

  const [email, setEmail] = useState("");

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();

    if (loading) {
      return;
    }

    const normalizedEmail =
      normalizeAuthEmail(email);

    const validationError =
      validateAuthEmail(normalizedEmail);

    if (validationError) {
      setMessage(validationError, "error");
      return;
    }

    const success = await requestAccountSetup({
      email: normalizedEmail,
    });

    if (!success) {
      return;
    }

    const state: AccountSetupLocationState = {
      email: normalizedEmail,
    };

    navigate("/account-setup/complete", {
      state,
    });
  };

  return (
    <AuthFlowLayout
      title="Set Up My Account"
      description="If your account was created by your association or organization, enter your registered email address to establish your password and activate your access."
    >
      <form
        onSubmit={handleSubmit}
        className="space-y-5"
      >
        <div>
          <Label>Registered Email Address</Label>

          <Input
            type="email"
            placeholder="Enter your registered email"
            value={email}
            onChange={(event) =>
              setEmail(event.target.value)
            }
            disabled={loading}
          />
        </div>

        <div className="rounded-lg border border-gray-200 bg-gray-50 p-4 dark:border-gray-800 dark:bg-white/5">
          <p className="text-sm leading-6 text-gray-600 dark:text-gray-400">
            If your account is eligible for setup,
            a verification code will be sent to
            your registered email address.
          </p>
        </div>

        <Button
          className="w-full"
          disabled={loading || !email.trim()}
        >
          {loading
            ? "Requesting Verification Code..."
            : "Send Verification Code"}
        </Button>
      </form>

      <div className="mt-6 space-y-3 text-center text-sm text-gray-500 dark:text-gray-400">
        <p>
          Already established your password?{" "}
          <Link
            to="/signin"
            onClick={() => setMessage("")}
            className="font-medium text-brand-500 hover:text-brand-600"
          >
            Sign In
          </Link>
        </p>

        <p>
          Forgotten your password?{" "}
          <Link
            to="/forgot-password"
            onClick={() => setMessage("")}
            className="font-medium text-brand-500 hover:text-brand-600"
          >
            Reset Password
          </Link>
        </p>
      </div>
    </AuthFlowLayout>
  );
}