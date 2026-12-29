import { Link } from "react-router-dom";

interface BackButtonProps {
    to: string;
    label?: string;
    className?: string;
}

export default function BackButton({
    to,
    label = "Back",
    className = "",
}: BackButtonProps) {

    return (
        <Link
            to={to}
            className={`
                inline-flex items-center justify-center
                gap-2 rounded-lg border
                border-gray-300 bg-white
                px-3 py-2 text-sm font-medium
                text-gray-700
                transition-colors
                hover:bg-gray-50
                dark:border-gray-700
                dark:bg-gray-800
                dark:text-gray-300
                dark:hover:bg-gray-700
                ${className}
            `}
        >
            <svg
                className="h-4 w-4"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
            >
                <path d="m12 19-7-7 7-7" />
                <path d="M5 12h14" />
            </svg>

            {label}
        </Link>
    );
}