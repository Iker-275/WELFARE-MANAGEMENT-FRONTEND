import type {
    NotificationAudience,
    NotificationAudienceCriterion,
} from "../types/NotificationType";

const UUID_PATTERN =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function normalizeNotificationAudience(
    audience: NotificationAudience,
): NotificationAudience {
    if (audience.mode === "ALL") {
        return { mode: "ALL" };
    }

    return {
        mode: "FILTERED",
        groupOperator: audience.groupOperator,
        groups: audience.groups.map((group) => ({
            name: group.name?.trim() || null,
            operator: group.operator,
            criteria: group.criteria.map(
                (criterion): NotificationAudienceCriterion => {
                    if (criterion.type === "ORGANIZATION_POSITIONS") {
                        return {
                            ...criterion,
                            values: criterion.values.map((target) => ({
                                positionId: target.positionId.trim(),
                                scopeType: target.scopeType,
                                scopeId:
                                    target.scopeType === "GLOBAL"
                                        ? null
                                        : target.scopeId?.trim() || null,
                            })),
                        };
                    }

                    return {
                        ...criterion,
                        values: [
                            ...new Set(
                                criterion.values.map((value) => value.trim()),
                            ),
                        ],
                    };
                },
            ),
        })),
    };
}

export function validateNotificationAudience(
    audience: NotificationAudience,
): string | null {
    if (audience.mode === "ALL") return null;

    if (!audience.groups.length) {
        return "Add at least one recipient group.";
    }

    for (const [groupIndex, group] of audience.groups.entries()) {
        const groupLabel = `Group ${groupIndex + 1}`;

        if (!group.criteria.length) {
            return `${groupLabel} requires at least one condition.`;
        }

        for (const criterion of group.criteria) {
            if (!criterion.values.length) {
                return `${groupLabel}: select values for ${criterion.type}.`;
            }

            if (criterion.type === "ORGANIZATION_POSITIONS") {
                for (const target of criterion.values) {
                    if (!UUID_PATTERN.test(target.positionId)) {
                        return `${groupLabel}: select a valid organization position.`;
                    }

                    if (
                        target.scopeType !== "GLOBAL" &&
                        !UUID_PATTERN.test(target.scopeId ?? "")
                    ) {
                        return `${groupLabel}: select a valid organization scope.`;
                    }
                }

                continue;
            }

            if (criterion.values.some((value) => !value.trim())) {
                return `${groupLabel}: complete all condition values.`;
            }

            if (
                criterion.type.endsWith("_IDS") &&
                criterion.values.some(
                    (value) => !UUID_PATTERN.test(value.trim()),
                )
            ) {
                return `${groupLabel}: enter valid record IDs.`;
            }
        }
    }

    return null;
}