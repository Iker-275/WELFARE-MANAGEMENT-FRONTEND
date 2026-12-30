export function normalizeAuthEmail(
  email: string,
): string {
  return email.trim().toLowerCase();
}

export function validateAuthEmail(
  email: string,
): string | null {
  const normalized = normalizeAuthEmail(email);

  if (!normalized) {
    return "Email is required.";
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized)) {
    return "Please enter a valid email address.";
  }

  return null;
}

export function normalizeAuthOtp(
  otp: string,
): string {
  return otp.replace(/\D/g, "").slice(0, 6);
}

export function validateAuthOtp(
  otp: string,
): string | null {
  if (!/^\d{6}$/.test(otp)) {
    return "Please enter the valid 6-digit verification code.";
  }

  return null;
}

export function validatePasswordConfirmation(
  password: string,
  confirmPassword: string,
): string | null {
  if (!password) {
    return "Password is required.";
  }

  if (!confirmPassword) {
    return "Please confirm your password.";
  }

  if (password !== confirmPassword) {
    return "Passwords do not match.";
  }

  return null;
}