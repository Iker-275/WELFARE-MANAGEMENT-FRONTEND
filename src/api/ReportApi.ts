import axios from "axios";

import api from "./api";

import type {
    ReportApiResponse,
    ReportCatalogue,
    ReportDefinition,
    ReportPreview,
    ReportPreviewRequest,
    ReportExportRequest,
} from "../types/ReportTypes";

function unwrap<T>(
    response: ReportApiResponse<T>,
): T {
    if (!response.success || response.data == null) {
        throw new Error(
            response.message ||
            "Invalid report response.",
        );
    }

    return response.data;
}

function reportPath(code: string): string {
    return `/reports/${encodeURIComponent(code)}`;
}

export async function getReportError(
    error: unknown,
): Promise<string> {
    if (axios.isAxiosError(error)) {
        const data = error.response?.data;

        if (data instanceof Blob) {
            try {
                const parsed = JSON.parse(
                    await data.text(),
                );

                return parsed.message ||
                    "Report generation failed.";
            } catch {
                return "Report download failed.";
            }
        }

        return data?.message ||
            error.message ||
            "Report request failed.";
    }

    return error instanceof Error
        ? error.message
        : "An unexpected report error occurred.";
}

export const reportService = {
    async getDefinitions(
        signal?: AbortSignal,
    ): Promise<ReportCatalogue> {
        const { data } =
            await api.get<
                ReportApiResponse<ReportCatalogue>
            >(
                "/reports/definitions",
                { signal },
            );

        return unwrap(data);
    },

    async getDefinition(
        code: string,
        signal?: AbortSignal,
    ): Promise<ReportDefinition> {
        const { data } =
            await api.get<
                ReportApiResponse<ReportDefinition>
            >(
                `/reports/definitions/${encodeURIComponent(code)}`,
                { signal },
            );

        return unwrap(data);
    },

    async preview(
        code: string,
        payload: ReportPreviewRequest,
        signal?: AbortSignal,
    ): Promise<ReportPreview> {
        const { data } =
            await api.post<
                ReportApiResponse<ReportPreview>
            >(
                `${reportPath(code)}/preview`,
                payload,
                {
                    signal,
                    timeout: 60000,
                },
            );

        return unwrap(data);
    },

    async download(
        code: string,
        payload: ReportExportRequest,
        signal?: AbortSignal,
    ): Promise<void> {
        const response = await api.post<Blob>(
            `${reportPath(code)}/export`,
            payload,
            {
                responseType: "blob",
                timeout: 120000,
                signal,
            },
        );

        const contentType = String(
            response.headers["content-type"] ?? "",
        );

        if (contentType.includes("application/json")) {
            const result = JSON.parse(
                await response.data.text(),
            );

            throw new Error(
                result.message ||
                "The server did not return a report file.",
            );
        }

        const disposition = String(
            response.headers["content-disposition"] ?? "",
        );

        const match = disposition.match(
            /filename="?([^";]+)"?/i,
        );

        const fallback =
            `${code.toLowerCase()}_${new Date()
                .toISOString()
                .slice(0, 10)}.${payload.format.toLowerCase()}`;

        const filename = (
            match?.[1] || fallback
        ).replace(/[\\/:*?"<>|\u0000-\u001f]/g, "_");

        const url = URL.createObjectURL(
            response.data,
        );

        const anchor =
            document.createElement("a");

        anchor.href = url;
        anchor.download = filename;

        document.body.appendChild(anchor);

        try {
            anchor.click();
        } finally {
            anchor.remove();

            window.setTimeout(() => {
                URL.revokeObjectURL(url);
            }, 1000);
        }
    },
};

export default reportService;