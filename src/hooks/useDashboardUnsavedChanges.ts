import {
    useCallback,
    useEffect,
} from "react";

export default function useDashboardUnsavedChanges(
    dirty: boolean,
) {
    useEffect(() => {
        if (!dirty) {
            return;
        }

        function beforeUnload(
            event: BeforeUnloadEvent,
        ) {
            event.preventDefault();
            event.returnValue = "";
        }

        window.addEventListener(
            "beforeunload",
            beforeUnload,
        );

        return () => {
            window.removeEventListener(
                "beforeunload",
                beforeUnload,
            );
        };

    }, [dirty]);

    const confirmDiscard = useCallback(
        (
            message =
                "You have unsaved dashboard changes. " +
                "Discard these changes and continue?",
        ): boolean => {
            return (
                !dirty ||
                window.confirm(message)
            );
        },
        [dirty],
    );

    return {
        dirty,
        confirmDiscard,
    };
}