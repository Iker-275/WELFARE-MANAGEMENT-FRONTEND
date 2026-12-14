import { useState } from "react";

import type { FormEvent } from "react";

import OrganizationPositionDropdown from "../customDropdowns/OrganizationPositionDropdown";
import OrganizationUserDropdown from "../customDropdowns/OrganizationUserDropdown";
import OrganizationScopeSelector from "../customDropdowns/OrganizationScopeSelector";

import {
    WELFARE_SCOPE_TYPES,
    WELFARE_SCOPE_SOURCES,
} from "../../types/WelfareWorkflowType";

import type {
    WelfareStageApprover,
    WelfareApproverType,
    WelfareScopeType,
    WelfareScopeSource,
    CreateWelfareStageApproverDto,
} from "../../types/WelfareWorkflowType";

import {
    formatWelfareEnum,
    SCOPE_SOURCE_LABELS,
    getWelfareApproverFixedScopeId,
} from "../../utils/welfareWorkflowUtils";

import {
    WelfareField,
    WelfareFeedback,
    welfareInputClass,
    welfareButtonClass,
    welfareSecondaryButtonClass,
} from "../customComponents/WelfareWorkflowSharedComponents";

interface Props {
    initialData?: WelfareStageApprover;
    submitting: boolean;

    onSubmit: (
        payload: CreateWelfareStageApproverDto,
    ) => Promise<boolean>;

    onCancel: () => void;
}

export default function WelfareStageApproverForm({
    initialData,
    submitting,
    onSubmit,
    onCancel,
}: Props) {
    const [approverType, setApproverType] =
        useState<WelfareApproverType>(
            initialData?.approverType ??
                "ORGANIZATION_POSITION",
        );

    const [userId, setUserId] = useState(
        initialData?.userId ?? "",
    );

    const [positionId, setPositionId] = useState(
        initialData?.positionId ?? "",
    );

    const [scopeType, setScopeType] =
        useState<WelfareScopeType>(
            initialData?.scopeType ?? "GLOBAL",
        );

    const [scopeSource, setScopeSource] =
        useState<WelfareScopeSource>(
            initialData?.scopeSource ?? "FIXED",
        );

    const [scopeId, setScopeId] = useState(
        initialData
            ? getWelfareApproverFixedScopeId(
                  initialData,
              ) ?? ""
            : "",
    );

    const [isActive, setIsActive] = useState(
        initialData?.isActive ?? true,
    );

    const [error, setError] = useState("");

    const changeApproverType = (
        type: WelfareApproverType,
    ) => {
        setApproverType(type);

        setUserId("");
        setPositionId("");
        setScopeId("");
        setScopeType("GLOBAL");
        setScopeSource("FIXED");
    };

    const changeScopeType = (
        type: WelfareScopeType,
    ) => {
        setScopeType(type);
        setScopeId("");

        if (type === "GLOBAL") {
            setScopeSource("FIXED");
        }
    };

    const handleSubmit = async (
        event: FormEvent<HTMLFormElement>,
    ) => {
        event.preventDefault();

        setError("");

        const payload: CreateWelfareStageApproverDto =
            {
                approverType,

                userId: null,
                positionId: null,

                scopeType: null,
                scopeSource: null,

                fixedRegionId: null,
                fixedBranchId: null,
                fixedChapterId: null,
                fixedGroupId: null,

                isActive,
            };

        if (approverType === "USER") {
            if (!userId) {
                setError(
                    "Select an individual approver.",
                );

                return;
            }

            payload.userId = userId;
        } else {
            if (!positionId) {
                setError(
                    "Select an organization position.",
                );

                return;
            }

            payload.positionId = positionId;
            payload.scopeType = scopeType;

            payload.scopeSource =
                scopeType === "GLOBAL"
                    ? "FIXED"
                    : scopeSource;

            if (
                scopeType !== "GLOBAL" &&
                scopeSource === "FIXED"
            ) {
                if (!scopeId) {
                    setError(
                        "Select the fixed organizational scope.",
                    );

                    return;
                }

                switch (scopeType) {
                    case "REGION":
                        payload.fixedRegionId = scopeId;
                        break;

                    case "BRANCH":
                        payload.fixedBranchId = scopeId;
                        break;

                    case "CHAPTER":
                        payload.fixedChapterId = scopeId;
                        break;

                    case "GROUP":
                        payload.fixedGroupId = scopeId;
                        break;
                }
            }
        }

        await onSubmit(payload);
    };

    return (
        <form
            onSubmit={handleSubmit}
            className="space-y-5"
        >
            <WelfareFeedback error={error} />

            <WelfareField
                label="Approver type"
                required
            >
                <select
                    className={welfareInputClass}
                    value={approverType}
                    disabled={submitting}
                    onChange={(event) =>
                        changeApproverType(
                            event.target
                                .value as WelfareApproverType,
                        )
                    }
                >
                    <option value="ORGANIZATION_POSITION">
                        Organization position
                    </option>

                    <option value="USER">
                        Individual user
                    </option>
                </select>
            </WelfareField>

            {approverType === "USER" ? (
                <OrganizationUserDropdown
                    label="Approver"
                    value={userId}
                    onChange={setUserId}
                    activeOnly
                    required
                    disabled={submitting}
                />
            ) : (
                <>
                    <OrganizationPositionDropdown
                        label="Organization position"
                        value={positionId}
                        onChange={setPositionId}
                        activeOnly
                        required
                        disabled={submitting}
                    />

                    <WelfareField
                        label="Scope source"
                        required
                    >
                        <select
                            className={welfareInputClass}
                            value={scopeSource}
                            disabled={
                                submitting ||
                                scopeType === "GLOBAL"
                            }
                            onChange={(event) => {
                                setScopeSource(
                                    event.target
                                        .value as WelfareScopeSource,
                                );

                                setScopeId("");
                            }}
                        >
                            {WELFARE_SCOPE_SOURCES.map(
                                (source) => (
                                    <option
                                        key={source}
                                        value={source}
                                    >
                                        {
                                            SCOPE_SOURCE_LABELS[
                                                source
                                            ]
                                        }
                                    </option>
                                ),
                            )}
                        </select>
                    </WelfareField>

                    {scopeSource === "FIXED" ? (
                        <OrganizationScopeSelector
                            scopeType={scopeType}
                            scopeId={scopeId}
                            onScopeTypeChange={
                                changeScopeType
                            }
                            onScopeIdChange={setScopeId}
                            disabled={submitting}
                        />
                    ) : (
                        <WelfareField
                            label="Claim scope"
                            required
                        >
                            <select
                                className={
                                    welfareInputClass
                                }
                                value={scopeType}
                                disabled={submitting}
                                onChange={(event) =>
                                    changeScopeType(
                                        event.target
                                            .value as WelfareScopeType,
                                    )
                                }
                            >
                                {WELFARE_SCOPE_TYPES.filter(
                                    (scope) =>
                                        scope !== "GLOBAL",
                                ).map((scope) => (
                                    <option
                                        key={scope}
                                        value={scope}
                                    >
                                        Claim{" "}
                                        {formatWelfareEnum(
                                            scope,
                                        )}
                                    </option>
                                ))}
                            </select>
                        </WelfareField>
                    )}

                    <p className="rounded-lg bg-gray-50 p-3 text-xs text-gray-600 dark:bg-gray-800 dark:text-gray-400">
                        {scopeType === "GLOBAL"
                            ? "The approver will be resolved from the selected global organization position."
                            : scopeSource ===
                                "CLAIM_ORGANIZATION"
                              ? "The approver will be resolved using the claimant's organizational scope."
                              : "The approver will be resolved using the selected fixed organizational scope."}
                    </p>
                </>
            )}

            <label className="flex items-center gap-3 text-sm text-gray-700 dark:text-gray-300">
                <input
                    type="checkbox"
                    checked={isActive}
                    disabled={submitting}
                    onChange={(event) =>
                        setIsActive(
                            event.target.checked,
                        )
                    }
                />

                Active approver configuration
            </label>

            <div className="flex justify-end gap-3">
                <button
                    type="button"
                    className={welfareSecondaryButtonClass}
                    disabled={submitting}
                    onClick={onCancel}
                >
                    Cancel
                </button>

                <button
                    type="submit"
                    className={welfareButtonClass}
                    disabled={submitting}
                >
                    {submitting
                        ? "Saving..."
                        : initialData
                          ? "Update approver"
                          : "Add approver"}
                </button>
            </div>
        </form>
    );
}