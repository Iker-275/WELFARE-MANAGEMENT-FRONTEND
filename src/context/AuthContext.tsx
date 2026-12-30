// import {
//     createContext,
//     useCallback,
//     useEffect,
//     useRef,
//     useState,
//     type ReactNode,
// } from "react";
// import { useOperationMessage } from "../hooks/useOperationMessage";

// import type {
//     FeedbackType,
// } from "../components/customComponents/AlertMessage";
// import {

//     RegisterPayload,

//     VerifyEmailPayload,

//     LoginPayload,

//     VerifyLoginPayload,

//     ForgotPasswordPayload,

//     ResetPasswordPayload,

// } from "../types/AuthTypes";

// import { User } from "../types/UserType";

// import authApi from "../api/AuthApi";

// import {

//     invalidateSession,

//     resetSessionInvalidation,

//     refreshAccessToken,

//     markSessionChanged,

// } from "../api/api";

// import tokenService from "../services/tokenService";

// import authStorage from "../services/authStorage";

// import authToken from "../services/authToken";

// import {

//     getSessionExpiryState,

// } from "../services/sessionExpiryPolicy";

// import {

//     getApiError,

// } from "../utils/apiError";

// import SessionExpiryModal

//     from "../components/auth/SessionExpiryModal";

// const SESSION_CHECK_INTERVAL = 1000;

// // ======================================================
// // CONTEXT TYPES
// // ======================================================

// interface AuthContextType {

//     user: User | null;

//     loading: boolean;

//     authReady: boolean;

//     message: string;
// messageType: FeedbackType;
//     requiresOtp: boolean;

//     requiresProfileCompletion: boolean;

//     setMessage: (
//     message: string,
//     type?: FeedbackType,
// ) => void;

//     register(
//         payload: RegisterPayload,
//     ): Promise<boolean>;

//     verifyEmail(
//         payload: VerifyEmailPayload,
//     ): Promise<boolean>;

//     login(
//         payload: LoginPayload,
//     ): Promise<boolean>;

//     verifyLogin(
//         payload: VerifyLoginPayload,
//     ): Promise<boolean>;

//     forgotPassword(
//         payload: ForgotPasswordPayload,
//     ): Promise<boolean>;

//     resetPassword(
//         payload: ResetPasswordPayload,
//     ): Promise<boolean>;

//     logout(
//         allSessions?: boolean,
//     ): Promise<boolean>;
// }

// interface AuthProviderProps {

//     children: ReactNode;
// }

// export const AuthContext =

//     createContext<AuthContextType | null>(
//         null,
//     );

// // ======================================================
// // AUTHENTICATION PROVIDER
// // ======================================================

// export const AuthProvider = ({

//     children,

// }: AuthProviderProps) => {

//     const [user, setUser] =
//         useState<User | null>(null);

//     const [loading, setLoading] =
//         useState(false);

//     // const [message, setMessage] =
//     //     useState("");
//     const {
//     message,
//     messageType,
//     setMessage,
//     clearMessage,
// } = useOperationMessage("");

//     const [requiresOtp, setRequiresOtp] =
//         useState(false);

//     const [

//         requiresProfileCompletion,

//         setRequiresProfileCompletion,

//     ] = useState(false);

//     const [authReady, setAuthReady] =
//         useState(false);

//     // ==================================================
//     // SESSION EXPIRY STATE
//     // ==================================================

//     const [

//         sessionWarningOpen,

//         setSessionWarningOpen,

//     ] = useState(false);

//     const [

//         remainingSeconds,

//         setRemainingSeconds,

//     ] = useState(0);

//     const [

//         refreshingSession,

//         setRefreshingSession,

//     ] = useState(false);

//     const [

//         sessionError,

//         setSessionError,

//     ] = useState("");

//     const refreshLock = useRef(false);

//     const logoutLock = useRef(false);

//     const sessionVersion = useRef(0);

//     // ==================================================
//     // CLEAR LOCAL AUTHENTICATION
//     // ==================================================

//     const clearAuthentication = useCallback(() => {

//         sessionVersion.current += 1;

//         markSessionChanged();

//         tokenService.clearTokens();

//         authStorage.clearUser();

//         refreshLock.current = false;

//         setUser(null);

//         setRequiresOtp(false);

//         setRequiresProfileCompletion(false);

//         setSessionWarningOpen(false);

//         setRefreshingSession(false);

//         setRemainingSeconds(0);

//         setSessionError("");

//     }, []);

//     // ==================================================
//     // FORCED LOGOUT LISTENER
//     // ==================================================

//     useEffect(() => {

//         const handleForcedLogout = () => {

//             clearAuthentication();

//             setMessage("Your session has expired. Please sign in again.", "warning");
//         };

//         window.addEventListener(

//             "auth:logout",

//             handleForcedLogout,

//         );

//         return () => {

//             window.removeEventListener(

//                 "auth:logout",

//                 handleForcedLogout,

//             );
//         };

//     }, [clearAuthentication]);

//     // ==================================================
//     // RESTORE AUTHENTICATION
//     //
//     // Restore valid sessions only.
//     // Never refresh on browser reload.
//     // ==================================================

//     useEffect(() => {

//         try {

//             const storedUser =
//                 authStorage.getUser();

//             const accessToken =
//                 tokenService.getAccessToken();

//             const refreshToken =
//                 tokenService.getRefreshToken();

//             if (

//                 !storedUser ||

//                 !accessToken ||

//                 !refreshToken

//             ) {

//                 clearAuthentication();

//                 return;
//             }

//             if (
//                 authToken.isExpired(accessToken)
//             ) {

//                 clearAuthentication();

//                 setMessage("Your session has expired. Please sign in again.", "warning");

//                 return;
//             }

//             const payload =
//                 authToken.decode(accessToken);

//             if (

//                 !payload ||

//                 payload.id !== storedUser.id

//             ) {

//                 clearAuthentication();

//                 return;
//             }

//             resetSessionInvalidation();

//             setUser(storedUser);

//         } catch {

//             clearAuthentication();

//         } finally {

//             setAuthReady(true);
//         }

//     }, [clearAuthentication]);

//     // ==================================================
//     // SESSION MONITOR
//     //
//     // Checks token expiry without renewing the token.
//     // ==================================================

//     useEffect(() => {

//         if (!authReady || !user?.id) {

//             return;
//         }

//         const checkSession = () => {

//             const accessToken =
//                 tokenService.getAccessToken();

//             const refreshToken =
//                 tokenService.getRefreshToken();

//             if (
//                 !accessToken ||
//                 !refreshToken
//             ) {

//                 invalidateSession();

//                 return;
//             }

//             const expiresAt =
//                 authToken.getExpiry(accessToken);

//             const expiry =
//                 getSessionExpiryState(expiresAt);

//             if (

//                 expiry.status === "INVALID" ||

//                 expiry.status === "EXPIRED"

//             ) {

//                 invalidateSession();

//                 return;
//             }

//             if (
//                 expiry.status === "EXPIRING"
//             ) {

//                 setRemainingSeconds(
//                     expiry.remainingSeconds,
//                 );

//                 setSessionWarningOpen(true);

//                 return;
//             }

//             setSessionWarningOpen(false);

//             setRemainingSeconds(0);

//             setSessionError("");
//         };

//         const handleVisibilityChange = () => {

//             if (
//                 document.visibilityState === "visible"
//             ) {

//                 checkSession();
//             }
//         };

//         const handleStorageChange = (
//             event: StorageEvent,
//         ) => {

//             if (

//                 event.key !== null &&

//                 ![
//                     "accessToken",
//                     "refreshToken",
//                     "authUser",
//                 ].includes(event.key)

//             ) {

//                 return;
//             }

//             const storedUser =
//                 authStorage.getUser();

//             const accessToken =
//                 tokenService.getAccessToken();

//             const payload =
//                 accessToken
//                     ? authToken.decode(accessToken)
//                     : null;

//             // Do not retain an old user's authenticated
//             // interface after a different login in another tab.

//             if (

//                 !storedUser ||

//                 storedUser.id !== user.id ||

//                 !payload ||

//                 payload.id !== user.id

//             ) {

//                 sessionVersion.current += 1;

//                 markSessionChanged();

//                 setUser(null);

//                 setSessionWarningOpen(false);

//                 setRefreshingSession(false);

//                 setRemainingSeconds(0);

//                 setSessionError("");

//                 setRequiresOtp(false);

//                 setRequiresProfileCompletion(false);

//                 setMessage("Your authentication session has changed. Please sign in again.", "warning");

//                 return;
//             }

//             checkSession();
//         };

//         checkSession();

//         const intervalId =
//             window.setInterval(

//                 checkSession,

//                 SESSION_CHECK_INTERVAL,

//             );

//         window.addEventListener(

//             "focus",

//             checkSession,

//         );

//         window.addEventListener(

//             "storage",

//             handleStorageChange,

//         );

//         window.addEventListener(

//             "auth:renewed",

//             checkSession,

//         );

//         document.addEventListener(

//             "visibilitychange",

//             handleVisibilityChange,

//         );

//         return () => {

//             window.clearInterval(intervalId);

//             window.removeEventListener(

//                 "focus",

//                 checkSession,

//             );

//             window.removeEventListener(

//                 "storage",

//                 handleStorageChange,

//             );

//             window.removeEventListener(

//                 "auth:renewed",

//                 checkSession,

//             );

//             document.removeEventListener(

//                 "visibilitychange",

//                 handleVisibilityChange,

//             );
//         };

//     }, [authReady, user?.id]);

//     // ==================================================
//     // USER CONFIRMS SESSION RENEWAL
//     //
//     // This is the only refreshAccessToken() call.
//     // ==================================================

//     const stayLoggedIn = async (): Promise<void> => {

//         if (

//             !user ||

//             !sessionWarningOpen ||

//             refreshLock.current ||

//             logoutLock.current

//         ) {

//             return;
//         }

//         const accessToken =
//             tokenService.getAccessToken();

//         if (

//             !accessToken ||

//             authToken.isExpired(accessToken)

//         ) {

//             invalidateSession();

//             return;
//         }

//         const version =
//             sessionVersion.current;

//         refreshLock.current = true;

//         setRefreshingSession(true);

//         setSessionError("");

//         try {

//             await refreshAccessToken();

//             if (
//                 version !== sessionVersion.current
//             ) {

//                 return;
//             }

//             setSessionWarningOpen(false);

//             setRemainingSeconds(0);

//             setSessionError("");

//         } catch (error) {

//             if (
//                 version !== sessionVersion.current
//             ) {

//                 return;
//             }

//             const currentToken =
//                 tokenService.getAccessToken();

//             if (

//                 !currentToken ||

//                 authToken.isExpired(currentToken)

//             ) {

//                 invalidateSession();

//                 return;
//             }

//             // Network failures may be retried manually
//             // while the existing access token remains valid.

//             setSessionError(

//                 getApiError(error).message ||

//                 "Unable to renew your session. Please try again.",

//             );

//         } finally {

//             if (
//                 version === sessionVersion.current
//             ) {

//                 refreshLock.current = false;

//                 setRefreshingSession(false);
//             }
//         }
//     };

//     // ==================================================
//     // REGISTER
//     // ==================================================

//     const register = async (

//         payload: RegisterPayload,

//     ): Promise<boolean> => {

//         try {

//             setLoading(true);

//             setMessage("");

//             setRequiresOtp(false);

//             const response =
//                 await authApi.register(payload);

//             setMessage(response.message, response.success === true ? "success" : "error");

//             setRequiresOtp(response.success);

//             return response.success;

//         } catch (error) {

//             setMessage(getApiError(error).message, "error");

//             return false;

//         } finally {

//             setLoading(false);
//         }
//     };

//     // ==================================================
//     // VERIFY EMAIL
//     // ==================================================

//     const verifyEmail = async (

//         payload: VerifyEmailPayload,

//     ): Promise<boolean> => {

//         try {

//             setLoading(true);

//             setMessage("");

//             const response =
//                 await authApi.verifyEmail(payload);

//             setMessage(response.message, response.success === true ? "success" : "error");

//             setRequiresProfileCompletion(

//                 response.requiresProfileCompletion,

//             );

//             return response.success;

//         } catch (error) {

//             setMessage(getApiError(error).message, "error");

//             return false;

//         } finally {

//             setLoading(false);
//         }
//     };

//     // ==================================================
//     // LOGIN
//     // ==================================================

//     const login = async (

//         payload: LoginPayload,

//     ): Promise<boolean> => {

//         try {

//             setLoading(true);

//             setMessage("");

//             setRequiresOtp(false);

//             const response =
//                 await authApi.login(payload);

//             setMessage(response.message, response.success === true ? "success" : "error");

//             setRequiresOtp(response.requiresOtp);

//             return response.success;

//         } catch (error) {

//             setMessage(getApiError(error).message, "error");

//             return false;

//         } finally {

//             setLoading(false);
//         }
//     };

//     // ==================================================
//     // VERIFY LOGIN
//     // ==================================================

//     const verifyLogin = async (

//         payload: VerifyLoginPayload,

//     ): Promise<boolean> => {

//         try {

//             setLoading(true);

//             setMessage("");

//             const response =
//                 await authApi.verifyLogin(payload);

//             if (!response.success) {

//                 setMessage(response.message, response.success ? "success" : "error");

//                 return false;
//             }

//             if (

//                 !response.accessToken ||

//                 !response.refreshToken ||

//                 authToken.isExpired(
//                     response.accessToken,
//                 )

//             ) {

//                 throw new Error(

//                     "The server returned an invalid authentication session.",

//                 );
//             }

//             const tokenPayload =
//                 authToken.decode(
//                     response.accessToken,
//                 );

//             if (

//                 !tokenPayload ||

//                 tokenPayload.id !== response.user.id

//             ) {

//                 throw new Error(

//                     "Authentication identity mismatch.",

//                 );
//             }

//             sessionVersion.current += 1;

//             markSessionChanged();

//             tokenService.setTokens(

//                 response.accessToken,

//                 response.refreshToken,

//             );

//             authStorage.setUser(response.user);

//             resetSessionInvalidation();

//             refreshLock.current = false;

//             logoutLock.current = false;

//             setSessionWarningOpen(false);

//             setRefreshingSession(false);

//             setRemainingSeconds(0);

//             setSessionError("");

//             setUser(response.user);

//             setRequiresOtp(false);

//             setRequiresProfileCompletion(

//                 response.requiresProfileCompletion,

//             );

//             setMessage(response.message, response.success === true ? "success" : "error");

//             return true;

//         } catch (error) {

//             setMessage(getApiError(error).message, "error");

//             return false;

//         } finally {

//             setLoading(false);
//         }
//     };

//     // ==================================================
//     // FORGOT PASSWORD
//     // ==================================================

//     const forgotPassword = async (

//         payload: ForgotPasswordPayload,

//     ): Promise<boolean> => {

//         try {

//             setLoading(true);

//             setMessage("");

//             const response =
//                 await authApi.forgotPassword(payload);

//             setMessage(response.message, response.success === true ? "success" : "error");

//             return response.success;

//         } catch (error) {

//             setMessage(getApiError(error).message, "error");

//             return false;

//         } finally {

//             setLoading(false);
//         }
//     };

//     // ==================================================
//     // RESET PASSWORD
//     // ==================================================

//     const resetPassword = async (

//         payload: ResetPasswordPayload,

//     ): Promise<boolean> => {

//         try {

//             setLoading(true);

//             setMessage("");

//             const response =
//                 await authApi.resetPassword(payload);

//             setMessage(response.message, response.success === true ? "success" : "error");

//             return response.success;

//         } catch (error) {

//             setMessage(getApiError(error).message, "error");

//             return false;

//         } finally {

//             setLoading(false);
//         }
//     };

//     // ==================================================
//     // LOGOUT
//     // ==================================================

//     const logout = async (

//         allSessions = true,

//     ): Promise<boolean> => {

//         if (logoutLock.current) {

//             return false;
//         }

//         logoutLock.current = true;

//         setLoading(true);

//         const refreshToken =
//             tokenService.getRefreshToken();

//         // Start the logout request using the current
//         // session before clearing local credentials.

//         const logoutRequest =
//             refreshToken

//                 ? authApi.logout({

//                     refreshToken,

//                     allSessions,

//                 })

//                 : null;

//         // End local authentication immediately.
//         // An outstanding refresh cannot restore it.

//         clearAuthentication();

//         const version =
//             sessionVersion.current;

//         setMessage("You have been logged out.", "info");

//         try {

//             if (logoutRequest) {

//                 const response =
//                     await logoutRequest;

//                 if (
//                     version === sessionVersion.current
//                 ) {

//                     setMessage(response.message, response.success === true ? "success" : "error");
//                 }
//             }

//             return true;

//         } catch (error) {

//             if (
//                 version === sessionVersion.current
//             ) {

//                 setMessage("You have been logged out locally. Server session termination could not be confirmed.", "warning");

//                 console.error(

//                     "Logout request failed:",

//                     error,

//                 );
//             }

//             return false;

//         } finally {

//             if (
//                 version === sessionVersion.current
//             ) {

//                 logoutLock.current = false;

//                 setLoading(false);
//             }
//         }
//     };

//     // ==================================================
//     // CONTEXT VALUE
//     // ==================================================

//     const value: AuthContextType = {

//         user,

//         loading,

//         authReady,

//         message,
//         messageType,

//         requiresOtp,

//         requiresProfileCompletion,

//         setMessage,

//         register,

//         verifyEmail,

//         login,

//         verifyLogin,

//         forgotPassword,

//         resetPassword,

//         logout,
//     };

//     // ==================================================
//     // RENDER
//     // ==================================================

//     return (

//         <AuthContext.Provider value={value}>

//             {children}

//             {user && sessionWarningOpen && (

//                 <SessionExpiryModal

//                     isOpen={sessionWarningOpen}

//                     remainingSeconds={remainingSeconds}

//                     refreshing={refreshingSession}

//                     error={sessionError}

//                     onStayLoggedIn={() => {

//                         void stayLoggedIn();

//                     }}

//                     onLogout={() => {

//                         // End only this session when
//                         // declining session renewal.

//                         void logout(false);

//                     }}

//                 />

//             )}

//         </AuthContext.Provider>
//     );
// };

import {
    createContext,
    useCallback,
    useEffect,
    useRef,
    useState,
    type ReactNode,
} from "react";

import { useOperationMessage } from "../hooks/useOperationMessage";

import type {
    FeedbackType,
} from "../components/customComponents/AlertMessage";

import type {
    RegisterPayload,
    VerifyEmailPayload,
    LoginPayload,
    VerifyLoginPayload,
    ForgotPasswordPayload,
    ResetPasswordPayload,
    RequestAccountSetupPayload,
    CompleteAccountSetupPayload,
} from "../types/AuthTypes";

import type { User } from "../types/UserType";

import authApi from "../api/AuthApi";

import {
    invalidateSession,
    resetSessionInvalidation,
    refreshAccessToken,
    markSessionChanged,
} from "../api/api";

import tokenService from "../services/tokenService";
import authStorage from "../services/authStorage";
import authToken from "../services/authToken";

import accountSetupService from "../services/accountSetupService";

import {
    getSessionExpiryState,
} from "../services/sessionExpiryPolicy";

import {
    getApiError,
} from "../utils/apiError";

import SessionExpiryModal from "../components/auth/SessionExpiryModal";

const SESSION_CHECK_INTERVAL = 1000;

// ======================================================
// CONTEXT TYPES
// ======================================================

interface AuthContextType {
    user: User | null;

    loading: boolean;

    authReady: boolean;

    message: string;

    messageType: FeedbackType;

    requiresOtp: boolean;

    requiresProfileCompletion: boolean;

    setMessage: (
        message: string,
        type?: FeedbackType,
    ) => void;

    register(
        payload: RegisterPayload,
    ): Promise<boolean>;

    verifyEmail(
        payload: VerifyEmailPayload,
    ): Promise<boolean>;

    login(
        payload: LoginPayload,
    ): Promise<boolean>;

    verifyLogin(
        payload: VerifyLoginPayload,
    ): Promise<boolean>;

    forgotPassword(
        payload: ForgotPasswordPayload,
    ): Promise<boolean>;

    resetPassword(
        payload: ResetPasswordPayload,
    ): Promise<boolean>;

    requestAccountSetup(
        payload: RequestAccountSetupPayload,
    ): Promise<boolean>;

    completeAccountSetup(
        payload: CompleteAccountSetupPayload,
    ): Promise<boolean>;

    logout(
        allSessions?: boolean,
    ): Promise<boolean>;
}

interface AuthProviderProps {
    children: ReactNode;
}

export const AuthContext =
    createContext<AuthContextType | null>(null);

// ======================================================
// AUTHENTICATION PROVIDER
// ======================================================

export const AuthProvider = ({
    children,
}: AuthProviderProps) => {

    const [user, setUser] =
        useState<User | null>(null);

    const [loading, setLoading] =
        useState(false);

    const {
        message,
        messageType,
        setMessage,
    } = useOperationMessage("");

    const [requiresOtp, setRequiresOtp] =
        useState(false);

    const [
        requiresProfileCompletion,
        setRequiresProfileCompletion,
    ] = useState(false);

    const [authReady, setAuthReady] =
        useState(false);

    // ==================================================
    // SESSION EXPIRY STATE
    // ==================================================

    const [
        sessionWarningOpen,
        setSessionWarningOpen,
    ] = useState(false);

    const [
        remainingSeconds,
        setRemainingSeconds,
    ] = useState(0);

    const [
        refreshingSession,
        setRefreshingSession,
    ] = useState(false);

    const [
        sessionError,
        setSessionError,
    ] = useState("");

    const refreshLock = useRef(false);

    const logoutLock = useRef(false);

    const accountSetupLock = useRef(false);

    const sessionVersion = useRef(0);

    // ==================================================
    // CLEAR LOCAL AUTHENTICATION
    // ==================================================

    const clearAuthentication = useCallback(() => {
        sessionVersion.current += 1;

        markSessionChanged();

        tokenService.clearTokens();

        authStorage.clearUser();

        refreshLock.current = false;

        setUser(null);

        setRequiresOtp(false);

        setRequiresProfileCompletion(false);

        setSessionWarningOpen(false);

        setRefreshingSession(false);

        setRemainingSeconds(0);

        setSessionError("");
    }, []);

    // ==================================================
    // FORCED LOGOUT LISTENER
    // ==================================================

    useEffect(() => {
        const handleForcedLogout = () => {
            clearAuthentication();

            setMessage(
                "Your session has expired. Please sign in again.",
                "warning",
            );
        };

        window.addEventListener(
            "auth:logout",
            handleForcedLogout,
        );

        return () => {
            window.removeEventListener(
                "auth:logout",
                handleForcedLogout,
            );
        };
    }, [clearAuthentication]);

    // ==================================================
    // RESTORE AUTHENTICATION
    //
    // Restore valid sessions only.
    // Never refresh on browser reload.
    // ==================================================

    useEffect(() => {
        try {
            const storedUser =
                authStorage.getUser();

            const accessToken =
                tokenService.getAccessToken();

            const refreshToken =
                tokenService.getRefreshToken();

            if (
                !storedUser ||
                !accessToken ||
                !refreshToken
            ) {
                clearAuthentication();

                return;
            }

            if (
                authToken.isExpired(accessToken)
            ) {
                clearAuthentication();

                setMessage(
                    "Your session has expired. Please sign in again.",
                    "warning",
                );

                return;
            }

            const payload =
                authToken.decode(accessToken);

            if (
                !payload ||
                payload.id !== storedUser.id
            ) {
                clearAuthentication();

                return;
            }

            resetSessionInvalidation();

            setUser(storedUser);

        } catch {
            clearAuthentication();

        } finally {
            setAuthReady(true);
        }
    }, [clearAuthentication]);

    // ==================================================
    // SESSION MONITOR
    //
    // Checks token expiry without renewing the token.
    // ==================================================

    useEffect(() => {
        if (!authReady || !user?.id) {
            return;
        }

        const checkSession = () => {
            const accessToken =
                tokenService.getAccessToken();

            const refreshToken =
                tokenService.getRefreshToken();

            if (
                !accessToken ||
                !refreshToken
            ) {
                invalidateSession();

                return;
            }

            const expiresAt =
                authToken.getExpiry(accessToken);

            const expiry =
                getSessionExpiryState(expiresAt);

            if (
                expiry.status === "INVALID" ||
                expiry.status === "EXPIRED"
            ) {
                invalidateSession();

                return;
            }

            if (
                expiry.status === "EXPIRING"
            ) {
                setRemainingSeconds(
                    expiry.remainingSeconds,
                );

                setSessionWarningOpen(true);

                return;
            }

            setSessionWarningOpen(false);

            setRemainingSeconds(0);

            setSessionError("");
        };

        const handleVisibilityChange = () => {
            if (
                document.visibilityState === "visible"
            ) {
                checkSession();
            }
        };

        const handleStorageChange = (
            event: StorageEvent,
        ) => {
            if (
                event.key !== null &&
                ![
                    "accessToken",
                    "refreshToken",
                    "authUser",
                ].includes(event.key)
            ) {
                return;
            }

            const storedUser =
                authStorage.getUser();

            const accessToken =
                tokenService.getAccessToken();

            const payload =
                accessToken
                    ? authToken.decode(accessToken)
                    : null;

            // Do not retain an old user's authenticated
            // interface after a different login in another tab.

            if (
                !storedUser ||
                storedUser.id !== user.id ||
                !payload ||
                payload.id !== user.id
            ) {
                sessionVersion.current += 1;

                markSessionChanged();

                setUser(null);

                setSessionWarningOpen(false);

                setRefreshingSession(false);

                setRemainingSeconds(0);

                setSessionError("");

                setRequiresOtp(false);

                setRequiresProfileCompletion(false);

                setMessage(
                    "Your authentication session has changed. Please sign in again.",
                    "warning",
                );

                return;
            }

            checkSession();
        };

        checkSession();

        const intervalId =
            window.setInterval(
                checkSession,
                SESSION_CHECK_INTERVAL,
            );

        window.addEventListener(
            "focus",
            checkSession,
        );

        window.addEventListener(
            "storage",
            handleStorageChange,
        );

        window.addEventListener(
            "auth:renewed",
            checkSession,
        );

        document.addEventListener(
            "visibilitychange",
            handleVisibilityChange,
        );

        return () => {
            window.clearInterval(intervalId);

            window.removeEventListener(
                "focus",
                checkSession,
            );

            window.removeEventListener(
                "storage",
                handleStorageChange,
            );

            window.removeEventListener(
                "auth:renewed",
                checkSession,
            );

            document.removeEventListener(
                "visibilitychange",
                handleVisibilityChange,
            );
        };
    }, [authReady, user?.id]);

    // ==================================================
    // USER CONFIRMS SESSION RENEWAL
    //
    // This is the only refreshAccessToken() call.
    // ==================================================

    const stayLoggedIn = async (): Promise<void> => {
        if (
            !user ||
            !sessionWarningOpen ||
            refreshLock.current ||
            logoutLock.current
        ) {
            return;
        }

        const accessToken =
            tokenService.getAccessToken();

        if (
            !accessToken ||
            authToken.isExpired(accessToken)
        ) {
            invalidateSession();

            return;
        }

        const version =
            sessionVersion.current;

        refreshLock.current = true;

        setRefreshingSession(true);

        setSessionError("");

        try {
            await refreshAccessToken();

            if (
                version !== sessionVersion.current
            ) {
                return;
            }

            setSessionWarningOpen(false);

            setRemainingSeconds(0);

            setSessionError("");

        } catch (error) {
            if (
                version !== sessionVersion.current
            ) {
                return;
            }

            setSessionError(
                getApiError(error).message,
            );

        } finally {
            if (
                version === sessionVersion.current
            ) {
                refreshLock.current = false;

                setRefreshingSession(false);
            }
        }
    };

    // ==================================================
    // REGISTER
    // ==================================================

    const register = async (
        payload: RegisterPayload,
    ): Promise<boolean> => {
        try {
            setLoading(true);

            setMessage("");

            setRequiresOtp(false);

            const response =
                await authApi.register(payload);

            setMessage(
                response.message,
                response.success === true
                    ? "success"
                    : "error",
            );

            setRequiresOtp(response.success);

            return response.success;

        } catch (error) {
            setMessage(
                getApiError(error).message,
                "error",
            );

            return false;

        } finally {
            setLoading(false);
        }
    };

    // ==================================================
    // VERIFY EMAIL
    // ==================================================

    const verifyEmail = async (
        payload: VerifyEmailPayload,
    ): Promise<boolean> => {
        try {
            setLoading(true);

            setMessage("");

            const response =
                await authApi.verifyEmail(payload);

            setMessage(
                response.message,
                response.success === true
                    ? "success"
                    : "error",
            );

            if (response.success) {
                setRequiresOtp(false);

                setRequiresProfileCompletion(
                    response.requiresProfileCompletion,
                );
            }

            return response.success;

        } catch (error) {
            setMessage(
                getApiError(error).message,
                "error",
            );

            return false;

        } finally {
            setLoading(false);
        }
    };

    // ==================================================
    // LOGIN
    // ==================================================

    const login = async (
        payload: LoginPayload,
    ): Promise<boolean> => {
        try {
            setLoading(true);

            setMessage("");

            setRequiresOtp(false);

            const response =
                await authApi.login(payload);

            setMessage(
                response.message,
                response.success === true
                    ? "success"
                    : "error",
            );

            setRequiresOtp(
                response.success === true &&
                response.requiresOtp === true,
            );

            return response.success;

        } catch (error) {
            setMessage(
                getApiError(error).message,
                "error",
            );

            return false;

        } finally {
            setLoading(false);
        }
    };

    // ==================================================
    // VERIFY LOGIN
    // ==================================================

    const verifyLogin = async (
        payload: VerifyLoginPayload,
    ): Promise<boolean> => {
        try {
            setLoading(true);

            setMessage("");

            const response =
                await authApi.verifyLogin(payload);

            if (!response.success) {
                setMessage(
                    response.message,
                    "error",
                );

                return false;
            }

            if (
                !response.accessToken ||
                !response.refreshToken ||
                !response.user ||
                authToken.isExpired(
                    response.accessToken,
                )
            ) {
                throw new Error(
                    "The server returned an invalid authentication session.",
                );
            }

            const tokenPayload =
                authToken.decode(
                    response.accessToken,
                );

            if (
                !tokenPayload ||
                tokenPayload.id !== response.user.id
            ) {
                throw new Error(
                    "Authentication identity mismatch.",
                );
            }

            sessionVersion.current += 1;

            markSessionChanged();

            tokenService.setTokens(
                response.accessToken,
                response.refreshToken,
            );

            authStorage.setUser(response.user);

            resetSessionInvalidation();

            refreshLock.current = false;

            logoutLock.current = false;

            setSessionWarningOpen(false);

            setRefreshingSession(false);

            setRemainingSeconds(0);

            setSessionError("");

            setUser(response.user);

            setRequiresOtp(false);

            setRequiresProfileCompletion(
                response.requiresProfileCompletion,
            );

            setMessage(
                response.message,
                "success",
            );

            return true;

        } catch (error) {
            setMessage(
                getApiError(error).message,
                "error",
            );

            return false;

        } finally {
            setLoading(false);
        }
    };

    // ==================================================
    // FORGOT PASSWORD
    // ==================================================

    const forgotPassword = async (
        payload: ForgotPasswordPayload,
    ): Promise<boolean> => {
        try {
            setLoading(true);

            setMessage("");

            const response =
                await authApi.forgotPassword(payload);

            setMessage(
                response.message,
                response.success === true
                    ? "success"
                    : "error",
            );

            return response.success;

        } catch (error) {
            setMessage(
                getApiError(error).message,
                "error",
            );

            return false;

        } finally {
            setLoading(false);
        }
    };

    // ==================================================
    // RESET PASSWORD
    // ==================================================

    const resetPassword = async (
        payload: ResetPasswordPayload,
    ): Promise<boolean> => {
        try {
            setLoading(true);

            setMessage("");

            const response =
                await authApi.resetPassword(payload);

            setMessage(
                response.message,
                response.success === true
                    ? "success"
                    : "error",
            );

            return response.success;

        } catch (error) {
            setMessage(
                getApiError(error).message,
                "error",
            );

            return false;

        } finally {
            setLoading(false);
        }
    };

    // ==================================================
    // REQUEST ACCOUNT SETUP
    //
    // Used by imported and administratively created
    // members who have not established their password.
    //
    // Also used for requesting another setup OTP.
    // ==================================================

    const requestAccountSetup = async (
        payload: RequestAccountSetupPayload,
    ): Promise<boolean> => {
        if (accountSetupLock.current) {
            return false;
        }

        accountSetupLock.current = true;

        try {
            setLoading(true);

            setMessage("");

            const response =
                await accountSetupService.request({
                    email: payload.email
                        .trim()
                        .toLowerCase(),
                });

            setMessage(
                response.message,
                response.success === true
                    ? "success"
                    : "error",
            );

            return response.success;

        } catch (error) {
            setMessage(
                getApiError(error).message,
                "error",
            );

            return false;

        } finally {
            accountSetupLock.current = false;

            setLoading(false);
        }
    };

    // ==================================================
    // COMPLETE ACCOUNT SETUP
    //
    // Establishes the member's password.
    //
    // Does not authenticate the member or issue tokens.
    // The member must proceed through normal login
    // and login OTP verification.
    // ==================================================

    const completeAccountSetup = async (
        payload: CompleteAccountSetupPayload,
    ): Promise<boolean> => {
        if (accountSetupLock.current) {
            return false;
        }

        accountSetupLock.current = true;

        try {
            setLoading(true);

            setMessage("");

            const response =
                await accountSetupService.complete({
                    email: payload.email
                        .trim()
                        .toLowerCase(),

                    otp: payload.otp.trim(),

                    newPassword: payload.newPassword,

                    confirmPassword:
                        payload.confirmPassword,
                });

            if (!response.success) {
                setMessage(
                    response.message,
                    "error",
                );

                return false;
            }

            // Account setup is not an authentication
            // operation. Do not establish a session.

            setRequiresOtp(false);

            setRequiresProfileCompletion(false);

            setMessage(
                response.message,
                "success",
            );

            return true;

        } catch (error) {
            setMessage(
                getApiError(error).message,
                "error",
            );

            return false;

        } finally {
            accountSetupLock.current = false;

            setLoading(false);
        }
    };

    // ==================================================
    // LOGOUT
    // ==================================================

    const logout = async (
        allSessions = true,
    ): Promise<boolean> => {
        if (logoutLock.current) {
            return false;
        }

        logoutLock.current = true;

        setLoading(true);

        const refreshToken =
            tokenService.getRefreshToken();

        // Start the logout request using the current
        // session before clearing local credentials.

        const logoutRequest =
            refreshToken
                ? authApi.logout({
                    refreshToken,
                    allSessions,
                })
                : null;

        // End local authentication immediately.
        // An outstanding refresh cannot restore it.

        clearAuthentication();

        const version =
            sessionVersion.current;

        setMessage(
            "You have been logged out.",
            "info",
        );

        try {
            if (logoutRequest) {
                const response =
                    await logoutRequest;

                if (
                    version === sessionVersion.current
                ) {
                    setMessage(
                        response.message,
                        response.success === true
                            ? "success"
                            : "error",
                    );
                }

                return response.success === true;
            }

            return true;

        } catch (error) {
            if (
                version === sessionVersion.current
            ) {
                setMessage(
                    "You have been logged out locally. Server session termination could not be confirmed.",
                    "warning",
                );

                console.error(
                    "Logout request failed:",
                    error,
                );
            }

            return false;

        } finally {
            if (
                version === sessionVersion.current
            ) {
                logoutLock.current = false;

                setLoading(false);
            }
        }
    };

    // ==================================================
    // CONTEXT VALUE
    // ==================================================

    const value: AuthContextType = {
        user,

        loading,

        authReady,

        message,

        messageType,

        requiresOtp,

        requiresProfileCompletion,

        setMessage,

        register,

        verifyEmail,

        login,

        verifyLogin,

        forgotPassword,

        resetPassword,

        requestAccountSetup,

        completeAccountSetup,

        logout,
    };

    // ==================================================
    // RENDER
    // ==================================================

    return (
        <AuthContext.Provider value={value}>

            {children}

            {user && sessionWarningOpen && (
                <SessionExpiryModal
                    isOpen={sessionWarningOpen}

                    remainingSeconds={
                        remainingSeconds
                    }

                    refreshing={refreshingSession}

                    error={sessionError}

                    onStayLoggedIn={() => {
                        void stayLoggedIn();
                    }}

                    onLogout={() => {
                        // End only this session when
                        // declining session renewal.

                        void logout(false);
                    }}
                />
            )}

        </AuthContext.Provider>
    );
};