export const PENDING_APPROVALS_CHANGED_EVENT =
    "welfare:pending-approvals-changed";

export function notifyPendingApprovalsChanged() {
    window.dispatchEvent(
        new Event(
            PENDING_APPROVALS_CHANGED_EVENT,
        ),
    );
}