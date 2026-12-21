import {
    Link,
} from "react-router-dom";

interface Props {
    title?: string;

    message?: string;

    onRetry?: () => void;
}

export default function AccessDenied({
    title = "Access denied",

    message =
        "You do not have permission to access this workspace.",

    onRetry,
}: Props) {
    return (
        <div className="
            flex min-h-[60vh]
            items-center justify-center
            px-4 py-10
        ">
            <div className="
                w-full max-w-lg
                rounded-2xl border
                border-gray-200
                bg-white p-8
                text-center
                dark:border-gray-800
                dark:bg-gray-900
            ">
                <div className="
                    mx-auto mb-5 flex
                    h-16 w-16
                    items-center justify-center
                    rounded-full
                    bg-gray-100
                    text-gray-600
                    dark:bg-gray-800
                    dark:text-gray-300
                ">
                    <svg
                        width="30"
                        height="30"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                    >
                        <rect
                            x="3"
                            y="11"
                            width="18"
                            height="10"
                            rx="2"
                        />

                        <path
                            d="M7 11V7a5 5 0 0 1 10 0v4"
                        />

                        <path d="M12 15v2" />
                    </svg>
                </div>

                <h1 className="
                    text-xl font-semibold
                    text-gray-800
                    dark:text-white
                ">
                    {title}
                </h1>

                <p className="
                    mt-3 text-sm leading-6
                    text-gray-500
                    dark:text-gray-400
                ">
                    {message}
                </p>

                <div className="
                    mt-6 flex flex-wrap
                    justify-center gap-3
                ">
                    {onRetry && (
                        <button
                            type="button"

                            onClick={onRetry}

                            className="
                                rounded-lg border
                                border-gray-300
                                px-4 py-2
                                text-sm font-medium
                                dark:border-gray-700
                                dark:text-gray-300
                            "
                        >
                            Retry
                        </button>
                    )}

                    <Link
                        to="/"

                        className="
                            rounded-lg
                            bg-brand-500
                            px-4 py-2
                            text-sm font-medium
                            text-white
                            hover:bg-brand-600
                        "
                    >
                        Back to dashboard
                    </Link>
                </div>
            </div>
        </div>
    );
}