import axios from "axios";


interface ApiErrorBody {
    message?: string;

    error?: string | {
        message?: string;
    };
}


export function getMemberManagementError(
    error: unknown,
    fallback = "Unable to complete the request.",
): string {
    if (axios.isAxiosError<ApiErrorBody>(error)) {
        const response =
            error.response?.data;

        if (response?.message) {
            return response.message;
        }

        if (typeof response?.error === "string") {
            return response.error;
        }

        if (
            response?.error &&
            typeof response.error === "object" &&
            response.error.message
        ) {
            return response.error.message;
        }

        return error.message || fallback;
    }

    if (error instanceof Error) {
        return error.message || fallback;
    }

    return fallback;
}