import { Link } from "react-router-dom";

import type {
    WelfareWorkflowVersion,
} from "../../../types/WelfareWorkflowType";

import {
    WelfareVersionStatus,
} from "../../customComponents/WelfareWorkflowSharedComponents";

import {
    formatWelfareDate,
    getWelfareUserName,
} from "../../../utils/welfareWorkflowUtils";

interface Props {
    versions: WelfareWorkflowVersion[];
    loading: boolean;
}

export default function WelfareWorkflowVersionsTable({
    versions,
    loading,
}: Props) {
    const headerClass =
        "px-5 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400";

    const cellClass =
        "px-5 py-4 text-sm text-gray-700 dark:text-gray-300";

    return (
        <div className="overflow-hidden rounded-xl border border-gray-200 dark:border-gray-800">
            <div className="overflow-x-auto">
                <table className="w-full min-w-[900px]">
                    <thead className="border-b border-gray-100 bg-gray-50 dark:border-gray-800 dark:bg-gray-900">
                        <tr>
                            <th className={headerClass}>
                                Version
                            </th>

                            <th className={headerClass}>
                                Status
                            </th>

                            <th className={headerClass}>
                                Stages
                            </th>

                            <th className={headerClass}>
                                Created by
                            </th>

                            <th className={headerClass}>
                                Created at
                            </th>

                            <th className={headerClass}>
                                Published at
                            </th>

                            <th className={headerClass}>
                                Actions
                            </th>
                        </tr>
                    </thead>

                    <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                        {loading ? (
                            <tr>
                                <td
                                    colSpan={7}
                                    className="py-12 text-center text-sm text-gray-500"
                                >
                                    Loading versions...
                                </td>
                            </tr>
                        ) : versions.length === 0 ? (
                            <tr>
                                <td
                                    colSpan={7}
                                    className="py-12 text-center text-sm text-gray-500"
                                >
                                    No workflow versions found.
                                </td>
                            </tr>
                        ) : (
                            versions.map((version) => (
                                <tr
                                    key={version.id}
                                    className="hover:bg-gray-50 dark:hover:bg-white/[0.02]"
                                >
                                    <td className={cellClass}>
                                        <p className="font-medium text-gray-800 dark:text-white">
                                            Version{" "}
                                            {version.versionNumber}
                                        </p>

                                        {version.description && (
                                            <p className="mt-1 max-w-[220px] truncate text-xs text-gray-500">
                                                {version.description}
                                            </p>
                                        )}
                                    </td>

                                    <td className={cellClass}>
                                        <WelfareVersionStatus
                                            status={version.status}
                                        />
                                    </td>

                                    <td className={cellClass}>
                                        {version._count?.stages ??
                                            version.stages?.length ??
                                            "—"}
                                    </td>

                                    <td className={cellClass}>
                                        {getWelfareUserName(
                                            version.createdBy,
                                        )}
                                    </td>

                                    <td className={cellClass}>
                                        {formatWelfareDate(
                                            version.createdAt,
                                        )}
                                    </td>

                                    <td className={cellClass}>
                                        {formatWelfareDate(
                                            version.publishedAt,
                                        )}
                                    </td>

                                    <td className={cellClass}>
                                        <Link
                                            to={`/welfare-workflow-versions/${version.id}`}
                                            className="whitespace-nowrap text-xs font-medium text-brand-500 hover:underline"
                                        >
                                            {version.status ===
                                            "DRAFT"
                                                ? "Configure"
                                                : "View configuration"}
                                        </Link>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}