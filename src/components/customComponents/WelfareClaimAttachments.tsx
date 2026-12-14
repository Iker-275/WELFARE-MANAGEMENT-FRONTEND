import {
    useEffect,
    useRef,
    useState,
} from "react";

import welfareClaimService from
    "../../api/WelfareClaimApi";

import type {
    ClaimAttachment,
} from "../../types/WelfareClaimApiType";

import {
    OrganizationFeedback,
    OrganizationConfirmation,
    organizationSecondaryButtonClass,
} from "./OrganizationSharedComponents";

import {
    formatClaimDate,
    formatClaimEnum,
} from "../../utils/welfareClaimUtils";

interface Props {
    claimId: string;
    attachments: ClaimAttachment[];

    editable?: boolean;
    loading?: boolean;

    onRemove?: (
        attachmentId: string,
    ) => Promise<boolean>;
}

interface Preview {
    url: string;
    name: string;
    mimeType: string;
}

export default function WelfareClaimAttachments({
    claimId,
    attachments,
    editable = false,
    loading = false,
    onRemove,
}: Props) {
    const [preview, setPreview] =
        useState<Preview | null>(null);

    const [busy, setBusy] =
        useState<string | null>(null);

    const [error, setError] =
        useState<string | null>(null);

    const [removeTarget, setRemoveTarget] =
        useState<ClaimAttachment | null>(null);

    const previewRequest = useRef(0);

    useEffect(() => {
        return () => {
            if (preview?.url) {
                URL.revokeObjectURL(preview.url);
            }
        };
    }, [preview]);

    useEffect(() => {
        return () => {
            previewRequest.current++;
        };
    }, [claimId]);

    async function readError(err: unknown) {
        const response = (
            err as {
                response?: {
                    data?: unknown;
                };
            }
        )?.response;

        if (response?.data instanceof Blob) {
            try {
                const body = JSON.parse(
                    await response.data.text(),
                );

                if (typeof body.message === "string") {
                    return body.message;
                }
            } catch {
                // Use fallback below.
            }
        }

        return err instanceof Error
            ? err.message
            : "Unable to retrieve the document.";
    }

    async function viewFile(
        attachment: ClaimAttachment,
    ) {
        const requestId = ++previewRequest.current;

        setBusy(attachment.id);
        setError(null);

        try {
            const blob =
                await welfareClaimService.viewAttachment(
                    claimId,
                    attachment.id,
                );

            if (
                requestId !== previewRequest.current
            ) {
                return;
            }

            if (
                ![
                    "application/pdf",
                    "image/jpeg",
                    "image/png",
                ].includes(blob.type)
            ) {
                throw new Error(
                    "Unsupported document preview type.",
                );
            }

            setPreview({
                url: URL.createObjectURL(blob),
                name:
                    attachment.file?.originalName ||
                    "Supporting document",
                mimeType: blob.type,
            });
        } catch (err) {
            if (
                requestId === previewRequest.current
            ) {
                setError(await readError(err));
            }
        } finally {
            if (
                requestId === previewRequest.current
            ) {
                setBusy(null);
            }
        }
    }

    async function downloadFile(
        attachment: ClaimAttachment,
    ) {
        setBusy(attachment.id);
        setError(null);

        try {
            const blob =
                await welfareClaimService.downloadAttachment(
                    claimId,
                    attachment.id,
                );

            const url = URL.createObjectURL(blob);

            const anchor =
                document.createElement("a");

            anchor.href = url;

            anchor.download =
                attachment.file?.originalName ||
                `attachment-${attachment.id}`;

            document.body.appendChild(anchor);

            anchor.click();
            anchor.remove();

            window.setTimeout(() => {
                URL.revokeObjectURL(url);
            }, 1000);
        } catch (err) {
            setError(await readError(err));
        } finally {
            setBusy(null);
        }
    }

    const activeAttachments = attachments.filter(
        (attachment) => !attachment.removedAt,
    );

    return (
        <div className="space-y-4">
            <OrganizationFeedback error={error} />

            {loading ? (
                <p className="text-sm text-gray-500">
                    Loading supporting documents...
                </p>
            ) : activeAttachments.length === 0 ? (
                <p className="rounded-lg border border-dashed border-gray-300 p-6 text-center text-sm text-gray-500 dark:border-gray-700">
                    No supporting documents found.
                </p>
            ) : (
                activeAttachments.map((attachment) => (
                    <div
                        key={attachment.id}
                        className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-gray-200 p-4 dark:border-gray-800"
                    >
                        <div className="min-w-0">
                            <p className="break-all font-medium text-gray-800 dark:text-white">
                                {attachment.file?.originalName ||
                                    "Supporting document"}
                            </p>

                            <p className="text-xs text-gray-500">
                                {formatClaimEnum(
                                    attachment.documentType,
                                )}
                                {" · "}
                                {formatClaimDate(
                                    attachment.createdAt,
                                )}
                            </p>

                            {attachment.description && (
                                <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
                                    {attachment.description}
                                </p>
                            )}
                        </div>

                        <div className="flex flex-wrap gap-2">
                            <button
                                type="button"
                                disabled={busy !== null}
                                className={organizationSecondaryButtonClass}
                                onClick={() =>
                                    viewFile(attachment)
                                }
                            >
                                View
                            </button>

                            <button
                                type="button"
                                disabled={busy !== null}
                                className={organizationSecondaryButtonClass}
                                onClick={() =>
                                    downloadFile(attachment)
                                }
                            >
                                Download
                            </button>

                            {editable && onRemove && (
                                <button
                                    type="button"
                                    disabled={busy !== null}
                                    className="rounded-lg border border-red-200 px-3 py-2 text-sm text-red-600"
                                    onClick={() =>
                                        setRemoveTarget(
                                            attachment,
                                        )
                                    }
                                >
                                    Remove
                                </button>
                            )}
                        </div>
                    </div>
                ))
            )}

            {preview && (
                <div
                    role="dialog"
                    aria-modal="true"
                    aria-label="Document preview"
                    className="fixed inset-0 z-[99999] flex items-center justify-center bg-black/70 p-4"
                >
                    <div className="flex h-[85vh] w-full max-w-5xl flex-col overflow-hidden rounded-xl bg-white dark:bg-gray-900">
                        <div className="flex items-center justify-between gap-3 border-b p-4 dark:border-gray-800">
                            <h3 className="truncate font-semibold dark:text-white">
                                {preview.name}
                            </h3>

                            <button
                                type="button"
                                className={organizationSecondaryButtonClass}
                                onClick={() =>
                                    setPreview(null)
                                }
                            >
                                Close
                            </button>
                        </div>

                        {preview.mimeType ===
                        "application/pdf" ? (
                            <iframe
                                title={preview.name}
                                src={preview.url}
                                className="h-full w-full"
                            />
                        ) : (
                            <div className="flex flex-1 items-center justify-center overflow-auto p-4">
                                <img
                                    src={preview.url}
                                    alt={preview.name}
                                    className="max-h-full max-w-full object-contain"
                                />
                            </div>
                        )}
                    </div>
                </div>
            )}

            {removeTarget && onRemove && (
                <OrganizationConfirmation
                    title="Remove supporting document"
                    description="Are you sure you want to remove this document from your claim?"
                    confirmLabel="Remove"
                    onConfirm={() =>
                        onRemove(removeTarget.id)
                    }
                    onClose={() =>
                        setRemoveTarget(null)
                    }
                />
            )}
        </div>
    );
}