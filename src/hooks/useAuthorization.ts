import {
    useContext,
} from "react";

import {
    AuthorizationContext,
} from "../context/AuthorizationContext";

export function useAuthorization() {
    const context =
        useContext(
            AuthorizationContext,
        );

    if (!context) {
        throw new Error(
            "useAuthorization must be used inside AuthorizationProvider.",
        );
    }

    return context;
}

export default useAuthorization;