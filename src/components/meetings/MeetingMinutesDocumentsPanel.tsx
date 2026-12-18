import {
    useCallback,
    useState,
} from "react";

import type {
    FormEvent,
} from "react";

import meetingOperationsService
    from "../../api/MeetingOperationsApi";

import {
    useMeetingResource,
} from "../../hooks/useMeetingResource";

import {
    openMeetingDocument,
} from "../../utils/meetingDocuments";

import {
    getApiError,
} from "../../utils/apiError";

import type {
    Meeting,
} from "../../types/MeetingType";

import type {
    MeetingMinutes,
    MeetingMinutesDocument,
    MeetingMinutesDocumentType,
} from "../../types/MeetingOperationsType";

import {
    OperationButton,
    OperationFeedback,
    OperationField,
    OperationEmpty,
    meetingInputClass,
    meetingTextareaClass,
} from "./MeetingOperationUI";

interface Props {
    meeting: Meeting;
    minutes: MeetingMinutes;
    canManageMinutes: boolean;
    canPublishMinutes: boolean;
    onChanged: () => Promise<unknown>;
}

const documentTypes = [
    {
        value: "OFFICIAL_MINUTES",
        label: "Official Minutes",
    },
    {
        value: "SIGNED_MINUTES",
        label: "Signed Minutes",
    },
    {
        value: "SUPPORTING_DOCUMENT",
        label: "Supporting Document",
    },
] as const;

export default function MeetingMinutesDocumentsPanel({
    meeting,
    minutes,
    canManageMinutes,
    canPublishMinutes,
    onChanged,
}: Props) {
    const [includeHistory, setIncludeHistory] =
        useState(false);

    const [page, setPage] =
        useState(1);

    const loader = useCallback(
        () =>
            meetingOperationsService.getDocuments(
                meeting.id,
                {
                    page,
                    limit: 20,
                    includeHistory,
                },
            ),
        [meeting.id, page, includeHistory],
    );

    const resource =
        useMeetingResource(loader);

    const [formOpen, setFormOpen] =
        useState(false);

    const [replacement, setReplacement] =
        useState<MeetingMinutesDocument | null>(
            null,
        );

    const [file, setFile] =
        useState<File | null>(null);

    const [title, setTitle] =
        useState("");

    const [description, setDescription] =
        useState("");

    const [documentType, setDocumentType] =
        useState<MeetingMinutesDocumentType>(
            "OFFICIAL_MINUTES",
        );

    const draftEditable =
        canManageMinutes &&
        minutes.status === "DRAFT" &&
        [
            "IN_PROGRESS",
            "COMPLETED",
        ].includes(meeting.status);

    const canReplace =
        canPublishMinutes;

    function openForm(
        document?: MeetingMinutesDocument,
    ) {
        setReplacement(document ?? null);
        setTitle(document?.title ?? "");
        setDescription(
            document?.description ?? "",
        );

        setDocumentType(
            document?.documentType ??
            "OFFICIAL_MINUTES",
        );

        setFile(null);
        setFormOpen(true);
    }

    async function upload(
        event: FormEvent<HTMLFormElement>,
    ) {
        event.preventDefault();

        if (
            !file ||
            !title.trim()
        ) {
            resource.setError(
                "Select a document and enter its title.",
            );

            return;
        }

        if (
            !/\.(pdf|doc|docx)$/i.test(file.name)
        ) {
            resource.setError(
                "Only PDF and Word documents are supported.",
            );

            return;
        }

        if (
            replacement &&
            minutes.status === "PUBLISHED" &&
            !window.confirm(
                "Replace this published document? Members will immediately see the new version.",
            )
        ) {
            return;
        }

        const payload = {
            file,
            title: title.trim(),
            description: description.trim(),
            documentType,
        };

        const success =
            await resource.mutate(() =>
                replacement
                    ? meetingOperationsService.replaceDocument(
                        meeting.id,
                        replacement.id,
                        payload,
                    )
                    : meetingOperationsService.uploadDocument(
                        meeting.id,
                        payload,
                    ),
            );

        if (success) {
            setFormOpen(false);
            setFile(null);

            await onChanged();
        }
    }

    async function remove(
        document: MeetingMinutesDocument,
    ) {
        if (
            !window.confirm(
                `Remove "${document.title}"?`,
            )
        ) {
            return;
        }

        const success =
            await resource.mutate(() =>
                meetingOperationsService.removeDocument(
                    meeting.id,
                    document.id,
                ),
            );

        if (success) {
            await onChanged();
        }
    }

    async function view(
        document: MeetingMinutesDocument,
        download: boolean,
    ) {
        try {
            resource.setError("");

            await openMeetingDocument(
                meeting.id,
                document,
                download,
            );
        } catch (error) {
            resource.setError(
                getApiError(error).message,
            );
        }
    }

    const documents =
        resource.data?.data ?? [];

    return (
        <div className="space-y-5">
            <OperationFeedback
                error={resource.error}
                message={resource.message}
            />

            <div className="
                flex flex-wrap items-center
                justify-between gap-3
            ">
                <h3 className="
                    font-semibold text-gray-800
                    dark:text-white/90
                ">
                    Minutes Documents
                </h3>

                <div className="
                    flex flex-wrap items-center gap-3
                ">
                    <label className="
                        flex items-center gap-2
                        text-sm text-gray-600
                        dark:text-gray-300
                    ">
                        <input
                            type="checkbox"
                            checked={includeHistory}
                            onChange={(event) => {
                                setPage(1);

                                setIncludeHistory(
                                    event.target.checked,
                                );
                            }}
                        />

                        Include document history
                    </label>

                    {draftEditable && (
                        <OperationButton
                            disabled={resource.submitting}
                            onClick={() => openForm()}
                        >
                            Upload Document
                        </OperationButton>
                    )}
                </div>
            </div>

            {formOpen &&
                (
                    replacement
                        ? canReplace
                        : draftEditable
                ) && (
                <form
                    onSubmit={upload}
                    className="
                        space-y-4 rounded-xl
                        border border-gray-200 p-4
                        dark:border-gray-800
                    "
                >
                    <h4 className="
                        font-medium text-gray-800
                        dark:text-white/90
                    ">
                        {replacement
                            ? "Replace Document"
                            : "Upload Minutes Document"}
                    </h4>

                    <fieldset
                        disabled={resource.submitting}
                        className="space-y-4"
                    >
                        <OperationField label="Document Title *">
                            <input
                                required
                                maxLength={255}
                                className={meetingInputClass}
                                value={title}
                                onChange={(event) =>
                                    setTitle(
                                        event.target.value,
                                    )
                                }
                            />
                        </OperationField>

                        <OperationField label="Document Type">
                            <select
                                className={meetingInputClass}
                                value={documentType}
                                disabled={Boolean(replacement)}
                                onChange={(event) =>
                                    setDocumentType(
                                        event.target.value as
                                            MeetingMinutesDocumentType,
                                    )
                                }
                            >
                                {documentTypes.map(
                                    (option) => (
                                        <option
                                            key={option.value}
                                            value={option.value}
                                        >
                                            {option.label}
                                        </option>
                                    ),
                                )}
                            </select>
                        </OperationField>

                        <OperationField label="Description">
                            <textarea
                                rows={3}
                                maxLength={2000}
                                className={meetingTextareaClass}
                                value={description}
                                onChange={(event) =>
                                    setDescription(
                                        event.target.value,
                                    )
                                }
                            />
                        </OperationField>

                        <OperationField label="Select Document *">
                            <input
                                type="file"
                                required
                                accept=".pdf,.doc,.docx"
                                className="
                                    block w-full text-sm
                                    text-gray-600
                                    dark:text-gray-300
                                "
                                onChange={(event) =>
                                    setFile(
                                        event.target.files?.[0] ??
                                        null,
                                    )
                                }
                            />
                        </OperationField>
                    </fieldset>

                    <div className="
                        flex justify-end gap-3
                    ">
                        <OperationButton
                            variant="secondary"
                            disabled={resource.submitting}
                            onClick={() =>
                                setFormOpen(false)
                            }
                        >
                            Cancel
                        </OperationButton>

                        <OperationButton
                            type="submit"
                            disabled={resource.submitting}
                        >
                            {resource.submitting
                                ? "Uploading..."
                                : replacement
                                    ? "Replace Document"
                                    : "Upload Document"}
                        </OperationButton>
                    </div>
                </form>
            )}

            {resource.loading ? (
                <OperationEmpty>
                    Loading documents...
                </OperationEmpty>
            ) : !documents.length ? (
                <OperationEmpty>
                    No minutes documents available.
                </OperationEmpty>
            ) : (
                documents.map((document) => (
                    <div
                        key={document.id}
                        className="
                            flex flex-wrap items-center
                            justify-between gap-4
                            rounded-xl border
                            border-gray-200 p-4
                            dark:border-gray-800
                        "
                    >
                        <div className="min-w-0">
                            <h4 className="
                                font-medium text-gray-800
                                dark:text-white/90
                            ">
                                {document.title}
                            </h4>

                            <p className="
                                mt-1 break-all
                                text-xs text-gray-500
                            ">
                                {document.file.originalName}
                            </p>

                            <p className="
                                mt-2 text-xs text-gray-500
                            ">
                                {
                                    documentTypes.find(
                                        (item) =>
                                            item.value ===
                                            document.documentType,
                                    )?.label
                                }
                                {" · Version "}
                                {document.version}
                                {" · "}
                                {
                                    document.removedAt
                                        ? "Removed"
                                        : document.isCurrent
                                            ? "Current"
                                            : "Superseded"
                                }
                            </p>
                        </div>

                        <div className="
                            flex flex-wrap gap-2
                        ">
                            {document.file.mimeType ===
                                "application/pdf" && (
                                <OperationButton
                                    variant="secondary"
                                    onClick={() =>
                                        void view(
                                            document,
                                            false,
                                        )
                                    }
                                >
                                    View
                                </OperationButton>
                            )}

                            <OperationButton
                                variant="secondary"
                                onClick={() =>
                                    void view(
                                        document,
                                        true,
                                    )
                                }
                            >
                                Download
                            </OperationButton>

                            {canReplace &&
                                document.isCurrent &&
                                !document.removedAt && (
                                <OperationButton
                                    variant="secondary"
                                    disabled={resource.submitting}
                                    onClick={() =>
                                        openForm(document)
                                    }
                                >
                                    Replace
                                </OperationButton>
                            )}

                            {draftEditable &&
                                document.isCurrent &&
                                !document.removedAt && (
                                <OperationButton
                                    variant="danger"
                                    disabled={resource.submitting}
                                    onClick={() =>
                                        void remove(document)
                                    }
                                >
                                    Remove
                                </OperationButton>
                            )}
                        </div>
                    </div>
                ))
            )}

            {resource.data && (
                <div className="
                    flex items-center
                    justify-end gap-3
                ">
                    <OperationButton
                        variant="secondary"
                        disabled={
                            resource.loading ||
                            resource.submitting ||
                            !resource.data.hasPrevious
                        }
                        onClick={() =>
                            setPage((value) => value - 1)
                        }
                    >
                        Previous
                    </OperationButton>

                    <span className="
                        text-sm text-gray-500
                    ">
                        {page} / {
                            Math.max(
                                resource.data.totalPages,
                                1,
                            )
                        }
                    </span>

                    <OperationButton
                        variant="secondary"
                        disabled={
                            resource.loading ||
                            resource.submitting ||
                            !resource.data.hasNext
                        }
                        onClick={() =>
                            setPage((value) => value + 1)
                        }
                    >
                        Next
                    </OperationButton>
                </div>
            )}
        </div>
    );
}