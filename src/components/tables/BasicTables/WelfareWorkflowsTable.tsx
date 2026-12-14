import { Link } from "react-router-dom";

import type {
    WelfareWorkflow,
} from "../../../types/WelfareWorkflowType";

import {
    WelfareActiveStatus,
} from "../../customComponents/WelfareWorkflowSharedComponents";

import {
    formatWelfareDate,
    formatWelfareEnum,
} from "../../../utils/welfareWorkflowUtils";

interface Props {
    workflows: WelfareWorkflow[];
    loading: boolean;
    submitting: boolean;

    onActivate: (workflow: WelfareWorkflow) => void;
    onDeactivate: (workflow: WelfareWorkflow) => void;
}

export default function WelfareWorkflowsTable({
    workflows,
    loading,
    submitting,
    onActivate,
    onDeactivate,
}: Props) {
    const headerClass =
        "px-5 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400";

    const cellClass =
        "px-5 py-4 text-sm text-gray-700 dark:text-gray-300";

    return (
        <div className="overflow-hidden rounded-xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/[0.03]">
            <div className="max-w-full overflow-x-auto">
                <table className="w-full min-w-[950px]">
                    <thead className="border-b border-gray-100 bg-gray-50 dark:border-gray-800 dark:bg-gray-900">
                        <tr>
                            <th className={headerClass}>
                                Workflow
                            </th>

                            <th className={headerClass}>
                                Code
                            </th>

                            <th className={headerClass}>
                                Claim type
                            </th>

                            <th className={headerClass}>
                                Versions
                            </th>

                            <th className={headerClass}>
                                Status
                            </th>

                            <th className={headerClass}>
                                Created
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
                                    className="px-5 py-12 text-center text-sm text-gray-500"
                                >
                                    Loading workflows...
                                </td>
                            </tr>
                        ) : workflows.length === 0 ? (
                            <tr>
                                <td
                                    colSpan={7}
                                    className="px-5 py-12 text-center text-sm text-gray-500"
                                >
                                    No workflows found.
                                </td>
                            </tr>
                        ) : (
                            workflows.map((workflow) => (
                                <tr
                                    key={workflow.id}
                                    className="hover:bg-gray-50 dark:hover:bg-white/[0.02]"
                                >
                                    <td className={cellClass}>
                                        <Link
                                            to={`/welfare-workflows/${workflow.id}`}
                                            className="font-medium text-gray-800 hover:text-brand-500 dark:text-white"
                                        >
                                            {workflow.name}
                                        </Link>

                                        {workflow.description && (
                                            <p className="mt-1 max-w-[240px] truncate text-xs text-gray-500">
                                                {workflow.description}
                                            </p>
                                        )}
                                    </td>

                                    <td className={cellClass}>
                                        <span className="rounded bg-gray-100 px-2 py-1 font-mono text-xs dark:bg-gray-800">
                                            {workflow.code}
                                        </span>
                                    </td>

                                    <td className={cellClass}>
                                        {formatWelfareEnum(
                                            workflow.claimType,
                                        )}
                                    </td>

                                    <td className={cellClass}>
                                        {workflow._count?.versions ??
                                            "—"}
                                    </td>

                                    <td className={cellClass}>
                                        <WelfareActiveStatus
                                            isActive={
                                                workflow.isActive
                                            }
                                        />
                                    </td>

                                    <td className={cellClass}>
                                        {formatWelfareDate(
                                            workflow.createdAt,
                                        )}
                                    </td>

                                    <td className={cellClass}>
                                        <div className="flex items-center gap-3 whitespace-nowrap">
                                            <Link
                                                to={`/welfare-workflows/${workflow.id}`}
                                                className="text-xs font-medium text-brand-500 hover:underline"
                                            >
                                                View
                                            </Link>

                                            <Link
                                                to={`/welfare-workflows/edit/${workflow.id}`}
                                                className="text-xs font-medium text-blue-600 hover:underline"
                                            >
                                                Edit
                                            </Link>

                                            {workflow.isActive ? (
                                                <button
                                                    type="button"
                                                    disabled={submitting}
                                                    className="text-xs font-medium text-red-600 disabled:opacity-50"
                                                    onClick={() =>
                                                        onDeactivate(
                                                            workflow,
                                                        )
                                                    }
                                                >
                                                    Deactivate
                                                </button>
                                            ) : (
                                                <button
                                                    type="button"
                                                    disabled={submitting}
                                                    className="text-xs font-medium text-green-600 disabled:opacity-50"
                                                    onClick={() =>
                                                        onActivate(
                                                            workflow,
                                                        )
                                                    }
                                                >
                                                    Activate
                                                </button>
                                            )}
                                        </div>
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