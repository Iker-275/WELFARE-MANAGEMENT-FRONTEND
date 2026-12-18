import {
    useRef,
    useState,
} from "react";

import type {
    MemberMinutesDocument,
} from "../../types/MemberMeetingType";

import {
    openMemberMeetingDocument,
} from "../../utils/memberMeetingDocuments";

import {
    getApiError,
} from "../../utils/apiError";

import {
    MemberMeetingPanel,
    MemberMeetingFeedback,
    memberButtonClass,
    meetingLabel,
} from "./MemberMeetingUI";

export default function MemberMinutesDocuments({
    meetingId,
    documents,
}: {
    meetingId: string;
    documents: MemberMinutesDocument[];
}) {
    const [busyId, setBusyId] =
        useState<string | null>(null);

    const [error, setError] =
        useState("");

    const operationLock = useRef(false);

    const openDocument = async (
        document: MemberMinutesDocument,
        download: boolean,
    ) => {
        if (operationLock.current) {
            return;
        }

        operationLock.current = true;

        setBusyId(document.id);
        setError("");

        try {
            await openMemberMeetingDocument(
                meetingId,
                document,
                download,
            );
        } catch (error) {
            setError(
                getApiError(error).message,
            );
        } finally {
            operationLock.current = false;
            setBusyId(null);
        }
    };

    return (
        <MemberMeetingPanel title="Minutes documents">
            <MemberMeetingFeedback error={error} />

            {documents.length === 0 ? (
                <p className="text-sm text-gray-500">
                    No documents have been attached
                    to these minutes.
                </p>
            ) : (
                <div className="space-y-3">
                    {documents.map((document) => (
                        <div
                            key={document.id}
                            className="
                                flex flex-wrap items-center
                                justify-between gap-4
                                rounded-lg border
                                border-gray-200 p-4
                                dark:border-gray-800
                            "
                        >
                            <div className="min-w-0">
                                <h3 className="
                                    break-words text-sm
                                    font-medium text-gray-800
                                    dark:text-white
                                ">
                                    {document.title}
                                </h3>

                                <p className="
                                    mt-1 break-all
                                    text-xs text-gray-500
                                ">
                                    {document.file.originalName}
                                </p>

                                <p className="
                                    mt-1 text-xs text-gray-500
                                ">
                                    {meetingLabel(
                                        document.documentType,
                                    )}
                                    {" · Version "}
                                    {document.version}
                                </p>

                                {document.description && (
                                    <p className="
                                        mt-2 text-sm text-gray-500
                                    ">
                                        {document.description}
                                    </p>
                                )}
                            </div>

                            <div className="flex gap-2">
                                {document.file.mimeType ===
                                    "application/pdf" && (
                                    <button
                                        type="button"
                                        className={memberButtonClass}
                                        disabled={busyId !== null}
                                        onClick={() =>
                                            void openDocument(
                                                document,
                                                false,
                                            )
                                        }
                                    >
                                        View
                                    </button>
                                )}

                                <button
                                    type="button"
                                    className={memberButtonClass}
                                    disabled={busyId !== null}
                                    onClick={() =>
                                        void openDocument(
                                            document,
                                            true,
                                        )
                                    }
                                >
                                    Download
                                </button>
                            </div>

                            {busyId === document.id && (
                                <p
                                    role="status"
                                    className="text-xs text-gray-500"
                                >
                                    Retrieving document...
                                </p>
                            )}
                        </div>
                    ))}
                </div>
            )}
        </MemberMeetingPanel>
    );
}