import { useState } from "react";

import {
    Link,
    useParams,
} from "react-router-dom";

import PageMeta
    from "../../components/common/PageMeta";

import PageBreadcrumb
    from "../../components/common/PageBreadCrumb";

import ComponentCard
    from "../../components/common/ComponentCard";

import ElectionStatusBadge
    from "../../components/elections/ElectionStatusBadge";

import ElectionConfigurationWorkspace
    from "../../components/elections/ElectionConfigurationWorkspace";

import ElectionLifecyclePanel
    from "../../components/elections/ElectionLifecyclePanel";

import ElectionResultsPanel
    from "../../components/elections/ElectionResultsPanel";

import {
    useElectionDetails,
    useElectionHistory,
} from "../../hooks/useElection";

import {
    useAuth,
} from "../../hooks/useAuth";

import {
    ELECTION_TYPE_LABELS,
    ELECTION_NOMINATION_MODE_LABELS,
    ELECTION_STATUS_LABELS,
} from "../../constants/electionConstants";

import {
    formatElectionDate,
    getElectionScopeName,
    isElectionEditable,
    isElectionTerminal,
} from "../../utils/electionUtils";

type ElectionTab =
    | "OVERVIEW"
    | "CONFIGURATION"
    | "LIFECYCLE"
    | "RESULTS"
    | "HISTORY";

const tabs: {
    value: ElectionTab;
    label: string;
}[] = [
    {
        value: "OVERVIEW",
        label: "Overview",
    },
    {
        value: "CONFIGURATION",
        label: "Configuration",
    },
    {
        value: "LIFECYCLE",
        label: "Lifecycle",
    },
    {
        value: "RESULTS",
        label: "Results",
    },
    {
        value: "HISTORY",
        label: "History",
    },
];

const secondaryButton =
    "rounded-lg border border-gray-300 px-4 py-2.5 " +
    "text-sm font-medium text-gray-700 " +
    "dark:border-gray-700 dark:text-gray-300 " +
    "disabled:opacity-50";

const primaryButton =
    "rounded-lg bg-brand-500 px-4 py-2.5 " +
    "text-sm font-medium text-white hover:bg-brand-600 " +
    "disabled:opacity-50";

interface DetailItemProps {
    label: string;
    value: string | number;
}

function DetailItem({
    label,
    value,
}: DetailItemProps) {

    return (
        <div>

            <p className="text-sm text-gray-500">
                {label}
            </p>

            <p className="mt-1 text-sm font-medium text-gray-800 dark:text-white/90">
                {value}
            </p>

        </div>
    );
}

function DetailSection({
    title,
    items,
}: {
    title: string;
    items: DetailItemProps[];
}) {

    return (
        <section className="space-y-5">

            <h3 className="font-semibold text-gray-800 dark:text-white">
                {title}
            </h3>

            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">

                {items.map((item) => (

                    <DetailItem
                        key={item.label}
                        {...item}
                    />

                ))}

            </div>

        </section>
    );
}

export default function ElectionDetailsPage() {

    const {
        electionId = "",
    } = useParams();

    const { user } = useAuth();

    const [activeTab, setActiveTab] =
        useState<ElectionTab>("OVERVIEW");

    const {
        data: election,
        loading,
        error,
        refresh,
    } = useElectionDetails(electionId);

    const history =
        useElectionHistory(
            electionId,
            activeTab === "HISTORY",
        );

    const isAdmin = true
        // user?.userType === "ADMIN";

    if (loading && !election) {

        return (
            <p className="py-12 text-center text-sm text-gray-500">
                Loading election...
            </p>
        );
    }

    if (!election) {

        return (
            <div className="rounded-xl border border-gray-200 p-6 dark:border-gray-800">

                <p className="text-sm text-red-600">
                    {error || "Election not found."}
                </p>

                <div className="mt-4 flex flex-wrap gap-3">

                    <Link
                        to="/elections"
                        className={secondaryButton}
                    >
                        Back to Elections
                    </Link>

                    <button
                        type="button"
                        disabled={loading}
                        className={primaryButton}
                        onClick={() =>
                            void refresh()
                        }
                    >
                        Retry
                    </button>

                </div>

            </div>
        );
    }

    const formatDate = (
        value?: string | null,
    ) =>
        formatElectionDate(
            value,
            election.timezone,
        );

    const editable =
        isAdmin &&
        isElectionEditable(election);

    const canManage =
        isAdmin &&
        !error;

    const terminal =
        isElectionTerminal(election);

    const generalInformation: DetailItemProps[] = [
        {
            label: "Election Number",
            value: election.electionNumber,
        },
        {
            label: "Election Type",
            value: ELECTION_TYPE_LABELS[election.type],
        },
        {
            label: "Status",
            value: ELECTION_STATUS_LABELS[election.status],
        },
        {
            label: "Scope",
            value: getElectionScopeName(election),
        },
        {
            label: "Nomination Mode",
            value:
                ELECTION_NOMINATION_MODE_LABELS[
                    election.nominationMode
                ],
        },
        {
            label: "Timezone",
            value: election.timezone,
        },
        {
            label: "Registered Members",
            value: election._count?.voters ?? "—",
        },
        {
            label: "Created At",
            value: formatDate(election.createdAt),
        },
        {
            label: "Updated At",
            value: formatDate(election.updatedAt),
        },
    ];

    const scheduleInformation: DetailItemProps[] = [
        {
            label: "Nominations Open",
            value: formatDate(
                election.nominationsOpenAt,
            ),
        },
        {
            label: "Nominations Close",
            value: formatDate(
                election.nominationsCloseAt,
            ),
        },
        {
            label: "Voting Opens",
            value: formatDate(
                election.votingOpenAt,
            ),
        },
        {
            label: "Voting Closes",
            value: formatDate(
                election.votingCloseAt,
            ),
        },
        {
            label: "Automatically Open Voting",
            value: election.autoOpenVoting
                ? "Enabled"
                : "Disabled",
        },
        {
            label: "Automatically Close Voting",
            value: election.autoCloseVoting
                ? "Enabled"
                : "Disabled",
        },
    ];

    const lifecycleInformation: DetailItemProps[] = [
        {
            label: "Published At",
            value: formatDate(
                election.publishedAt,
            ),
        },
        {
            label: "Voter Register Generated",
            value: formatDate(
                election.voterRegisterAt,
            ),
        },
        {
            label: "Results Published",
            value: formatDate(
                election.resultsPublishedAt,
            ),
        },
        {
            label: "Completed At",
            value: formatDate(
                election.completedAt,
            ),
        },
        {
            label: "Cancelled At",
            value: formatDate(
                election.cancelledAt,
            ),
        },
        ...(election.cancellationReason
            ? [{
                label: "Cancellation Reason",
                value: election.cancellationReason,
            }]
            : []),
    ];

    async function handleElectionChanged() {

        const refreshed =
            await refresh();

        if (activeTab === "HISTORY") {
            await history.refresh();
        }

        return refreshed;
    }

    return (
        <>

            <PageMeta
                title={election.title}
                description="Election administration workspace."
            />

            <PageBreadcrumb
                pageTitle="Election Details"
            />

            <div className="space-y-6">

                {/* ELECTION HEADER */}

                <ComponentCard title="Election Details">

                    <div className="space-y-5">

                        <div className="flex flex-wrap items-start justify-between gap-4">

                            <div>

                                <p className="text-sm text-gray-500">
                                    {election.electionNumber}
                                </p>

                                <h2 className="mt-1 text-xl font-semibold text-gray-800 dark:text-white">
                                    {election.title}
                                </h2>

                                {election.description && (

                                    <p className="mt-2 whitespace-pre-wrap text-sm text-gray-500 dark:text-gray-400">
                                        {election.description}
                                    </p>

                                )}

                            </div>

                            <ElectionStatusBadge
                                status={election.status}
                            />

                        </div>

                        {/* QUICK NAVIGATION */}

                        <div className="flex flex-wrap items-center gap-3">

                            <Link
                                to="/elections"
                                className={secondaryButton}
                            >
                                Back to Elections
                            </Link>

                            <button
                                type="button"
                                disabled={loading}
                                onClick={() =>
                                    void handleElectionChanged()
                                }
                                className={secondaryButton}
                            >

                                {loading
                                    ? "Refreshing..."
                                    : "Refresh"}

                            </button>

                            {editable &&
                                !loading &&
                                !error && (

                                    <Link
                                        to={`/elections/${election.id}/edit`}
                                        className={secondaryButton}
                                    >
                                        Edit Election
                                    </Link>

                                )}

                            {isAdmin && !terminal && (

                                <button
                                    type="button"
                                    className={primaryButton}
                                    onClick={() =>
                                        setActiveTab(
                                            "LIFECYCLE",
                                        )
                                    }
                                >
                                    Manage Lifecycle
                                </button>

                            )}

                        </div>

                        {error && (

                            <div
                                role="alert"
                                className="rounded-lg bg-red-50 p-3 text-sm text-red-600 dark:bg-red-500/10 dark:text-red-400"
                            >

                                {error}

                                <p className="mt-1 text-xs">
                                    Refresh the election before
                                    making further changes.
                                </p>

                            </div>

                        )}

                    </div>

                </ComponentCard>

                {/* ADMINISTRATION WORKSPACE */}

                <div className="overflow-hidden rounded-xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/[0.03]">

                    <div
                        role="tablist"
                        aria-label="Election administration"
                        className="flex overflow-x-auto border-b border-gray-200 px-5 dark:border-gray-800"
                    >

                        {tabs.map((tab) => (

                            <button
                                key={tab.value}
                                type="button"
                                role="tab"
                                id={`election-tab-${tab.value}`}
                                aria-selected={
                                    activeTab === tab.value
                                }
                                aria-controls="election-tab-panel"
                                onClick={() =>
                                    setActiveTab(tab.value)
                                }
                                className={[
                                    "whitespace-nowrap border-b-2 px-5 py-4",
                                    "text-sm font-medium transition-colors",

                                    activeTab === tab.value
                                        ? "border-brand-500 text-brand-500"
                                        : "border-transparent text-gray-500 hover:text-gray-800 dark:hover:text-white",
                                ].join(" ")}
                            >
                                {tab.label}
                            </button>

                        ))}

                    </div>

                    <div
                        id="election-tab-panel"
                        role="tabpanel"
                        aria-labelledby={
                            `election-tab-${activeTab}`
                        }
                        className="p-5 sm:p-6"
                    >

                        {/* OVERVIEW */}

                        {activeTab === "OVERVIEW" && (

                            <div className="space-y-8">

                                <DetailSection
                                    title="General Information"
                                    items={generalInformation}
                                />

                                <div className="border-t border-gray-200 dark:border-gray-800" />

                                <DetailSection
                                    title="Election Schedule"
                                    items={scheduleInformation}
                                />

                                <div className="border-t border-gray-200 dark:border-gray-800" />

                                <DetailSection
                                    title="Lifecycle Information"
                                    items={lifecycleInformation}
                                />

                            </div>

                        )}

                        {/* CONFIGURATION */}

                        {activeTab === "CONFIGURATION" && (

                            <ElectionConfigurationWorkspace
                                key={election.id}
                                election={election}
                                canManage={canManage}
                                onChanged={handleElectionChanged}
                            />

                        )}

                        {/* LIFECYCLE */}

                        {activeTab === "LIFECYCLE" && (

                            <ElectionLifecyclePanel
                                key={election.id}
                                election={election}
                                canManage={canManage}
                                loading={loading}
                                onChanged={handleElectionChanged}
                            />

                        )}

                        {/* RESULTS */}

                        {activeTab === "RESULTS" && (

                            <ElectionResultsPanel
                                key={`${election.id}:${election.status}`}
                                election={election}
                                canManage={canManage && !loading}
                                onPublishRequested={() =>
                                    setActiveTab("LIFECYCLE")
                                }
                            />

                        )}

                        {/* HISTORY */}

                        {activeTab === "HISTORY" && (

                            <section className="space-y-4">

                                <div className="flex items-center justify-between gap-3">

                                    <h3 className="font-semibold text-gray-800 dark:text-white">
                                        Election Status History
                                    </h3>

                                    <button
                                        type="button"
                                        disabled={history.loading}
                                        onClick={() =>
                                            void history.refresh()
                                        }
                                        className={secondaryButton}
                                    >
                                        Refresh
                                    </button>

                                </div>

                                {history.error && (

                                    <div
                                        role="alert"
                                        className="rounded-lg bg-red-50 p-3 text-sm text-red-600"
                                    >
                                        {history.error}
                                    </div>

                                )}

                                {history.loading ? (

                                    <p className="py-8 text-center text-sm text-gray-500">
                                        Loading election history...
                                    </p>

                                ) : !history.data?.length ? (

                                    <p className="py-8 text-center text-sm text-gray-500">
                                        No election history available.
                                    </p>

                                ) : (

                                    <div className="overflow-x-auto rounded-xl border border-gray-200 dark:border-gray-800">

                                        <table className="w-full min-w-[500px] text-left">

                                            <thead className="bg-gray-50 dark:bg-gray-900">

                                                <tr>

                                                    {[
                                                        "Previous Status",
                                                        "New Status",
                                                        "Reason",
                                                    ].map((label) => (

                                                        <th
                                                            key={label}
                                                            className="px-4 py-3 text-xs font-medium text-gray-500"
                                                        >
                                                            {label}
                                                        </th>

                                                    ))}

                                                </tr>

                                            </thead>

                                            <tbody className="divide-y divide-gray-100 dark:divide-gray-800">

                                                {history.data.map(
                                                    (record) => (

                                                        <tr key={record.id}>

                                                            <td className="px-4 py-4 text-sm">

                                                                {record.previousStatus ? (

                                                                    <ElectionStatusBadge
                                                                        status={
                                                                            record.previousStatus
                                                                        }
                                                                    />

                                                                ) : (

                                                                    <span className="text-gray-400">
                                                                        —
                                                                    </span>

                                                                )}

                                                            </td>

                                                            <td className="px-4 py-4 text-sm">

                                                                <ElectionStatusBadge
                                                                    status={
                                                                        record.newStatus
                                                                    }
                                                                />

                                                            </td>

                                                            <td className="px-4 py-4 text-sm text-gray-600 dark:text-gray-300">
                                                                {record.reason || "—"}
                                                            </td>

                                                        </tr>

                                                    ),
                                                )}

                                            </tbody>

                                        </table>

                                    </div>

                                )}

                            </section>

                        )}

                    </div>

                </div>

            </div>

        </>
    );
}