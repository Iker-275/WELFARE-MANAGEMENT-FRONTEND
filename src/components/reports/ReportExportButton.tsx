import {
    useEffect,
    useRef,
    useState,
} from "react";

import reportService, {
    getReportError,
} from "../../api/ReportApi";

import type {
    ReportFilters,
    ReportFormat,
} from "../../types/ReportTypes";


import { ModuleIcon } from "../../icons/ModuleIcons";
import {
    reportStyles as styles,
} from "./reportStyles";

interface Props {
    code: string;
    filters: ReportFilters;
    formats?: ReportFormat[];
    disabled?: boolean;
    authorized?: boolean;
}

type ContentSelection =
    | "BOTH"
    | "DETAILS"
    | "SUMMARY";

const FORMAT_LABELS:
    Record<ReportFormat, string> = {
    XLSX: "Excel (.xlsx)",
    PDF: "PDF document",
    CSV: "CSV spreadsheet",
};

export default function ReportExportButton({
    code,
    filters,
    formats = ["XLSX", "PDF", "CSV"],
    disabled = false,
    authorized = false,
}: Props) {
   

    const [open, setOpen] =
        useState(false);

    const [format, setFormat] =
        useState<ReportFormat>(
            formats[0] ?? "XLSX",
        );

    const [content, setContent] =
        useState<ContentSelection>("BOTH");

    const [loading, setLoading] =
        useState(false);

    const [error, setError] =
        useState<string | null>(null);

    const controllerRef =
        useRef<AbortController | null>(null);

    useEffect(() => {
        return () => {
            controllerRef.current?.abort();
        };
    }, []);

    if (!authorized) {
    return null;
}

    async function download() {
        if (loading || disabled) {
            return;
        }

        const controller =
            new AbortController();

        controllerRef.current = controller;

        setLoading(true);
        setError(null);

        try {
            await reportService.download(
                code,
                {
                    format,

                    filters,

                    includeSummary:
                        content !== "DETAILS",

                    includeDetails:
                        content !== "SUMMARY",
                },
                controller.signal,
            );

            if (!controller.signal.aborted) {
                setOpen(false);
            }
        } catch (error) {
            const message =
                await getReportError(error);

            if (!controller.signal.aborted) {
                setError(message);
            }
        } finally {
            if (!controller.signal.aborted) {
                setLoading(false);
            }

            if (controllerRef.current === controller) {
                controllerRef.current = null;
            }
        }
    }

    return (
        <>
            <button
                type="button"
                disabled={disabled}
                className={styles.secondaryButton}
                onClick={() => {
                    setError(null);
                    setOpen(true);
                }}
            >
                <ModuleIcon
                    name="reportExport"
                    size={18}
                />

                Export report
            </button>

            {open && (
                <div className="
                    fixed inset-0 z-[99999]
                    flex items-center justify-center
                    bg-black/50 p-4
                ">
                    <section
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="report-export-title"
                        className="
                            w-full max-w-md rounded-2xl
                            bg-white p-6 shadow-xl
                            dark:bg-gray-900
                        "
                    >
                        <h2
                            id="report-export-title"
                            className="
                                text-xl font-semibold
                                text-gray-800 dark:text-white
                            "
                        >
                            Export report
                        </h2>

                        <p className="
                            mt-2 text-sm text-gray-500
                        ">
                            Download all authorized records
                            matching the applied filters.
                        </p>

                        <div className="mt-5 space-y-4">
                            <div>
                                <label
                                    htmlFor="report-export-format"
                                    className={styles.label}
                                >
                                    File format
                                </label>

                                <select
                                    id="report-export-format"
                                    value={format}
                                    disabled={loading}
                                    className={styles.input}
                                    onChange={(event) => {
                                        const next =
                                            event.target.value as ReportFormat;

                                        setFormat(next);

                                        if (
                                            next === "CSV" &&
                                            content === "BOTH"
                                        ) {
                                            setContent("DETAILS");
                                        }
                                    }}
                                >
                                    {formats.map((item) => (
                                        <option
                                            key={item}
                                            value={item}
                                        >
                                            {FORMAT_LABELS[item]}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label
                                    htmlFor="report-export-content"
                                    className={styles.label}
                                >
                                    Report content
                                </label>

                                <select
                                    id="report-export-content"
                                    value={content}
                                    disabled={loading}
                                    className={styles.input}
                                    onChange={(event) =>
                                        setContent(
                                            event.target.value as ContentSelection,
                                        )
                                    }
                                >
                                    {format !== "CSV" && (
                                        <option value="BOTH">
                                            Summary and detailed records
                                        </option>
                                    )}

                                    <option value="DETAILS">
                                        Detailed records only
                                    </option>

                                    <option value="SUMMARY">
                                        Summary only
                                    </option>
                                </select>
                            </div>

                            {format === "PDF" && (
                                <p className="text-xs text-gray-500">
                                    PDF detailed exports support
                                    up to 2,000 source records.
                                    Use Excel for larger reports.
                                </p>
                            )}

                            {error && (
                                <div
                                    role="alert"
                                    className={styles.error}
                                >
                                    {error}
                                </div>
                            )}
                        </div>

                        <div className="
                            mt-6 flex justify-end gap-3
                        ">
                            <button
                                type="button"
                                disabled={loading}
                                className={styles.secondaryButton}
                                onClick={() => setOpen(false)}
                            >
                                Cancel
                            </button>

                            <button
                                type="button"
                                disabled={loading}
                                className={styles.primaryButton}
                                onClick={() => void download()}
                            >
                                {loading
                                    ? "Generating file..."
                                    : "Download"}
                            </button>
                        </div>
                    </section>
                </div>
            )}
        </>
    );
}