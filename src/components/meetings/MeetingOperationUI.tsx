import type {
    ButtonHTMLAttributes,
    ReactNode,
} from "react";

export const meetingInputClass =
    "h-11 w-full rounded-lg border " +
    "border-gray-300 bg-transparent px-3 " +
    "text-sm text-gray-800 outline-none " +
    "focus:border-brand-500 " +
    "dark:border-gray-700 dark:text-white/90";

export const meetingTextareaClass =
    "w-full rounded-lg border " +
    "border-gray-300 bg-transparent p-3 " +
    "text-sm text-gray-800 outline-none " +
    "focus:border-brand-500 " +
    "dark:border-gray-700 dark:text-white/90";

export const meetingTableHeaderClass =
    "whitespace-nowrap px-4 py-3 text-left " +
    "text-xs font-medium uppercase text-gray-500";

export const meetingTableCellClass =
    "px-4 py-4 text-sm text-gray-700 " +
    "dark:text-gray-300";

export function OperationButton({
    children,
    variant = "primary",
    className = "",
    ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
    variant?: "primary" | "secondary" | "danger";
}) {
    const styles = {
        primary:
            "bg-brand-500 text-white hover:bg-brand-600",

        secondary:
            "border border-gray-300 text-gray-700 " +
            "dark:border-gray-700 dark:text-gray-300",

        danger:
            "bg-red-50 text-red-600 dark:bg-red-500/10",
    };

    return (
        <button
            type="button"
            {...props}
            className={`
                rounded-lg px-4 py-2
                text-sm font-medium
                disabled:cursor-not-allowed
                disabled:opacity-50
                ${styles[variant]}
                ${className}
            `}
        >
            {children}
        </button>
    );
}

export function OperationFeedback({
    error,
    message,
}: {
    error?: string;
    message?: string;
}) {
    return (
        <>
            {error && (
                <div
                    role="alert"
                    className="
                        rounded-lg bg-red-50
                        p-3 text-sm text-red-600
                        dark:bg-red-500/10
                    "
                >
                    {error}
                </div>
            )}

            {message && (
                <div
                    role="status"
                    className="
                        rounded-lg bg-green-50
                        p-3 text-sm text-green-700
                        dark:bg-green-500/10
                    "
                >
                    {message}
                </div>
            )}
        </>
    );
}

export function OperationField({
    label,
    children,
}: {
    label: string;
    children: ReactNode;
}) {
    return (
        <label className="block space-y-2">
            <span className="
                text-sm font-medium
                text-gray-700 dark:text-gray-300
            ">
                {label}
            </span>

            {children}
        </label>
    );
}

export function OperationEmpty({
    children,
}: {
    children: ReactNode;
}) {
    return (
        <div className="
            rounded-lg border border-dashed
            border-gray-200 p-8 text-center
            text-sm text-gray-500
            dark:border-gray-700
        ">
            {children}
        </div>
    );
}