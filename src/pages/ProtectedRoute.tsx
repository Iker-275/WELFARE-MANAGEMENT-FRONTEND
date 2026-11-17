
import {
  Navigate,
  Outlet,
  useLocation,
} from "react-router-dom";

import {
  useEffect,
  useRef,
  useState,
} from "react";

import { useAuth } from "../hooks/useAuth";
import { useUser } from "../hooks/useUser";

// ======================================================
// LOADING SCREEN
// ======================================================

interface LoadingScreenProps {
  message?: string;
}

function LoadingScreen({
  message = "Please wait...",
}: LoadingScreenProps) {
  return (
    <div
      className="
        flex min-h-screen w-full
        flex-col items-center justify-center
        gap-4 bg-white dark:bg-gray-900
      "
      role="status"
      aria-live="polite"
    >
      {/* ANIMATED SPINNER */}
      <div
        className="
          h-12 w-12 animate-spin rounded-full
          border-4 border-gray-200
          border-t-brand-500
          dark:border-gray-700
          dark:border-t-brand-400
        "
        aria-hidden="true"
      />

      <p
        className="
          text-sm font-medium
          text-gray-600 dark:text-gray-400
        "
      >
        {message}
      </p>
    </div>
  );
}

// ======================================================
// PROTECTED ROUTE
// ======================================================

function ProtectedRoute() {
  // ======================================================
  // HOOKS
  // ======================================================

  const { user, authReady } = useAuth();

  const {
    profileCompletion,
    fetchProfileCompletion,
  } = useUser();

  const location = useLocation();

  // ======================================================
  // PROFILE CHECK STATE
  // ======================================================

  const [checkedUserId, setCheckedUserId] =
    useState<string | null>(null);

  const [checkingProfile, setCheckingProfile] =
    useState(false);

  const [profileCheckError, setProfileCheckError] =
    useState(false);

  const inFlightUserId =
    useRef<string | null>(null);

  // ======================================================
  // AUTHENTICATION STATUS
  // ======================================================

  /*
   * AuthContext is responsible for:
   *
   * - Restoring authentication.
   * - Refreshing expired access tokens.
   * - Checking tokens every 30 seconds.
   * - Handling refresh-token failures.
   * - Clearing invalid sessions.
   *
   * ProtectedRoute only checks whether authentication
   * restoration has completed and a user exists.
   */

  const isAuthenticated =
    authReady && Boolean(user?.id);

  // ======================================================
  // PROFILE COMPLETION CHECK
  // ======================================================

  useEffect(() => {
    if (!isAuthenticated || !user?.id) {
      return;
    }

    const userId = user.id;

    /*
     * If the profile completion result is already
     * available, no additional API request is needed.
     */
    if (profileCompletion !== null) {
      setCheckedUserId(userId);
      setCheckingProfile(false);
      setProfileCheckError(false);
      return;
    }

    /*
     * Avoid repeating a completed profile check.
     */
    if (checkedUserId === userId) {
      return;
    }

    /*
     * Prevent duplicate requests.
     */
    if (inFlightUserId.current === userId) {
      return;
    }

    let active = true;

    const checkProfile = async () => {
      inFlightUserId.current = userId;

      setCheckingProfile(true);
      setProfileCheckError(false);

      try {
        const result =
          await fetchProfileCompletion(userId);

        if (!active) {
          return;
        }

        /*
         * A false return value indicates the
         * request failed, assuming the context
         * follows the usual Promise<boolean> pattern.
         *
         * An incomplete profile is not an API error.
         */
        if (result?.isComplete === false) {
          setProfileCheckError(true);
        }
      } catch (error) {
        if (active) {
          console.error(
            "Profile completion check failed:",
            error
          );

          setProfileCheckError(true);
        }
      } finally {
        if (inFlightUserId.current === userId) {
          inFlightUserId.current = null;
        }

        if (active) {
          setCheckedUserId(userId);
          setCheckingProfile(false);
        }
      }
    };

    void checkProfile();

    return () => {
      active = false;
    };
  }, [
    isAuthenticated,
    user?.id,
    profileCompletion,
    checkedUserId,
    fetchProfileCompletion,
  ]);

  // ======================================================
  // AUTHENTICATION RESTORATION
  // ======================================================

  if (!authReady) {
    return (
      <LoadingScreen
        message="Restoring your session..."
      />
    );
  }

  // ======================================================
  // NOT AUTHENTICATED
  // ======================================================

  /*
   * Do not check access-token expiration here.
   *
   * AuthContext and Axios handle automatic refresh.
   * If the refresh session is rejected, AuthContext
   * clears the user and this route redirects.
   */

  if (!user) {
    return (
      <Navigate
        to="/signin"
        replace
        state={{
          from: location,
        }}
      />
    );
  }

  // ======================================================
  // PROFILE CHECK STATUS
  // ======================================================

  const profileAlreadyLoaded =
    profileCompletion !== null;

  const profileCheckFinished =
    checkedUserId === user.id;

  /*
   * Show the spinner while profile verification
   * is pending.
   *
   * Once the request settles, checkedUserId is
   * updated even if the API request fails.
   *
   * This prevents permanent loading caused by
   * profileCompletion remaining null.
   */

  const shouldWaitForProfile =
    checkingProfile ||
    (!profileAlreadyLoaded && !profileCheckFinished);

  if (shouldWaitForProfile) {
    return (
      <LoadingScreen
        message="Checking your profile..."
      />
    );
  }

  // ======================================================
  // PROFILE INCOMPLETE
  // ======================================================

  /*
   * Profile enforcement is currently disabled.
   *
   * When enabled:
   *
   * - Redirect only when the profile check succeeded.
   * - Do not confuse an incomplete profile with
   *   a failed API request.
   * - Allow access to /profile so the member can
   *   complete their information.
   */

  // if (
  //   false &&
  //   !profileCheckError &&
  //   profileCompletion !== null &&
  //   !profileCompletion?.isComplete &&
  //   location.pathname !== "/profile"
  // ) {
  //   return (
  //     <Navigate
  //       to="/profile"
  //       replace
  //       state={{
  //         required: true,
  //       }}
  //     />
  //   );
  // }

  // ======================================================
  // ACCESS GRANTED
  // ======================================================

  return <Outlet />;
}

export default ProtectedRoute;
