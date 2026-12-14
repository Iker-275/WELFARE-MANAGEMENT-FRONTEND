import { useContext } from "react";

import {
    WelfareWorkflowContext,
} from "../context/WelfareWorkflowContext";

export function useWelfareWorkflow() {
    const context = useContext(WelfareWorkflowContext);

    if (!context) {
        throw new Error(
            "useWelfareWorkflow must be used within WelfareWorkflowProvider.",
        );
    }

    return context;
}