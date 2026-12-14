import { useContext } from "react";

import {
    OrganizationPositionContext,
} from "../context/OrganizationPositionContext";

export const useOrganizationPosition = () => {

    const context = useContext(
        OrganizationPositionContext
    );

    if (!context) {

        throw new Error(
            "useOrganizationPosition must be used within OrganizationPositionProvider"
        );
    }

    return context;
};