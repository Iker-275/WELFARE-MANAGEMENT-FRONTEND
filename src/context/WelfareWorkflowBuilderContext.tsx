import {
    createContext,
    useCallback,
    useRef,
    useState,
} from "react";

import type { ReactNode } from "react";

import welfareWorkflowVersionService from "../api/WelfareWorkflowVersionApi";
import welfareWorkflowStageService from "../api/WelfareWorkflowStageApi";
import welfareStageApproverService from "../api/WelfareStageApproverApi";

import { getApiError } from "../utils/apiError";

import type {
    WelfareResponse,
    WelfareWorkflowVersion,
    WelfareWorkflowStage,
    WelfareStageApprover,
    WelfarePublicationPreview,
    UpdateWelfareWorkflowVersionDto,
    CreateWelfareWorkflowStageDto,
    UpdateWelfareWorkflowStageDto,
    CreateWelfareStageApproverDto,
    UpdateWelfareStageApproverDto,
} from "../types/WelfareWorkflowType";

interface WelfareWorkflowBuilderContextType {
    version: WelfareWorkflowVersion | null;

    stages: WelfareWorkflowStage[];

    selectedStage: WelfareWorkflowStage | null;

    selectedApprover: WelfareStageApprover | null;

    publicationPreview: WelfarePublicationPreview | null;

    loading: boolean;
    submitting: boolean;
    validating: boolean;
    canEdit: boolean;

    message: string;
    error: string;

    fetchVersion: (
        id: string,
    ) => Promise<WelfareWorkflowVersion | null>;

    fetchVersionByNumber: (
        workflowId: string,
        versionNumber: number,
    ) => Promise<WelfareWorkflowVersion | null>;

    fetchStage: (
        stageId: string,
    ) => Promise<WelfareWorkflowStage | null>;

    fetchApprover: (
        approverId: string,
    ) => Promise<WelfareStageApprover | null>;

    updateVersion: (
        payload: UpdateWelfareWorkflowVersionDto,
    ) => Promise<boolean>;

    createStage: (
        payload: CreateWelfareWorkflowStageDto,
    ) => Promise<boolean>;

    updateStage: (
        stageId: string,
        payload: UpdateWelfareWorkflowStageDto,
    ) => Promise<boolean>;

    moveStage: (
        stageId: string,
        stageOrder: number,
    ) => Promise<boolean>;

    reorderStages: (
        orderedStageIds: string[],
    ) => Promise<boolean>;

    activateStage: (
        stageId: string,
    ) => Promise<boolean>;

    deactivateStage: (
        stageId: string,
    ) => Promise<boolean>;

    deleteStage: (
        stageId: string,
    ) => Promise<boolean>;

    createApprover: (
        stageId: string,
        payload: CreateWelfareStageApproverDto,
    ) => Promise<boolean>;

    updateApprover: (
        approverId: string,
        payload: UpdateWelfareStageApproverDto,
    ) => Promise<boolean>;

    activateApprover: (
        approverId: string,
    ) => Promise<boolean>;

    deactivateApprover: (
        approverId: string,
    ) => Promise<boolean>;

    deleteApprover: (
        approverId: string,
    ) => Promise<boolean>;

    previewPublication: () => Promise<
        WelfarePublicationPreview | null
    >;

    publishVersion: () => Promise<boolean>;

    retireVersion: () => Promise<boolean>;

    clearMessage: () => void;

    resetBuilder: () => void;
}

export const WelfareWorkflowBuilderContext =
    createContext<
        WelfareWorkflowBuilderContextType | undefined
    >(undefined);

export function WelfareWorkflowBuilderProvider({
    children,
}: {
    children: ReactNode;
}) {
    const [version, setVersion] =
        useState<WelfareWorkflowVersion | null>(null);

    const [selectedStage, setSelectedStage] =
        useState<WelfareWorkflowStage | null>(null);

    const [selectedApprover, setSelectedApprover] =
        useState<WelfareStageApprover | null>(null);

    const [
        publicationPreview,
        setPublicationPreview,
    ] = useState<WelfarePublicationPreview | null>(
        null,
    );

    const [loading, setLoading] = useState(false);

    const [submitting, setSubmitting] = useState(false);

    const [validating, setValidating] = useState(false);

    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    const versionRef =
        useRef<WelfareWorkflowVersion | null>(null);

    const previewRef =
        useRef<WelfarePublicationPreview | null>(null);

    const mutationLock = useRef(false);
    const validationLock = useRef(false);

    const versionRequest = useRef(0);
    const stageRequest = useRef(0);
    const approverRequest = useRef(0);
    const previewRequest = useRef(0);

    const builderGeneration = useRef(0);

    const stages = [...(version?.stages ?? [])].sort(
        (a, b) => a.stageOrder - b.stageOrder,
    );

    const canEdit = version?.status === "DRAFT";

    const clearMessage = useCallback(() => {
        setMessage("");
        setError("");
    }, []);

    const invalidatePreview = useCallback(() => {
        previewRequest.current++;

        previewRef.current = null;

        setPublicationPreview(null);
    }, []);

    const resetBuilder = useCallback(() => {
        builderGeneration.current++;

        versionRequest.current++;
        stageRequest.current++;
        approverRequest.current++;

        versionRef.current = null;

        setVersion(null);
        setSelectedStage(null);
        setSelectedApprover(null);

        invalidatePreview();

        setLoading(false);
        setMessage("");
        setError("");
    }, [invalidatePreview]);

    const loadVersion = useCallback(
        async (
            request: () => Promise<
                WelfareResponse<WelfareWorkflowVersion>
            >,
        ): Promise<WelfareWorkflowVersion | null> => {
            const requestId = ++versionRequest.current;

            setLoading(true);
            setError("");

            invalidatePreview();

            try {
                const response = await request();

                if (
                    requestId !== versionRequest.current
                ) {
                    return null;
                }

                if (!response.success) {
                    throw new Error(response.message);
                }

                versionRef.current = response.data;

                setVersion(response.data);

                setSelectedStage(null);
                setSelectedApprover(null);

                return response.data;
            } catch (err) {
                if (
                    requestId === versionRequest.current
                ) {
                    setError(getApiError(err).message);
                }

                return null;
            } finally {
                if (
                    requestId === versionRequest.current
                ) {
                    setLoading(false);
                }
            }
        },
        [invalidatePreview],
    );

    const fetchVersion = useCallback(
        (id: string) =>
            loadVersion(() =>
                welfareWorkflowVersionService.getById(
                    id,
                ),
            ),
        [loadVersion],
    );

    const fetchVersionByNumber = useCallback(
        (
            workflowId: string,
            versionNumber: number,
        ) =>
            loadVersion(() =>
                welfareWorkflowVersionService.getByNumber(
                    workflowId,
                    versionNumber,
                ),
            ),
        [loadVersion],
    );

    const fetchStage = useCallback(
        async (stageId: string) => {
            const requestId = ++stageRequest.current;
            const generation = builderGeneration.current;

            try {
                const response =
                    await welfareWorkflowStageService.getById(
                        stageId,
                    );

                if (
                    requestId !== stageRequest.current ||
                    generation !== builderGeneration.current
                ) {
                    return null;
                }

                if (!response.success) {
                    throw new Error(response.message);
                }

                setSelectedStage(response.data);

                return response.data;
            } catch (err) {
                if (
                    requestId === stageRequest.current &&
                    generation === builderGeneration.current
                ) {
                    setError(getApiError(err).message);
                }

                return null;
            }
        },
        [],
    );

    const fetchApprover = useCallback(
        async (approverId: string) => {
            const requestId = ++approverRequest.current;
            const generation = builderGeneration.current;

            try {
                const response =
                    await welfareStageApproverService.getById(
                        approverId,
                    );

                if (
                    requestId !== approverRequest.current ||
                    generation !== builderGeneration.current
                ) {
                    return null;
                }

                if (!response.success) {
                    throw new Error(response.message);
                }

                setSelectedApprover(response.data);

                return response.data;
            } catch (err) {
                if (
                    requestId === approverRequest.current &&
                    generation === builderGeneration.current
                ) {
                    setError(getApiError(err).message);
                }

                return null;
            }
        },
        [],
    );

    const executeMutation = useCallback(
        async <T,>(
            request: (
                versionId: string,
            ) => Promise<WelfareResponse<T>>,
            requiredStatus:
                | "DRAFT"
                | "PUBLISHED" = "DRAFT",
        ): Promise<boolean> => {
            if (
                mutationLock.current ||
                validationLock.current
            ) {
                return false;
            }

            const current = versionRef.current;

            if (!current) {
                setError(
                    "No workflow version has been selected.",
                );

                return false;
            }

            if (current.status !== requiredStatus) {
                setError(
                    `This operation requires a ${requiredStatus.toLowerCase()} workflow version.`,
                );

                return false;
            }

            const generation = builderGeneration.current;

            mutationLock.current = true;

            setSubmitting(true);
            setMessage("");
            setError("");

            invalidatePreview();

            try {
                const response = await request(current.id);

                if (!response.success) {
                    throw new Error(response.message);
                }

                if (
                    generation === builderGeneration.current
                ) {
                    const refreshed =
                        await fetchVersion(current.id);

                    if (!refreshed) {
                        versionRef.current = null;
                        setVersion(null);
                    }

                    setMessage(response.message);
                }

                return true;
            } catch (err) {
                if (
                    generation === builderGeneration.current
                ) {
                    setError(getApiError(err).message);
                }

                return false;
            } finally {
                mutationLock.current = false;

                setSubmitting(false);
            }
        },
        [fetchVersion, invalidatePreview],
    );

    const updateVersion = useCallback(
        (payload: UpdateWelfareWorkflowVersionDto) =>
            executeMutation((versionId) =>
                welfareWorkflowVersionService.updateDraft(
                    versionId,
                    payload,
                ),
            ),
        [executeMutation],
    );

    const createStage = useCallback(
        (payload: CreateWelfareWorkflowStageDto) =>
            executeMutation((versionId) =>
                welfareWorkflowStageService.create(
                    versionId,
                    payload,
                ),
            ),
        [executeMutation],
    );

    const updateStage = useCallback(
        (
            stageId: string,
            payload: UpdateWelfareWorkflowStageDto,
        ) =>
            executeMutation(() =>
                welfareWorkflowStageService.update(
                    stageId,
                    payload,
                ),
            ),
        [executeMutation],
    );

    const moveStage = useCallback(
        (stageId: string, stageOrder: number) =>
            executeMutation(() =>
                welfareWorkflowStageService.move(
                    stageId,
                    { stageOrder },
                ),
            ),
        [executeMutation],
    );

    const reorderStages = useCallback(
        (orderedStageIds: string[]) =>
            executeMutation((versionId) =>
                welfareWorkflowStageService.reorder(
                    versionId,
                    { orderedStageIds },
                ),
            ),
        [executeMutation],
    );

    const activateStage = useCallback(
        (stageId: string) =>
            executeMutation(() =>
                welfareWorkflowStageService.activate(
                    stageId,
                ),
            ),
        [executeMutation],
    );

    const deactivateStage = useCallback(
        (stageId: string) =>
            executeMutation(() =>
                welfareWorkflowStageService.deactivate(
                    stageId,
                ),
            ),
        [executeMutation],
    );

    const deleteStage = useCallback(
        (stageId: string) =>
            executeMutation(() =>
                welfareWorkflowStageService.remove(
                    stageId,
                ),
            ),
        [executeMutation],
    );

    const createApprover = useCallback(
        (
            stageId: string,
            payload: CreateWelfareStageApproverDto,
        ) =>
            executeMutation(() =>
                welfareStageApproverService.create(
                    stageId,
                    payload,
                ),
            ),
        [executeMutation],
    );

    const updateApprover = useCallback(
        (
            approverId: string,
            payload: UpdateWelfareStageApproverDto,
        ) =>
            executeMutation(() =>
                welfareStageApproverService.update(
                    approverId,
                    payload,
                ),
            ),
        [executeMutation],
    );

    const activateApprover = useCallback(
        (approverId: string) =>
            executeMutation(() =>
                welfareStageApproverService.activate(
                    approverId,
                ),
            ),
        [executeMutation],
    );

    const deactivateApprover = useCallback(
        (approverId: string) =>
            executeMutation(() =>
                welfareStageApproverService.deactivate(
                    approverId,
                ),
            ),
        [executeMutation],
    );

    const deleteApprover = useCallback(
        (approverId: string) =>
            executeMutation(() =>
                welfareStageApproverService.remove(
                    approverId,
                ),
            ),
        [executeMutation],
    );

    const previewPublication = useCallback(
        async (): Promise<
            WelfarePublicationPreview | null
        > => {
            if (
                mutationLock.current ||
                validationLock.current
            ) {
                return null;
            }

            const current = versionRef.current;

            if (!current || current.status !== "DRAFT") {
                setError(
                    "Only draft versions can be validated for publication.",
                );

                return null;
            }

            const requestId = ++previewRequest.current;

            validationLock.current = true;

            setValidating(true);
            setError("");
            setMessage("");

            previewRef.current = null;
            setPublicationPreview(null);

            try {
                const response =
                    await welfareWorkflowVersionService.previewPublication(
                        current.id,
                    );

                if (
                    requestId !== previewRequest.current
                ) {
                    return null;
                }

                if (!response.success) {
                    throw new Error(response.message);
                }

                previewRef.current = response.data;

                setPublicationPreview(response.data);

                setMessage(response.message);

                return response.data;
            } catch (err) {
                if (
                    requestId === previewRequest.current
                ) {
                    setError(getApiError(err).message);
                }

                return null;
            } finally {
                validationLock.current = false;

                setValidating(false);
            }
        },
        [],
    );

    const publishVersion = useCallback(async () => {
        if (!previewRef.current?.valid) {
            setError(
                "Validate the current configuration successfully before publishing.",
            );

            return false;
        }

        return executeMutation((versionId) =>
            welfareWorkflowVersionService.publish(
                versionId,
            ),
        );
    }, [executeMutation]);

    const retireVersion = useCallback(
        () =>
            executeMutation(
                (versionId) =>
                    welfareWorkflowVersionService.retire(
                        versionId,
                    ),
                "PUBLISHED",
            ),
        [executeMutation],
    );

    return (
        <WelfareWorkflowBuilderContext.Provider
            value={{
                version,
                stages,
                selectedStage,
                selectedApprover,
                publicationPreview,

                loading,
                submitting,
                validating,
                canEdit,

                message,
                error,

                fetchVersion,
                fetchVersionByNumber,
                fetchStage,
                fetchApprover,

                updateVersion,

                createStage,
                updateStage,
                moveStage,
                reorderStages,
                activateStage,
                deactivateStage,
                deleteStage,

                createApprover,
                updateApprover,
                activateApprover,
                deactivateApprover,
                deleteApprover,

                previewPublication,
                publishVersion,
                retireVersion,

                clearMessage,
                resetBuilder,
            }}
        >
            {children}
        </WelfareWorkflowBuilderContext.Provider>
    );
}