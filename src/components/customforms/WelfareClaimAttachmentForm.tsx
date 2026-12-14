import {
    useRef,
    useState,
    type FormEvent,
} from "react";

import {
    CLAIM_DOCUMENT_TYPES,
    CLAIM_ATTACHMENT_MAX_SIZE,
    CLAIM_ATTACHMENT_MIME_TYPES,
    type AddClaimAttachmentDto,
} from "../../types/WelfareClaimApiType";

import {
    OrganizationField,
    OrganizationFeedback,
    organizationInputClass,
    organizationButtonClass,
} from "../customComponents/OrganizationSharedComponents";

import {
    formatClaimEnum,
} from "../../utils/welfareClaimUtils";

interface Props {
    submitting: boolean;

    onSubmit: (
        payload: AddClaimAttachmentDto,
    ) => Promise<boolean>;
}

export default function WelfareClaimAttachmentForm({
    submitting,
    onSubmit,
}: Props) {
    const inputRef =
        useRef<HTMLInputElement>(null);

    const [file, setFile] =
        useState<File | null>(null);

    const [documentType, setDocumentType] =
        useState("OTHER");

    const [description, setDescription] =
        useState("");

    const [error, setError] =
        useState<string | null>(null);

    function selectFile(selected?: File) {
        setError(null);
        setFile(null);

        if (!selected) {
            return;
        }

        if (
            !CLAIM_ATTACHMENT_MIME_TYPES.includes(
                selected.type,
            )
        ) {
            setError(
                "Only PDF, JPEG and PNG files are supported.",
            );

            return;
        }

        if (
            !/\.(pdf|jpe?g|png)$/i.test(selected.name)
        ) {
            setError("Invalid file extension.");

            return;
        }

        if (
            selected.size === 0 ||
            selected.size > CLAIM_ATTACHMENT_MAX_SIZE
        ) {
            setError(
                "The file must not be empty or exceed 10 MB.",
            );

            return;
        }

        setFile(selected);
    }

    async function handleSubmit(event: FormEvent) {
        event.preventDefault();

        if (!file) {
            setError(
                "Please select a supporting document.",
            );

            return;
        }

        const success = await onSubmit({
            file,
            documentType,
            description: description.trim(),
        });

        if (success) {
            setFile(null);
            setDocumentType("OTHER");
            setDescription("");
            setError(null);

            if (inputRef.current) {
                inputRef.current.value = "";
            }
        }
    }

    return (
        <form
            onSubmit={handleSubmit}
            className="space-y-4 rounded-xl border border-gray-200 p-5 dark:border-gray-800"
        >
            <h3 className="font-semibold text-gray-800 dark:text-white">
                Add supporting document
            </h3>

            <OrganizationFeedback error={error} />

            <OrganizationField label="Document type">
                <select
                    className={organizationInputClass}
                    value={documentType}
                    disabled={submitting}
                    onChange={(event) =>
                        setDocumentType(event.target.value)
                    }
                >
                    {CLAIM_DOCUMENT_TYPES.map((type) => (
                        <option key={type} value={type}>
                            {formatClaimEnum(type)}
                        </option>
                    ))}
                </select>
            </OrganizationField>

            <OrganizationField
                label="Supporting file"
                required
            >
                <input
                    ref={inputRef}
                    type="file"
                    accept=".pdf,.jpg,.jpeg,.png"
                    disabled={submitting}
                    className={organizationInputClass}
                    onChange={(event) =>
                        selectFile(
                            event.target.files?.[0],
                        )
                    }
                />

                <p className="mt-1 text-xs text-gray-500">
                    PDF, JPEG or PNG. Maximum 10 MB.
                </p>
            </OrganizationField>

            <OrganizationField label="Description">
                <textarea
                    className={organizationInputClass}
                    value={description}
                    maxLength={1000}
                    disabled={submitting}
                    onChange={(event) =>
                        setDescription(event.target.value)
                    }
                />
            </OrganizationField>

            <button
                type="submit"
                disabled={!file || submitting}
                className={organizationButtonClass}
            >
                {submitting
                    ? "Uploading..."
                    : "Upload document"}
            </button>
        </form>
    );
}