import type {
    WelfarePublicationPreview as Preview,
    WelfarePublicationIssue,
} from "../../types/WelfareWorkflowType";

function PublicationIssue({
    issue,
    warning = false,
}: {
    issue: WelfarePublicationIssue;
    warning?: boolean;
}) {
    return (
        <div
            className={`rounded-lg border p-3 ${
                warning
                    ? "border-amber-200 bg-amber-50 dark:border-amber-500/30 dark:bg-amber-500/5"
                    : "border-red-200 bg-red-50 dark:border-red-500/30 dark:bg-red-500/5"
            }`}
        >
            <p
                className={`text-sm font-medium ${
                    warning
                        ? "text-amber-800 dark:text-amber-400"
                        : "text-red-700 dark:text-red-400"
                }`}
            >
                {issue.message}
            </p>

            <p className="mt-1 text-xs text-gray-500">
                {issue.code}
            </p>

            {issue.stageName && (
                <p className="mt-1 text-xs text-gray-600 dark:text-gray-400">
                    Stage: {issue.stageName}
                </p>
            )}
        </div>
    );
}

export default function WelfarePublicationPreview({
    preview,
}: {
    preview: Preview;
}) {
    return (
        <section className="space-y-4 rounded-xl border border-gray-200 p-5 dark:border-gray-700">
            <div className="flex items-center justify-between">
                <h3 className="font-semibold text-gray-800 dark:text-white">
                    Publication validation
                </h3>

                <span
                    className={`rounded-full px-3 py-1 text-xs font-medium ${
                        preview.valid
                            ? "bg-green-100 text-green-700"
                            : "bg-red-100 text-red-700"
                    }`}
                >
                    {preview.valid
                        ? "Validation passed"
                        : "Validation failed"}
                </span>
            </div>

            <div className="grid grid-cols-2 gap-4">
                <div className="rounded-lg bg-gray-50 p-4 dark:bg-gray-800">
                    <p className="text-xs text-gray-500">
                        Errors
                    </p>

                    <p className="mt-1 text-2xl font-semibold text-gray-800 dark:text-white">
                        {preview.errors.length}
                    </p>
                </div>

                <div className="rounded-lg bg-gray-50 p-4 dark:bg-gray-800">
                    <p className="text-xs text-gray-500">
                        Warnings
                    </p>

                    <p className="mt-1 text-2xl font-semibold text-gray-800 dark:text-white">
                        {preview.warnings.length}
                    </p>
                </div>
            </div>

            {preview.errors.map((issue, index) => (
                <PublicationIssue
                    key={`${issue.code}-${index}`}
                    issue={issue}
                />
            ))}

            {preview.warnings.map((issue, index) => (
                <PublicationIssue
                    key={`${issue.code}-${index}`}
                    issue={issue}
                    warning
                />
            ))}

            {preview.valid && (
                <p className="text-sm text-green-700 dark:text-green-400">
                    The backend has validated this
                    configuration. You can now publish
                    this workflow version.
                </p>
            )}
        </section>
    );
}