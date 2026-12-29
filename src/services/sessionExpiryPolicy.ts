export const SESSION_WARNING_SECONDS = 60;

export type SessionExpiryStatus =
    | "INVALID"
    | "ACTIVE"
    | "EXPIRING"
    | "EXPIRED";

export interface SessionExpiryState {

    status: SessionExpiryStatus;

    remainingSeconds: number;
}

export function getSessionExpiryState(
    expiresAt: number | null,

    now = Date.now(),

    warningSeconds = SESSION_WARNING_SECONDS,
): SessionExpiryState {

    if (
        expiresAt === null ||
        !Number.isFinite(expiresAt) ||
        !Number.isFinite(now)
    ) {

        return {
            status: "INVALID",
            remainingSeconds: 0,
        };
    }

    const remainingMilliseconds =
        expiresAt - now;

    if (remainingMilliseconds <= 0) {

        return {
            status: "EXPIRED",
            remainingSeconds: 0,
        };
    }

    const remainingSeconds =
        Math.ceil(
            remainingMilliseconds / 1000,
        );

    return {
        status:
            remainingMilliseconds <=
            warningSeconds * 1000

                ? "EXPIRING"
                : "ACTIVE",

        remainingSeconds,
    };
}

export function formatSessionCountdown(
    remainingSeconds: number,
): string {

    const seconds =
        Math.max(
            0,
            Math.floor(remainingSeconds),
        );

    const minutes =
        Math.floor(seconds / 60);

    const remainder =
        seconds % 60;

    return (
        `${String(minutes).padStart(2, "0")}:` +
        `${String(remainder).padStart(2, "0")}`
    );
}