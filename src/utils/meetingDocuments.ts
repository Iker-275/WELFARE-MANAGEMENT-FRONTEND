import meetingOperationsService
    from "../api/MeetingOperationsApi";

import type {
    MeetingMinutesDocument,
} from "../types/MeetingOperationsType";

export async function openMeetingDocument(
    meetingId: string,
    document: MeetingMinutesDocument,
    download = false,
    memberAccess = false,
): Promise<void> {
    const canPreview =
        !download &&
        document.file.mimeType === "application/pdf";

    const previewWindow =
        canPreview
            ? window.open("about:blank", "_blank")
            : null;

    if (previewWindow) {
        previewWindow.opener = null;
    }

    try {
        const blob =
            await meetingOperationsService.getDocumentBlob(
                meetingId,
                document.id,
                !previewWindow,
                memberAccess,
            );

        const url =
            URL.createObjectURL(blob);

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

        window.setTimeout(() => {
            URL.revokeObjectURL(url);
        }, 60_000);
    } catch (error) {
        previewWindow?.close();

        throw error;
    }
}