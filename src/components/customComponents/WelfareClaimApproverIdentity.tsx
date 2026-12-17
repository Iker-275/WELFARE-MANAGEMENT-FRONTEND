import type {
    WelfareUserReference,
} from "../../types/WelfareWorkflowType";

interface Props {
    user?: WelfareUserReference | null;
}

export function resolveWelfareApproverName(
    user?: WelfareUserReference | null,
): string {
    if (!user) {
        return "Assigned approver";
    }

    const profile = user.member?.profile;

    const memberName = [
        profile?.firstName,
        profile?.otherNames,
        profile?.lastName,
    ]
        .filter(
            (value): value is string =>
                typeof value === "string" &&
                value.trim().length > 0,
        )
        .map((value) => value.trim())
        .join(" ");

    if (memberName) {
        return memberName;
    }

    const userName = [
        user.firstName,
        user.lastName,
    ]
        .filter(
            (value): value is string =>
                typeof value === "string" &&
                value.trim().length > 0,
        )
        .map((value) => value.trim())
        .join(" ");

    if (userName) {
        return userName;
    }

    return "Assigned approver";
}

export default function WelfareClaimApproverIdentity({
    user,
}: Props) {
    const fullName =
        resolveWelfareApproverName(user);

    const membershipNumber =
        user?.member?.membershipNumber;

    const initials =
        fullName === "Assigned approver"
            ? "AP"
            : fullName
                  .split(/\s+/)
                  .slice(0, 2)
                  .map((name) =>
                      name.charAt(0).toUpperCase(),
                  )
                  .join("");

    const isAdministrator =
        user?.userType === "ADMIN";

    return (
        <div className="flex min-w-0 items-center gap-3">
            <div
                aria-hidden="true"
                className="
                    flex h-10 w-10 shrink-0
                    items-center justify-center
                    rounded-full
                    bg-brand-50
                    text-sm font-semibold
                    text-brand-600
                    dark:bg-brand-500/10
                    dark:text-brand-400
                "
            >
                {initials}
            </div>

            <div className="min-w-0">
                <p className="break-words text-sm font-semibold text-gray-800 dark:text-white">
                    {fullName}
                </p>

                {membershipNumber ? (
                    <p className="mt-0.5 text-xs text-gray-500 dark:text-gray-400">
                        Membership No:{" "}
                        {membershipNumber}
                    </p>
                ) : isAdministrator ? (
                    <p className="mt-0.5 text-xs text-gray-500 dark:text-gray-400">
                        Administrator
                    </p>
                ) : (
                    <p className="mt-0.5 text-xs text-gray-500 dark:text-gray-400">
                        Welfare approver
                    </p>
                )}
            </div>
        </div>
    );
}