import type {
    ElectionStatus,
    ElectionType,
    ElectionScopeType,
    ElectionNominationMode,
} from "../types/ElectionType";

export const ELECTION_STATUS_LABELS:
    Record<ElectionStatus, string> = {
        DRAFT: "Draft",
        PUBLISHED: "Published",
        NOMINATIONS_OPEN: "Nominations Open",
        NOMINATIONS_CLOSED: "Nominations Closed",
        VOTING_OPEN: "Voting Open",
        VOTING_CLOSED: "Voting Closed",
        RESULTS_PUBLISHED: "Results Published",
        COMPLETED: "Completed",
        CANCELLED: "Cancelled",
    };

export const ELECTION_TYPE_LABELS:
    Record<ElectionType, string> = {
        GENERAL: "General Election",
        BY_ELECTION: "By-election",
        COMMITTEE: "Committee Election",
        REFERENDUM: "Referendum",
        OTHER: "Other",
    };

export const ELECTION_SCOPE_LABELS:
    Record<ElectionScopeType, string> = {
        GLOBAL: "All Members",
        REGION: "Region",
        BRANCH: "Branch",
        CHAPTER: "Chapter",
        GROUP: "Group",
    };

export const ELECTION_NOMINATION_MODE_LABELS:
    Record<ElectionNominationMode, string> = {
        SELF: "Self-nomination",
        ADMIN: "Administrative Nomination",
        BOTH: "Both",
    };

export const ELECTION_PERMISSIONS = {
    VIEW: "view-elections",
    CREATE: "create-elections",
    UPDATE: "update-elections",

    PUBLISH: "publish-elections",
    CANCEL: "cancel-elections",

    MANAGE_POSITIONS:
        "manage-election-positions",

    MANAGE_CANDIDATES:
        "manage-election-candidates",

    REVIEW_CANDIDATES:
        "review-election-candidates",

    MANAGE_ELIGIBILITY:
        "manage-election-eligibility",

    VIEW_VOTER_REGISTER:
        "view-election-voter-register",

    MANAGE_VOTER_REGISTER:
        "manage-election-voter-register",

    MANAGE_NOMINATIONS:
        "manage-election-nominations",

    MANAGE_VOTING:
        "manage-election-voting",

    CALCULATE_RESULTS:
        "calculate-election-results",

    VIEW_RESULTS:
        "view-election-results",

    PUBLISH_RESULTS:
        "publish-election-results",

    COMPLETE:
        "complete-elections",

    VIEW_HISTORY:
        "view-election-history",
} as const;

export const ELECTION_DEFAULTS = {
    TIMEZONE: "Africa/Nairobi",
    PAGE_SIZE: 20,
    PAGE_SIZE_OPTIONS: [10, 20, 50, 100],
} as const;