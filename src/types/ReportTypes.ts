export type ReportFormat =
    | "XLSX"
    | "PDF"
    | "CSV";

export type ReportCategory =
    | "FINANCIAL"
    | "WELFARE"
    | "MEMBERSHIP"
    | "ADMINISTRATIVE";

export type ReportFilterType =
    | "DATE"
    | "TEXT"
    | "UUID"
    | "ENUM";

export type ReportColumnType =
    | "TEXT"
    | "MONEY"
    | "NUMBER"
    | "DATE";

export interface ReportColumn {
    key: string;
    label: string;
    type?: ReportColumnType;
    width?: number;
}

export interface ReportFilterDefinition {
    type: ReportFilterType;
    values?: string[];
}

export type ReportFilters =
    Record<string, string>;

export type ReportCell =
    | string
    | number
    | boolean
    | null;

export type ReportRow =
    Record<string, ReportCell>;

export interface ReportDefinition {
    code: string;
    name: string;
    description: string | null;

    category: ReportCategory;

    columns: ReportColumn[];

    filters: Record<
        string,
        ReportFilterDefinition
    >;

    dateField: string | null;

    formats: ReportFormat[];

    supportsSummary: boolean;
    supportsDetails: boolean;
    permission: string;

capabilities: ReportCapabilities;
}

export interface ReportCapabilities {
    canGenerate: boolean;

    canExport: boolean;

    globalScope: boolean;
}

export interface ReportCatalogue {
    items: ReportDefinition[];
    count: number;
    capabilities: ReportCapabilities;
}

export interface ReportSummaryItem {
    label: string;
    value: string | number;
    currency?: string;
}

export interface ReportPagination {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
}

export interface ReportPreview {
    code: string;
    name: string;

    columns: ReportColumn[];

    dateField: string | null;
    generatedAt: string;
    timeZone: string;

    scope: "GLOBAL" | "ORGANIZATION";

    period: {
        dateFrom: string | null;
        dateTo: string | null;
    };

    recordCount: number;

    summary: ReportSummaryItem[];

    rows: ReportRow[];

    pagination: ReportPagination;
}

export interface ReportPreviewRequest {
    filters: ReportFilters;

    page?: number;
    limit?: number;

    includeSummary?: boolean;
    includeDetails?: boolean;
}

export interface ReportExportRequest {
    format: ReportFormat;

    filters: ReportFilters;

    includeSummary: boolean;
    includeDetails: boolean;
}

export interface ReportApiResponse<T> {
    success: boolean;
    message?: string;
    data: T;
}