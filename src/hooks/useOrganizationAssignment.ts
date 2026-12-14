import { useContext } from "react";

import {
    OrganizationAssignmentContext,
} from "../context/OrganizationAssignmentContext";

export const useOrganizationAssignment = () => {

    const context = useContext(
        OrganizationAssignmentContext
    );

    if (!context) {

        throw new Error(
            "useOrganizationAssignment must be used within OrganizationAssignmentProvider"
        );
    }

    return context;
};