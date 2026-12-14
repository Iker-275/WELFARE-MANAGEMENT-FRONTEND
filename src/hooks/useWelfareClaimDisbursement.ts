import { useContext } from "react";

import {
    WelfareClaimDisbursementContext,
} from "../context/WelfareClaimDisbursementContext";

export function useWelfareClaimDisbursement() {
    const context = useContext(
        WelfareClaimDisbursementContext,
    );

    if (!context) {
        throw new Error(
            "useWelfareClaimDisbursement must be used within WelfareClaimDisbursementProvider",
        );
    }

    return context;
}