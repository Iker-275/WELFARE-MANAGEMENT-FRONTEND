import { useContext } from "react";

import {
    WelfareWorkflowBuilderContext,
} from "../context/WelfareWorkflowBuilderContext";

export function useWelfareWorkflowBuilder() {
    const context = useContext(
        WelfareWorkflowBuilderContext,
    );

    if (!context) {
        throw new Error(
            "useWelfareWorkflowBuilder must be used within WelfareWorkflowBuilderProvider.",
        );
    }

    return context;
}