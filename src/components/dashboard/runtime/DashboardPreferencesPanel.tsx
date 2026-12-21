import {
    useRef,
    useState,
} from "react";

import dashboardRuntimeService
    from "../../../api/DashboardRuntimeApi";

import type {
    DashboardConfiguration,
    DashboardFilters,
    SaveDashboardPreferencesDto,
} from "../../../types/DashboardRuntimeType";

import {
    getDashboardError,
    sanitizeDashboardFilters,
    validateRuntimeFilters,
} from "../../../utils/dashboardRuntimeUtils";

// ======================================================
// PROPS
// ======================================================

interface Props {
    configuration: DashboardConfiguration;

    appliedFilters: DashboardFilters;

    isPreferred: boolean;

    disabled?: boolean;

    onSaved: () => void;

    onReset: () => void;
}

type PreferenceAction =
    | "FILTERS"
    | "DEFAULT"
    | "RESET";

// ======================================================
// STYLES
// ======================================================

const buttonClass =
    "rounded-lg border border-gray-300 px-4 py-2 " +
    "text-sm font-medium text-gray-700 " +
    "hover:bg-gray-50 dark:border-gray-700 " +
    "dark:text-gray-200 dark:hover:bg-gray-800 " +
    "disabled:cursor-not-allowed disabled:opacity-50";

// ======================================================
// COMPONENT
// ======================================================

export default function DashboardPreferencesPanel({
    configuration,
    appliedFilters,
    isPreferred,
    disabled = false,
    onSaved,
    onReset,
}: Props) {

    const [action, setAction] =
        useState<PreferenceAction | null>(
            null,
        );

    const [error, setError] =
        useState<string | null>(
            null,
        );

    const [success, setSuccess] =
        useState<string | null>(
            null,
        );

    // Prevent overlapping requests even before
    // React has rendered the updated disabled state.

    const requestInProgress =
        useRef(false);

    const saving =
        action !== null;

    const blocked =
        disabled || saving;

    // ==================================================
    // SHARED PREFERENCE MUTATION
    // ==================================================

    async function perform(
        nextAction: PreferenceAction,

        operation: () => Promise<unknown>,

        message: string,

        onComplete: () => void,
    ) {
        if (
            disabled ||
            requestInProgress.current
        ) {
            return;
        }

        requestInProgress.current =
            true;

        setAction(nextAction);
        setError(null);
        setSuccess(null);

        try {
            await operation();

            setSuccess(message);

            onComplete();

        } catch (error) {
            setError(
                getDashboardError(error),
            );

        } finally {
            requestInProgress.current =
                false;

            setAction(null);
        }
    }

    // ==================================================
    // SAVE PARTIAL PREFERENCES
    // ==================================================

    async function save(
        nextAction: PreferenceAction,

        payload: SaveDashboardPreferencesDto,

        message: string,
    ) {
        await perform(
            nextAction,

            () =>
                dashboardRuntimeService
                    .savePreferences(
                        configuration.id,

                        payload,
                    ),

            message,

            onSaved,
        );
    }

    // ==================================================
    // SAVE APPLIED FILTERS
    // ==================================================

    async function saveFilters() {
        if (blocked) {
            return;
        }

        const filters =
            sanitizeDashboardFilters(
                appliedFilters,

                configuration.filterConfig
                    .enabledFilters,
            );

        const validationError =
            validateRuntimeFilters(filters);

        if (validationError) {
            setSuccess(null);

            setError(validationError);

            return;
        }

        await save(
            "FILTERS",

            {
                filterConfig:
                    filters,
            },

            "Dashboard filters saved successfully.",
        );
    }

    // ==================================================
    // TOGGLE PERSONAL DEFAULT DASHBOARD
    // ==================================================

    async function toggleDefault() {
        if (blocked) {
            return;
        }

        await save(
            "DEFAULT",

            {
                isDefault:
                    !isPreferred,
            },

            isPreferred

                ? "Default dashboard preference removed."

                : "Default dashboard preference saved.",
        );
    }

    // ==================================================
    // RESET ALL PERSONAL PREFERENCES
    // ==================================================

    async function reset() {
        if (blocked) {
            return;
        }

        if (!window.confirm(
            "Reset your saved filters, default dashboard " +
            "selection and presentation preferences?",
        )) {
            return;
        }

        await perform(
            "RESET",

            () =>
                dashboardRuntimeService
                    .resetPreferences(
                        configuration.id,
                    ),

            "Dashboard preferences reset.",

            onReset,
        );
    }

    // ==================================================
    // RENDER
    // ==================================================

    return (
        <section
            aria-busy={saving}

            className="
                rounded-xl border border-gray-200
                bg-white p-4
                dark:border-gray-800
                dark:bg-white/[0.03]
            "
        >
            <div className="
                flex flex-wrap items-center
                justify-between gap-4
            ">
                {/* PREFERENCE INFORMATION */}

                <div>
                    <div className="
                        flex flex-wrap
                        items-center gap-2
                    ">
                        <h3 className="
                            text-sm font-semibold
                            text-gray-800
                            dark:text-white
                        ">
                            Personal preferences
                        </h3>

                        {isPreferred && (
                            <span className="
                                rounded-full
                                bg-brand-50
                                px-2 py-1 text-xs
                                font-medium
                                text-brand-600
                                dark:bg-brand-500/10
                                dark:text-brand-400
                            ">
                                Preferred dashboard
                            </span>
                        )}
                    </div>

                    <p className="
                        mt-1 text-xs
                        text-gray-500
                        dark:text-gray-400
                    ">
                        Preferences apply only
                        to your account.
                    </p>

                    <p className="
                        mt-1 text-xs
                        text-gray-500
                        dark:text-gray-400
                    ">
                        Saving filters does not change
                        your default dashboard selection.
                    </p>
                </div>

                {/* PREFERENCE ACTIONS */}

                <div className="
                    flex flex-wrap gap-2
                ">
                    <button
                        type="button"

                        className={buttonClass}

                        disabled={blocked}

                        onClick={() => {
                            void saveFilters();
                        }}
                    >
                        {action === "FILTERS"

                            ? "Saving filters..."

                            : "Save applied filters"}
                    </button>

                    <button
                        type="button"

                        className={buttonClass}

                        disabled={blocked}

                        onClick={() => {
                            void toggleDefault();
                        }}
                    >
                        {action === "DEFAULT"

                            ? "Saving..."

                            : isPreferred

                                ? "Remove default preference"

                                : "Set as default"}
                    </button>

                    <button
                        type="button"

                        className={buttonClass}

                        disabled={blocked}

                        onClick={() => {
                            void reset();
                        }}
                    >
                        {action === "RESET"

                            ? "Resetting..."

                            : "Reset preferences"}
                    </button>
                </div>
            </div>

            {/* ERROR FEEDBACK */}

            {error && (
                <p
                    role="alert"

                    className="
                        mt-3 rounded-lg
                        bg-red-50 p-3
                        text-sm text-red-600
                        dark:bg-red-500/10
                        dark:text-red-400
                    "
                >
                    {error}
                </p>
            )}

            {/* SUCCESS FEEDBACK */}

            {success && (
                <p
                    role="status"

                    className="
                        mt-3 rounded-lg
                        bg-green-50 p-3
                        text-sm text-green-700
                        dark:bg-green-500/10
                        dark:text-green-400
                    "
                >
                    {success}
                </p>
            )}
        </section>
    );
}