
// import axios, {
//   AxiosError,
//   InternalAxiosRequestConfig,
// } from "axios";

// import tokenService from "../services/tokenService";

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

// let refreshPromise: Promise<string | null> | null =
//   null;

// /**
//  * Notify AuthContext that the current
//  * authentication session is no longer valid.
//  */
// const notifyAuthenticationFailure = () => {

//   window.dispatchEvent(
//     new Event("auth:logout")
//   );
// };

// /**
//  * Attach access token to every request.
//  */
// api.interceptors.request.use(
//   (
//     config: InternalAxiosRequestConfig
//   ) => {

//     const accessToken =
//       tokenService.getAccessToken();

//     if (accessToken) {

//       config.headers.Authorization =
//         `Bearer ${accessToken}`;
//     }

//     return config;
//   },

//   (error) =>
//     Promise.reject(error)
// );

// /**
//  * Handle authentication failures.
//  */
// api.interceptors.response.use(

//   (response) =>
//     response,

//   async (error: AxiosError) => {

//     const originalRequest =
//       error.config as
//         | (
//             InternalAxiosRequestConfig & {
//               _retry?: boolean;
//             }
//           )
//         | undefined;

//     /**
//      * Only handle 401 responses.
//      */
//     if (
//       error.response?.status !== 401 ||
//       !originalRequest
//     ) {

//       return Promise.reject(error);
//     }

//     /**
//      * Never attempt to refresh the refresh-token
//      * request itself.
//      */
//     if (
//       originalRequest.url?.includes(
//         "/auth/refresh-token"
//       )
//     ) {

//       tokenService.clearTokens();

//       notifyAuthenticationFailure();

//       return Promise.reject(error);
//     }

//     /**
//      * Prevent infinite retry loops.
//      */
//     if (originalRequest._retry) {

//       tokenService.clearTokens();

//       notifyAuthenticationFailure();

//       return Promise.reject(error);
//     }

//     originalRequest._retry = true;

//     const refreshToken =
//       tokenService.getRefreshToken();

//     /**
//      * No refresh token means the session
//      * cannot be recovered.
//      */
//     if (!refreshToken) {

//       tokenService.clearTokens();

//       notifyAuthenticationFailure();

//       return Promise.reject(error);
//     }

//     try {

//       /**
//        * If another request is already refreshing,
//        * wait for that request instead of creating
//        * another refresh request.
//        */
//       if (!refreshPromise) {

//         refreshPromise =
//           refreshAccessToken(
//             refreshToken
//           );
//       }

//       const newAccessToken =
//         await refreshPromise;

//       refreshPromise = null;

//       /**
//        * Refresh failed.
//        */
//       if (!newAccessToken) {

//         tokenService.clearTokens();

//         notifyAuthenticationFailure();

//         return Promise.reject(error);
//       }

//       /**
//        * Retry original request with
//        * the newly issued access token.
//        */
//       originalRequest.headers.Authorization =
//         `Bearer ${newAccessToken}`;

//       return api.request(
//         originalRequest
//       );

//     } catch (refreshError) {

//       refreshPromise = null;

//       tokenService.clearTokens();

//       notifyAuthenticationFailure();

//       return Promise.reject(
//         refreshError
//       );
//     }
//   }
// );

// /**
//  * Refresh the authentication tokens.
//  */
// const refreshAccessToken = async (
//   refreshToken: string
// ): Promise<string | null> => {

//   const response =
//     await refreshClient.post(
//       "/auth/refresh-token",
//       {
//         refreshToken,
//       }
//     );

//   /**
//    * Adjust this section if your refresh endpoint
//    * wraps tokens inside `data`.
//    */
//   const {
//     accessToken,
//     refreshToken: newRefreshToken,
//   } =
//     response.data;

//   if (
//     !accessToken ||
//     !newRefreshToken
//   ) {

//     return null;
//   }

//   tokenService.setTokens(
//     accessToken,
//     newRefreshToken
//   );

//   return accessToken;
// };

// export default api;



import axios, {
  AxiosError,
  InternalAxiosRequestConfig,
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

const refreshClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 30000,
});

interface RetryableRequestConfig
  extends InternalAxiosRequestConfig {
  _retry?: boolean;
}

interface RefreshResponse {
  accessToken: string;
  refreshToken?: string;
}

export class SessionExpiredError extends Error {
  constructor(message = "Your session has expired.") {
    super(message);
    this.name = "SessionExpiredError";
  }
}

let refreshPromise: Promise<string> | null = null;
let logoutNotified = false;

// ======================================================
// SESSION INVALIDATION
// ======================================================

export const invalidateSession = (): void => {
  tokenService.clearTokens();

  if (logoutNotified) {
    return;
  }

  logoutNotified = true;

  window.dispatchEvent(
    new Event("auth:logout")
  );
};

export const resetSessionInvalidation = (): void => {
  logoutNotified = false;
};

// ======================================================
// REFRESH FAILURE CLASSIFICATION
// ======================================================

const isSessionRejected = (
  error: unknown
): boolean => {
  if (error instanceof SessionExpiredError) {
    return true;
  }

  if (!axios.isAxiosError(error)) {
    return false;
  }

  const status = error.response?.status;

  return status === 400 ||
    status === 401 ||
    status === 403;
};

// ======================================================
// REFRESH TOKEN REQUEST
// ======================================================

const performTokenRefresh = async (
  refreshToken: string
): Promise<string> => {
  const response = await refreshClient.post<RefreshResponse>(
    "/auth/refresh-token",
    { refreshToken }
  );

  const accessToken = response.data?.accessToken;

  if (
    !accessToken ||
    authToken.isExpired(accessToken)
  ) {
    throw new SessionExpiredError(
      "The server returned an invalid access token."
    );
  }

  // A rotated refresh token is preferred.
  // Otherwise retain the existing refresh token.
  const newRefreshToken =
    response.data?.refreshToken || refreshToken;

  // Avoid restoring a session that was cleared while
  // the refresh request was in flight.
  if (
    tokenService.getRefreshToken() !== refreshToken
  ) {
    throw new SessionExpiredError(
      "The authentication session has changed."
    );
  }

  tokenService.setTokens(
    accessToken,
    newRefreshToken
  );

  resetSessionInvalidation();

  return accessToken;
};

// ======================================================
// SHARED REFRESH PROMISE
// ======================================================

export const refreshAccessToken = async (): Promise<string> => {
  if (refreshPromise) {
    return refreshPromise;
  }

  const refreshToken = tokenService.getRefreshToken();

  if (!refreshToken) {
    invalidateSession();
    throw new SessionExpiredError();
  }

  const pendingRefresh = performTokenRefresh(refreshToken);

  refreshPromise = pendingRefresh;

  try {
    return await pendingRefresh;
  } catch (error) {
    if (isSessionRejected(error)) {
      invalidateSession();
    }

    // Network failures and server errors are not
    // automatically treated as revoked sessions.
    throw error;
  } finally {
    if (refreshPromise === pendingRefresh) {
      refreshPromise = null;
    }
  }
};

// ======================================================
// ENSURE VALID ACCESS TOKEN
// ======================================================

export const ensureValidAccessToken = async (
  thresholdSeconds = 60
): Promise<string> => {
  // If refresh is already underway, wait for it.
  if (refreshPromise) {
    return refreshPromise;
  }

  const accessToken = tokenService.getAccessToken();

  if (
    accessToken &&
    !authToken.isExpiringSoon(
      accessToken,
      thresholdSeconds
    )
  ) {
    return accessToken;
  }

  return refreshAccessToken();
};

// ======================================================
// REQUEST INTERCEPTOR
// ======================================================

api.interceptors.request.use(
  async (
    config: InternalAxiosRequestConfig
  ) => {
    const accessToken = tokenService.getAccessToken();
    const refreshToken = tokenService.getRefreshToken();

    // Public authentication requests can proceed
    // without an existing session.
    if (!refreshToken) {
      if (accessToken && !authToken.isExpired(accessToken)) {
        config.headers.Authorization =
          `Bearer ${accessToken}`;
      }

      return config;
    }

    // Only attempt proactive refresh when an
    // access token is missing or expired.
    // The session monitor handles early refresh.
    const validToken = await ensureValidAccessToken(0);

    config.headers.Authorization =
      `Bearer ${validToken}`;

    return config;
  },
  (error) => Promise.reject(error)
);

// ======================================================
// RESPONSE INTERCEPTOR
// ======================================================

api.interceptors.response.use(
  (response) => response,

  async (error: AxiosError) => {
    const originalRequest =
      error.config as RetryableRequestConfig | undefined;

    if (
      error.response?.status !== 401 ||
      !originalRequest
    ) {
      return Promise.reject(error);
    }

    if (
      originalRequest.url?.includes(
        "/auth/refresh-token"
      )
    ) {
      return Promise.reject(error);
    }

    if (originalRequest._retry) {
      invalidateSession();
      return Promise.reject(error);
    }

    // Do not refresh an unauthenticated login,
    // registration, or OTP request.
    const refreshToken = tokenService.getRefreshToken();

    if (!refreshToken) {
      return Promise.reject(error);
    }

    originalRequest._retry = true;

    try {
      const newAccessToken =
        await refreshAccessToken();

      originalRequest.headers.Authorization =
        `Bearer ${newAccessToken}`;

      return api.request(originalRequest);
    } catch (refreshError) {
      return Promise.reject(refreshError);
    }
  }
);

export default api;
