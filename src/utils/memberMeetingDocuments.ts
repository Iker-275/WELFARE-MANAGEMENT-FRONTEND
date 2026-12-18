import memberMeetingService
    from "../api/MemberMeetingApi";

import type {
    MemberMinutesDocument,
} from "../types/MemberMeetingType";

export async function openMemberMeetingDocument(
    meetingId: string,
    document: MemberMinutesDocument,
    download = false,
): Promise<void> {
    const canPreview =
        !download &&
        document.file.mimeType === "application/pdf";

    const previewWindow = canPreview
        ? window.open("about:blank", "_blank")
        : null;

    if (previewWindow) {
        previewWindow.opener = null;
    }

    try {
        const blob =
            await memberMeetingService.getDocumentBlob(
                meetingId,
                document.id,
                !previewWindow,
            );

        if (
            previewWindow &&
            blob.type !== "application/pdf"
        ) {
            throw new Error(
                "The document could not be previewed as a PDF.",
            );
        }

        const url = URL.createObjectURL(blob);

        try {
            if (previewWindow) {
                previewWindow.location.href = url;
            } else {
                const anchor =
                    window.document.createElement("a");

                anchor.href = url;

                anchor.download =
                    document.file.originalName ||
                    "meeting-document";

                window.document.body.appendChild(
                    anchor,
                );

                anchor.click();
                anchor.remove();
            }
        } finally {
            window.setTimeout(() => {
                URL.revokeObjectURL(url);
            }, 60_000);
        }
    } catch (error) {
        previewWindow?.close();

        throw error;
    }
}