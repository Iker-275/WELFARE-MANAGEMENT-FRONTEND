

// import axios, {
//   AxiosError,
//   InternalAxiosRequestConfig,
// } from "axios";

// import tokenService from "../services/tokenService";
// import authToken from "../services/authToken";

// const API_BASE_URL =
//   import.meta.env.VITE_API_BASE_URL ||
//   "http://localhost:3000/api";

// const api = axios.create({
//   baseURL: API_BASE_URL,
//   headers: {
//     "Content-Type": "application/json",
//   },
//   timeout: 30000,
// });

// const refreshClient = axios.create({
//   baseURL: API_BASE_URL,
//   headers: {
//     "Content-Type": "application/json",
//   },
//   timeout: 30000,
// });

// interface RetryableRequestConfig
//   extends InternalAxiosRequestConfig {
//   _retry?: boolean;
// }

// interface RefreshResponse {
//   accessToken: string;
//   refreshToken?: string;
// }

// export class SessionExpiredError extends Error {
//   constructor(message = "Your session has expired.") {
//     super(message);
//     this.name = "SessionExpiredError";
//   }
// }

// let refreshPromise: Promise<string> | null = null;
// let logoutNotified = false;

// // ======================================================
// // SESSION INVALIDATION
// // ======================================================

// export const invalidateSession = (): void => {
//   tokenService.clearTokens();

//   if (logoutNotified) {
//     return;
//   }

//   logoutNotified = true;

//   window.dispatchEvent(
//     new Event("auth:logout")
//   );
// };

// export const resetSessionInvalidation = (): void => {
//   logoutNotified = false;
// };

// // ======================================================
// // REFRESH FAILURE CLASSIFICATION
// // ======================================================

// const isSessionRejected = (
//   error: unknown
// ): boolean => {
//   if (error instanceof SessionExpiredError) {
//     return true;
//   }

//   if (!axios.isAxiosError(error)) {
//     return false;
//   }

//   const status = error.response?.status;

//   return status === 400 ||
//     status === 401 ||
//     status === 403;
// };

// // ======================================================
// // REFRESH TOKEN REQUEST
// // ======================================================

// const performTokenRefresh = async (
//   refreshToken: string
// ): Promise<string> => {
//   const response = await refreshClient.post<RefreshResponse>(
//     "/auth/refresh-token",
//     { refreshToken }
//   );

//   const accessToken = response.data?.accessToken;

//   if (
//     !accessToken ||
//     authToken.isExpired(accessToken)
//   ) {
//     throw new SessionExpiredError(
//       "The server returned an invalid access token."
//     );
//   }

//   // A rotated refresh token is preferred.
//   // Otherwise retain the existing refresh token.
//   const newRefreshToken =
//     response.data?.refreshToken || refreshToken;

//   // Avoid restoring a session that was cleared while
//   // the refresh request was in flight.
//   if (
//     tokenService.getRefreshToken() !== refreshToken
//   ) {
//     throw new SessionExpiredError(
//       "The authentication session has changed."
//     );
//   }

//   tokenService.setTokens(
//     accessToken,
//     newRefreshToken
//   );

//   resetSessionInvalidation();

//   return accessToken;
// };

// // ======================================================
// // SHARED REFRESH PROMISE
// // ======================================================

// export const refreshAccessToken = async (): Promise<string> => {
//   if (refreshPromise) {
//     return refreshPromise;
//   }

//   const refreshToken = tokenService.getRefreshToken();

//   if (!refreshToken) {
//     invalidateSession();
//     throw new SessionExpiredError();
//   }

//   const pendingRefresh = performTokenRefresh(refreshToken);

//   refreshPromise = pendingRefresh;

//   try {
//     return await pendingRefresh;
//   } catch (error) {
//     if (isSessionRejected(error)) {
//       invalidateSession();
//     }

//     // Network failures and server errors are not
//     // automatically treated as revoked sessions.
//     throw error;
//   } finally {
//     if (refreshPromise === pendingRefresh) {
//       refreshPromise = null;
//     }
//   }
// };

// // ======================================================
// // ENSURE VALID ACCESS TOKEN
// // ======================================================

// export const ensureValidAccessToken = async (
//   thresholdSeconds = 60
// ): Promise<string> => {
//   // If refresh is already underway, wait for it.
//   if (refreshPromise) {
//     return refreshPromise;
//   }

//   const accessToken = tokenService.getAccessToken();

//   if (
//     accessToken &&
//     !authToken.isExpiringSoon(
//       accessToken,
//       thresholdSeconds
//     )
//   ) {
//     return accessToken;
//   }

//   return refreshAccessToken();
// };

// // ======================================================
// // REQUEST INTERCEPTOR
// // ======================================================

// api.interceptors.request.use(
//   async (
//     config: InternalAxiosRequestConfig
//   ) => {
//     const accessToken = tokenService.getAccessToken();
//     const refreshToken = tokenService.getRefreshToken();

//     // Public authentication requests can proceed
//     // without an existing session.
//     if (!refreshToken) {
//       if (accessToken && !authToken.isExpired(accessToken)) {
//         config.headers.Authorization =
//           `Bearer ${accessToken}`;
//       }

//       return config;
//     }

//     // Only attempt proactive refresh when an
//     // access token is missing or expired.
//     // The session monitor handles early refresh.
//     const validToken = await ensureValidAccessToken(0);

//     config.headers.Authorization =
//       `Bearer ${validToken}`;

//     return config;
//   },
//   (error) => Promise.reject(error)
// );

// // ======================================================
// // RESPONSE INTERCEPTOR
// // ======================================================

// api.interceptors.response.use(
//   (response) => response,

//   async (error: AxiosError) => {
//     const originalRequest =
//       error.config as RetryableRequestConfig | undefined;

//     if (
//       error.response?.status !== 401 ||
//       !originalRequest
//     ) {
//       return Promise.reject(error);
//     }

//     if (
//       originalRequest.url?.includes(
//         "/auth/refresh-token"
//       )
//     ) {
//       return Promise.reject(error);
//     }

//     if (originalRequest._retry) {
//       invalidateSession();
//       return Promise.reject(error);
//     }

//     // Do not refresh an unauthenticated login,
//     // registration, or OTP request.
//     const refreshToken = tokenService.getRefreshToken();

//     if (!refreshToken) {
//       return Promise.reject(error);
//     }

//     originalRequest._retry = true;

//     try {
//       const newAccessToken =
//         await refreshAccessToken();

//       originalRequest.headers.Authorization =
//         `Bearer ${newAccessToken}`;

//       return api.request(originalRequest);
//     } catch (refreshError) {
//       return Promise.reject(refreshError);
//     }
//   }
// );

// export default api;


import axios, {
    type AxiosError,
    type InternalAxiosRequestConfig,
} from "axios";

import tokenService from "../services/tokenService";
import authToken from "../services/authToken";

const API_BASE_URL =
    import.meta.env.VITE_API_BASE_URL ||
    "http://localhost:3000/api";

const api = axios.create({
    baseURL: API_BASE_URL,

    headers: {
        "Content-Type": "application/json",
    },

    timeout: 30000,
});

// Independent client without authentication interceptors.
const refreshClient = axios.create({
    baseURL: API_BASE_URL,

    headers: {
        "Content-Type": "application/json",
    },

    timeout: 15000,
});

interface RefreshResponse {
    accessToken: string;
    refreshToken?: string;
}

interface AuthenticatedRequestConfig
    extends InternalAxiosRequestConfig {

    sessionAccessToken?: string;
}

export class SessionExpiredError extends Error {

    constructor(
        message = "Your session has expired.",
    ) {

        super(message);

        this.name = "SessionExpiredError";
    }
}

let logoutNotified = false;

let sessionGeneration = 0;

let refreshInProgress: Promise<string> | null = null;

// ======================================================
// PUBLIC AUTHENTICATION ENDPOINTS
// ======================================================

const PUBLIC_AUTH_ENDPOINTS = new Set([
    "/auth/register",
    "/auth/verify-email",
    "/auth/login",
    "/auth/verify-login",
    "/auth/forgot-password",
    "/auth/reset-password",
]);

function isPublicAuthRequest(
    url?: string,
): boolean {

    const path =
        (url ?? "")
            .split("?")[0]
            .replace(/\/+$/, "");

    return PUBLIC_AUTH_ENDPOINTS.has(path);
}

// ======================================================
// SESSION INVALIDATION
// ======================================================

export const invalidateSession = (): void => {

    sessionGeneration += 1;

    tokenService.clearTokens();

    if (logoutNotified) {
        return;
    }

    logoutNotified = true;

    window.dispatchEvent(
        new Event("auth:logout"),
    );
};

export const resetSessionInvalidation = (): void => {

    logoutNotified = false;
};

// ======================================================
// SESSION GENERATION
//
// Prevent an outstanding refresh request from restoring
// a session after logout or a new login.
// ======================================================

export const markSessionChanged = (): void => {

    sessionGeneration += 1;

    refreshInProgress = null;
};

// ======================================================
// VALIDATE ACCESS TOKEN
//
// Validation only. Never refresh automatically.
// ======================================================

export const ensureValidAccessToken = async (
    _thresholdSeconds = 0,
): Promise<string> => {

    const accessToken =
        tokenService.getAccessToken();

    if (
        !accessToken ||
        authToken.isExpired(accessToken)
    ) {

        invalidateSession();

        throw new SessionExpiredError();
    }

    return accessToken;
};

// ======================================================
// MANUAL TOKEN REFRESH
//
// Call exclusively after the user explicitly chooses
// to stay logged in.
// ======================================================

export const refreshAccessToken = async (): Promise<string> => {

    if (refreshInProgress) {
        return refreshInProgress;
    }

    const accessToken =
        tokenService.getAccessToken();

    const refreshToken =
        tokenService.getRefreshToken();

    if (
        !accessToken ||
        !refreshToken ||
        authToken.isExpired(accessToken)
    ) {

        invalidateSession();

        throw new SessionExpiredError();
    }

    const generation = sessionGeneration;

    const pendingRefresh = (async () => {

        const response =
            await refreshClient.post<RefreshResponse>(
                "/auth/refresh-token",

                { refreshToken },
            );

        const newAccessToken =
            response.data?.accessToken;

        const newRefreshToken =
            response.data?.refreshToken ||
            refreshToken;

        if (
            !newAccessToken ||
            authToken.isExpired(newAccessToken)
        ) {

            throw new SessionExpiredError(
                "The server returned an invalid access token.",
            );
        }

        // Do not overwrite a newer authentication session.

        if (
            generation !== sessionGeneration ||
            tokenService.getRefreshToken() !== refreshToken ||
            tokenService.getAccessToken() !== accessToken
        ) {

            throw new SessionExpiredError(
                "The authentication session has changed.",
            );
        }

        tokenService.setTokens(
            newAccessToken,
            newRefreshToken,
        );

        resetSessionInvalidation();

        window.dispatchEvent(
            new Event("auth:renewed"),
        );

        return newAccessToken;

    })();

    refreshInProgress = pendingRefresh;

    try {

        return await pendingRefresh;

    } catch (error) {

        const currentSessionUnchanged =
            generation === sessionGeneration &&
            tokenService.getRefreshToken() === refreshToken;

        const status =
            axios.isAxiosError(error)
                ? error.response?.status
                : undefined;

        if (
            currentSessionUnchanged &&
            (
                error instanceof SessionExpiredError ||
                status === 400 ||
                status === 401 ||
                status === 403
            )
        ) {

            invalidateSession();
        }

        throw error;

    } finally {

        if (refreshInProgress === pendingRefresh) {

            refreshInProgress = null;
        }
    }
};

// ======================================================
// REQUEST INTERCEPTOR
// ======================================================

api.interceptors.request.use(

    (
        config: AuthenticatedRequestConfig,
    ) => {

        if (isPublicAuthRequest(config.url)) {

            config.headers.delete("Authorization");

            return config;
        }

        const accessToken =
            tokenService.getAccessToken();

        const refreshToken =
            tokenService.getRefreshToken();

        // Allow unauthenticated endpoints to be handled
        // by their existing backend authorization rules.

        if (!accessToken && !refreshToken) {

            return config;
        }

        // Logout must never trigger a token refresh.

        if (config.url === "/auth/logout") {

            if (
                accessToken &&
                !authToken.isExpired(accessToken)
            ) {

                config.headers.Authorization =
                    `Bearer ${accessToken}`;
            }

            return config;
        }

        if (
            !accessToken ||
            authToken.isExpired(accessToken)
        ) {

            invalidateSession();

            return Promise.reject(
                new SessionExpiredError(),
            );
        }

        config.headers.Authorization =
            `Bearer ${accessToken}`;

        config.sessionAccessToken =
            accessToken;

        return config;
    },

    (error) => Promise.reject(error),
);

// ======================================================
// RESPONSE INTERCEPTOR
//
// No automatic refresh.
// No automatic replay of failed requests.
// ======================================================

api.interceptors.response.use(

    (response) => response,

    (error: AxiosError) => {

        const request =
            error.config as
                AuthenticatedRequestConfig |
                undefined;

        if (
            error.response?.status !== 401 ||
            !request
        ) {

            return Promise.reject(error);
        }

        if (
            isPublicAuthRequest(request.url) ||
            request.url === "/auth/logout" ||
            request.url === "/auth/refresh-token"
        ) {

            return Promise.reject(error);
        }

        const currentAccessToken =
            tokenService.getAccessToken();

        // Ignore stale authentication failures belonging
        // to a previously replaced access token.

        if (
            request.sessionAccessToken &&
            request.sessionAccessToken === currentAccessToken
        ) {

            invalidateSession();
        }

        return Promise.reject(error);
    },
);

export default api;