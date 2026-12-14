import { useState } from "react";

import type { FormEvent } from "react";

import PageMeta from "../../components/common/PageMeta";

import PageBreadcrumb
    from "../../components/common/PageBreadCrumb";

import ComponentCard
    from "../../components/common/ComponentCard";

import OrganizationPositionDropdown
    from "../../components/customDropdowns/OrganizationPositionDropdown";

import OrganizationUserDropdown
    from "../../components/customDropdowns/OrganizationUserDropdown";

import OrganizationScopeSelector
    from "../../components/customDropdowns/OrganizationScopeSelector";

import {
    OrganizationField,
    OrganizationFeedback,
    organizationInputClass,
    organizationButtonClass,
    formatOrganizationDate,
} from "../../components/customComponents/OrganizationSharedComponents";

import type {
    OrganizationAssignment,
    OrganizationScopeType,
    ResolveOrganizationApproversDto,
} from "../../types/OrganizationAssignmentType";

import { useOrganizationAssignment }
    from "../../hooks/useOrganizationAssignment";

interface ResolvedApprover {
    userId: string;
    assignmentId: string;

    user: OrganizationAssignment["user"];

    position: OrganizationAssignment["position"];

    scopeType: OrganizationScopeType;

    regionId: string | null;
    branchId: string | null;
    chapterId: string | null;
    groupId: string | null;
}

interface ResolutionResult {
    positionId: string;
    scopeType: OrganizationScopeType;
    scopeId: string | null;
    resolvedAt: string;
    total: number;
    approvers: ResolvedApprover[];
}

export default function OrganizationApproverResolutionPage() {
    const [positionId, setPositionId] = useState("");

    const [scopeType, setScopeType] =
        useState<OrganizationScopeType>("GLOBAL");

    const [scopeId, setScopeId] = useState("");

    const [excludeUserId, setExcludeUserId] = useState("");

    const [at, setAt] = useState("");

    const [localError, setLocalError] = useState("");

    const [showResult, setShowResult] = useState(false);

    const {
        resolveApprovers,
        resolvedApprovers,
        resolving,
        message,
        error,
        clearMessage,
    } = useOrganizationAssignment();

    const invalidateResult = () => {
        setShowResult(false);
        setLocalError("");
        clearMessage();
    };

    const handleSubmit = async (event: FormEvent) => {
        event.preventDefault();

        setLocalError("");
        setShowResult(false);

        if (!positionId) {
            setLocalError("Select an organization position.");
            return;
        }

        if (scopeType !== "GLOBAL" && !scopeId.trim()) {
            setLocalError("Select an organization scope.");
            return;
        }

        const date = at ? new Date(at) : null;

        if (date && Number.isNaN(date.getTime())) {
            setLocalError("Enter a valid resolution date.");
            return;
        }

        const common = {
            positionId,

            ...(date
                ? { at: date.toISOString() }
                : {}),

            ...(excludeUserId
                ? { excludeUserId }
                : {}),
        };

        const payload: ResolveOrganizationApproversDto =
            scopeType === "GLOBAL"
                ? {
                    ...common,
                    scopeType: "GLOBAL",
                }
                : {
                    ...common,
                    scopeType,
                    scopeId: scopeId.trim(),
                };

        const success = await resolveApprovers(payload);

        setShowResult(success);
    };

    const result =
        showResult &&
        resolvedApprovers &&
        typeof resolvedApprovers === "object" &&
        "approvers" in resolvedApprovers &&
        Array.isArray(resolvedApprovers.approvers)
            ? resolvedApprovers as ResolutionResult
            : null;

    return (
        <>
            <PageMeta
                title="Resolve Organization Approvers"
                description="Resolve eligible organization approvers"
            />

            <PageBreadcrumb pageTitle="Resolve Organization Approvers" />

            <div className="space-y-6">
                <OrganizationFeedback
                    message={message}
                    error={localError || error}
                />

                <ComponentCard title="Approver Resolution Criteria">
                    <form
                        onSubmit={handleSubmit}
                        className="space-y-5"
                    >
                        <OrganizationPositionDropdown
                            value={positionId}
                            required
                            disabled={resolving}
                            onChange={(id) => {
                                setPositionId(id);
                                invalidateResult();
                            }}
                        />

                        <OrganizationScopeSelector
                            scopeType={scopeType}
                            scopeId={scopeId}
                            disabled={resolving}
                            onScopeTypeChange={(scope) => {
                                setScopeType(scope);
                                invalidateResult();
                            }}
                            onScopeIdChange={(id) => {
                                setScopeId(id);
                                invalidateResult();
                            }}
                        />

                        <OrganizationField label="Resolve At">
                            <input
                                type="datetime-local"
                                value={at}
                                disabled={resolving}
                                onChange={(event) => {
                                    setAt(event.target.value);
                                    invalidateResult();
                                }}
                                className={organizationInputClass}
                            />

                            <span className="text-xs text-gray-500">
                                Leave empty to resolve using the current time.
                            </span>
                        </OrganizationField>

                        <OrganizationUserDropdown
                            label="Exclude User (Optional)"
                            value={excludeUserId}
                            activeOnly={false}
                            disabled={resolving}
                            onChange={(id) => {
                                setExcludeUserId(id);
                                invalidateResult();
                            }}
                        />

                        <button
                            type="submit"
                            disabled={resolving}
                            className={organizationButtonClass}
                        >
                            {resolving
                                ? "Resolving..."
                                : "Resolve Eligible Approvers"}
                        </button>
                    </form>
                </ComponentCard>

                {result && (
                    <ComponentCard title="Resolution Results">
                        <div className="mb-5 grid gap-4 md:grid-cols-3">
                            <div>
                                <p className="text-sm text-gray-500">
                                    Eligible Approvers
                                </p>

                                <p className="text-2xl font-semibold dark:text-white">
                                    {result.total}
                                </p>
                            </div>

                            <div>
                                <p className="text-sm text-gray-500">
                                    Scope
                                </p>

                                <p className="font-medium dark:text-white">
                                    {result.scopeType}
                                </p>
                            </div>

                            <div>
                                <p className="text-sm text-gray-500">
                                    Resolved At
                                </p>

                                <p className="font-medium dark:text-white">
                                    {formatOrganizationDate(
                                        result.resolvedAt
                                    )}
                                </p>
                            </div>
                        </div>

                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead className="border-b text-gray-500">
                                    <tr>
                                        <th className="p-3">User</th>
                                        <th className="p-3">Email</th>
                                        <th className="p-3">Position</th>
                                        <th className="p-3">Scope</th>
                                    </tr>
                                </thead>

                                <tbody className="divide-y dark:divide-gray-800 dark:text-gray-300">
                                    {result.approvers.map((approver) => (
                                        <tr key={approver.userId}>
                                            <td className="p-3">
                                                {[
                                                    approver.user.firstName,
                                                    approver.user.lastName,
                                                ].filter(Boolean).join(" ")
                                                    || approver.user.email}
                                            </td>

                                            <td className="p-3">
                                                {approver.user.email}
                                            </td>

                                            <td className="p-3">
                                                {approver.position.name}
                                            </td>

                                            <td className="p-3">
                                                {approver.scopeType}
                                            </td>
                                        </tr>
                                    ))}

                                    {result.approvers.length === 0 && (
                                        <tr>
                                            <td
                                                colSpan={4}
                                                className="p-8 text-center text-gray-500"
                                            >
                                                No eligible approvers found.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </ComponentCard>
                )}
            </div>
        </>
    );
}