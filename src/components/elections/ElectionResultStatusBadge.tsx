import type {
    ElectionResultStatus,
} from "../../types/ElectionType";

interface Props {
    status: ElectionResultStatus | null;
}

export default function ElectionResultStatusBadge({
    status,
}: Props) {

    const configuration = {

        ELECTED: {
            label: "Elected",

            className:
                "bg-green-50 text-green-700 " +
                "dark:bg-green-500/10 dark:text-green-400",
        },

        NOT_ELECTED: {
            label: "Not Elected",

            className:
                "bg-gray-100 text-gray-600 " +
                "dark:bg-gray-800 dark:text-gray-400",
        },

        TIED: {
            label: "Tied",

            className:
                "bg-amber-50 text-amber-700 " +
                "dark:bg-amber-500/10 dark:text-amber-400",
        },
    };

    const item = status
        ? configuration[status]
        : {
            label: "Not Calculated",

            className:
                "bg-gray-100 text-gray-500 " +
                "dark:bg-gray-800 dark:text-gray-400",
        };

    return (
        <span
            className={[
                "inline-flex whitespace-nowrap rounded-full",
                "px-2.5 py-1 text-xs font-medium",
                item.className,
            ].join(" ")}
        >
            {item.label}
        </span>
    );
}