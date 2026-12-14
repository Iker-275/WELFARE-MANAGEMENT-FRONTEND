import {
    useEffect,
    useState,
} from "react";

import type { FormEvent } from "react";

import welfareWorkflowVersionService from "../../api/WelfareWorkflowVersionApi";

import type {
    WelfareWorkflowVersion,
    CreateWelfareWorkflowVersionDto,
} from "../../types/WelfareWorkflowType";

import {
    getApiError,
} from "../../utils/apiError";

import {
    WelfareField,
    WelfareFeedback,
    welfareInputClass,
    welfareButtonClass,
    welfareSecondaryButtonClass,
} from "../customComponents/WelfareWorkflowSharedComponents";

interface Props {
    workflowId: string;
    initialData?: WelfareWorkflowVersion;
    submitting: boolean;

    onSubmit: (
        payload: CreateWelfareWorkflowVersionDto,
    ) => Promise<boolean>;

    onCancel: () => void;
}

export default function WelfareWorkflowVersionForm({
    workflowId,
    initialData,
    submitting,
    onSubmit,
    onCancel,
}: Props) {
    const [description, setDescription] = useState(
        initialData?.description ?? "",
    );

    const [sourceVersionId, setSourceVersionId] =
        useState("");

    const [versions, setVersions] = useState<
        WelfareWorkflowVersion[]
    >([]);

    const [loading, setLoading] = useState(
        !initialData,
    );

    const [error, setError] = useState("");

    useEffect(() => {
        if (initialData) {
            return;
        }

        let cancelled = false;

        const loadVersions = async () => {
            setLoading(true);

            try {
                const records: WelfareWorkflowVersion[] =
                    [];

                let page = 1;
                let totalPages = 1;

                do {
                    const response =
                        await welfareWorkflowVersionService.getAll(
                            workflowId,
                            {
                                page,
                                limit: 100,
                                sortBy: "versionNumber",
                                sortOrder: "desc",
                            },
                        );

                    if (!response.success) {
                        throw new Error(
                            response.message,
                        );
                    }

                    records.push(
                        ...response.data.data,
                    );

                    totalPages =
                        response.data.totalPages;

                    page++;
                } while (
                    !cancelled && page <= totalPages
                );

                if (!cancelled) {
                    setVersions(records);
                }
            } catch (err) {
                if (!cancelled) {
                    setError(
                        getApiError(err).message,
                    );
                }
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        };

        void loadVersions();

        return () => {
            cancelled = true;
        };
    }, [workflowId, initialData]);

    const handleSubmit = async (
        event: FormEvent<HTMLFormElement>,
    ) => {
        event.preventDefault();

        await onSubmit({
            description: description.trim() || null,

            ...(!initialData
                ? {
                      sourceVersionId:
                          sourceVersionId || null,
                  }
                : {}),
        });
    };

    return (
        <form
            onSubmit={handleSubmit}
            className="space-y-5"
        >
            <WelfareFeedback error={error} />

            {!initialData && (
                <WelfareField label="Copy existing version">
                    <select
                        className={welfareInputClass}
                        value={sourceVersionId}
                        disabled={
                            loading || submitting
                        }
                        onChange={(event) =>
                            setSourceVersionId(
                                event.target.value,
                            )
                        }
                    >
                        <option value="">
                            Start with an empty draft
                        </option>

                        {versions.map((version) => (
                            <option
                                key={version.id}
                                value={version.id}
                            >
                                Version{" "}
                                {version.versionNumber}
                                {" — "}
                                {version.status}
                            </option>
                        ))}
                    </select>

                    <p className="mt-2 text-xs text-gray-500">
                        Copy an existing configuration
                        instead of rebuilding its stages
                        and approvers.
                    </p>
                </WelfareField>
            )}

            <WelfareField label="Version description">
                <textarea
                    className={welfareInputClass}
                    rows={4}
                    maxLength={2000}
                    value={description}
                    disabled={submitting}
                    onChange={(event) =>
                        setDescription(
                            event.target.value,
                        )
                    }
                    placeholder="Describe the changes in this version"
                />
            </WelfareField>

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
                    disabled={submitting || loading}
                >
                    {submitting
                        ? "Saving..."
                        : initialData
                          ? "Update draft"
                          : "Create draft version"}
                </button>
            </div>
        </form>
    );
}