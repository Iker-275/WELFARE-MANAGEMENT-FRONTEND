import ComponentCard from "../common/ComponentCard";

import WelfareClaimAttachments from
    "./WelfareClaimAttachments";

import type {
    ClaimAttachment,
} from "../../types/WelfareClaimApiType";

interface Props {
    claimId: string;

    attachments?: ClaimAttachment[];

    title?: string;

    loading?: boolean;

    error?: string | null;
}

export default function WelfareClaimReviewDocuments({
    claimId,
    attachments,
    title = "Supporting Documents",
    loading = false,
    error = null,
}: Props) {
    const documents = attachments?.filter(
        (attachment) =>
            attachment.claimId === claimId &&
            !attachment.removedAt,
    );

    return (
        <ComponentCard title={title}>
            <div className="space-y-4">
                {error ? (
                    <div
                        role="alert"
                        className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-600 dark:border-red-500/30 dark:bg-red-500/10"
                    >
                        {error}
                    </div>
                ) : loading ? (
                    <p className="py-6 text-center text-sm text-gray-500">
                        Loading supporting documents...
                    </p>
                ) : documents === undefined ? (
                    <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-700 dark:border-amber-500/30 dark:bg-amber-500/10">
                        Supporting document information
                        is unavailable. Refresh the claim
                        before recording your decision.
                    </div>
                ) : documents.length === 0 ? (
                    <div className="rounded-lg border border-dashed border-gray-300 p-6 text-center dark:border-gray-700">
                        <p className="text-sm text-gray-500">
                            No supporting documents were
                            attached to this claim.
                        </p>
                    </div>
                ) : (
                    <>
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <p className="text-sm text-gray-500">
                                Review the documents submitted
                                by the claimant before recording
                                your decision.
                            </p>

                            <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-600 dark:bg-gray-800 dark:text-gray-300">
                                {documents.length}{" "}
                                {documents.length === 1
                                    ? "document"
                                    : "documents"}
                            </span>
                        </div>

                        <WelfareClaimAttachments
                            key={claimId}
                            claimId={claimId}
                            attachments={documents}
                            editable={false}
                            loading={false}
                        />
                    </>
                )}
            </div>
        </ComponentCard>
    );
}