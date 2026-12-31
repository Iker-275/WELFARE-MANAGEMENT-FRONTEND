export const reportStyles = {
    panel: `
        rounded-2xl border border-gray-200
        bg-white p-5
        dark:border-gray-800 dark:bg-gray-900
    `,

    input: `
        h-11 w-full rounded-lg
        border border-gray-300 bg-transparent
        px-3 text-sm text-gray-800
        outline-none focus:border-brand-500
        dark:border-gray-700 dark:text-gray-200
        dark:bg-gray-900
        disabled:cursor-not-allowed
        disabled:opacity-60
    `,

    label: `
        mb-1.5 block text-sm font-medium
        text-gray-700 dark:text-gray-300
    `,

    primaryButton: `
        inline-flex items-center justify-center
        gap-2 rounded-lg bg-brand-500
        px-4 py-2.5 text-sm font-medium
        text-white hover:bg-brand-600
        disabled:cursor-not-allowed
        disabled:opacity-50
    `,

    secondaryButton: `
        inline-flex items-center justify-center
        gap-2 rounded-lg border border-gray-300
        bg-white px-4 py-2.5 text-sm
        font-medium text-gray-700
        hover:bg-gray-50
        dark:border-gray-700 dark:bg-gray-900
        dark:text-gray-300
        dark:hover:bg-gray-800
        disabled:cursor-not-allowed
        disabled:opacity-50
    `,

    error: `
        rounded-lg border border-red-200
        bg-red-50 p-3 text-sm text-red-700
        dark:border-red-900
        dark:bg-red-950/30
        dark:text-red-400
    `,
};