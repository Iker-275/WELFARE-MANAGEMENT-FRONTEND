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

import MemberElectionNominationPanel
    from "../../components/elections/MemberElectionNominationPanel";

import {
    useMemberElectionDetails,
} from "../../hooks/useMemberElection";

import {
    formatElectionDate,
} from "../../utils/electionUtils";

import {
    formatElectionEnum,
} from "../../utils/electionNominationUtils";

import {
    getMemberElectionScopeName,
} from "../../utils/memberElectionUtils";

type Tab =
    | "OVERVIEW"
    | "CANDIDATES"
    | "NOMINATIONS";

const tabs: {
    value: Tab;
    label: string;
}[] = [
    {
        value: "OVERVIEW",
        label: "Overview",
    },
    {
        value: "CANDIDATES",
        label: "Positions & Candidates",
    },
    {
        value: "NOMINATIONS",
        label: "My Nominations",
    },
];

export default function MyElectionDetailsPage() {

    const {
        electionId = "",
    } = useParams();

    const resource =
        useMemberElectionDetails(electionId);

    const [activeTab, setActiveTab] =
        useState<Tab>("OVERVIEW");

    const election = resource.data;

    if (resource.loading && !election) {

        return (
            <p className="py-12 text-center text-sm text-gray-500">
                Loading election...
            </p>
        );
    }

    if (!election) {

        return (
            <div className="space-y-4 rounded-xl border border-gray-200 p-6 dark:border-gray-800">

                <p className="text-sm text-red-600">
                    {resource.error || "Election not found."}
                </p>

                <Link
                    to="/my-elections"
                    className="text-sm text-brand-500"
                >
                    Back to My Elections
                </Link>

            </div>
        );
    }

    const {
        participation,
        actions,
    } = election;

    const details = [
        {
            label: "Election Type",
            value: formatElectionEnum(election.type),
        },
        {
            label: "Scope",
            value: getMemberElectionScopeName(election),
        },
        {
            label: "Nomination Mode",
            value: formatElectionEnum(election.nominationMode),
        },
        {
            label: "Timezone",
            value: election.timezone,
        },
        {
            label: "Nominations Open",
            value: formatElectionDate(
                election.nominationsOpenAt,
                election.timezone,
            ),
        },
        {
            label: "Nominations Close",
            value: formatElectionDate(
                election.nominationsCloseAt,
                election.timezone,
            ),
        },
        {
            label: "Voting Opens",
            value: formatElectionDate(
                election.votingOpenAt,
                election.timezone,
            ),
        },
        {
            label: "Voting Closes",
            value: formatElectionDate(
                election.votingCloseAt,
                election.timezone,
            ),
        },
    ];

    return (
        <>

            <PageMeta
                title={election.title}
                description="Member election details."
            />

            <PageBreadcrumb
                pageTitle="Election Details"
            />

            <div className="space-y-6">

                <ComponentCard title="Election Details">

                    <div className="space-y-5">

                        <div className="flex flex-wrap items-start justify-between gap-3">

                            <div>

                                <p className="text-sm text-gray-500">
                                    {election.electionNumber}
                                </p>

                                <h2 className="mt-1 text-xl font-semibold text-gray-800 dark:text-white">
                                    {election.title}
                                </h2>

                                {election.description && (

                                    <p className="mt-2 whitespace-pre-wrap text-sm text-gray-500">
                                        {election.description}
                                    </p>

                                )}

                            </div>

                            <ElectionStatusBadge
                                status={election.status}
                            />

                        </div>

                        <div className="flex flex-wrap gap-3">

                            <Link
                                to="/my-elections"
                                className="rounded-lg border border-gray-300 px-4 py-2.5 text-sm dark:border-gray-700 dark:text-gray-300"
                            >
                                Back to Elections
                            </Link>

                            <button
                                type="button"
                                disabled={resource.loading}
                                onClick={() =>
                                    void resource.refresh()
                                }
                                className="rounded-lg border border-gray-300 px-4 py-2.5 text-sm dark:border-gray-700 dark:text-gray-300"
                            >
                                Refresh
                            </button>

                            {!resource.error &&
                                actions.canViewBallot &&
                                actions.canVote && (

                                    <Link
                                        to={`/my-elections/${election.id}/ballot`}
                                        className="rounded-lg bg-brand-500 px-4 py-2.5 text-sm font-medium text-white"
                                    >
                                        Vote Now
                                    </Link>

                                )}

                            {!resource.error &&
                                actions.canViewResults && (

                                    <Link
                                        to={`/my-elections/${election.id}/results`}
                                        className="rounded-lg bg-brand-500 px-4 py-2.5 text-sm font-medium text-white"
                                    >
                                        View Results
                                    </Link>

                                )}

                        </div>

                        {resource.error && (

                            <p
                                role="alert"
                                className="text-sm text-red-600"
                            >
                                {resource.error}
                            </p>

                        )}

                    </div>

                </ComponentCard>

                {/* PARTICIPATION */}

                <ComponentCard title="My Participation">

                    <div className="grid gap-5 sm:grid-cols-3">

                        <div>

                            <p className="text-sm text-gray-500">
                                Voter Registration
                            </p>

                            <p className="mt-1 font-medium text-gray-800 dark:text-white">

                                {participation.registered
                                    ? "Registered"
                                    : "Not Registered"}

                            </p>

                        </div>

                        <div>

                            <p className="text-sm text-gray-500">
                                Voting Eligibility
                            </p>

                            <p className="mt-1 font-medium text-gray-800 dark:text-white">

                                {!participation.registered
                                    ? "Not Determined"
                                    : participation.isEligible
                                        ? "Eligible"
                                        : "Not Eligible"}

                            </p>

                        </div>

                        <div>

                            <p className="text-sm text-gray-500">
                                Voting Status
                            </p>

                            <p className="mt-1 font-medium text-gray-800 dark:text-white">

                                {participation.hasVoted
                                    ? "Vote Submitted"
                                    : "Not Voted"}

                            </p>

                        </div>

                    </div>

                    {participation.exclusionReason && (

                        <div className="mt-4 rounded-lg bg-amber-50 p-3 text-sm text-amber-700 dark:bg-amber-500/10 dark:text-amber-400">

                            Eligibility restriction:{" "}

                            {formatElectionEnum(
                                participation.exclusionReason,
                            )}

                        </div>

                    )}

                    {participation.hasVoted && (

                        <div className="mt-4 rounded-lg bg-green-50 p-3 text-sm text-green-700 dark:bg-green-500/10 dark:text-green-400">
                            Your participation has been recorded.
                            You cannot submit another vote for this election.
                        </div>

                    )}

                </ComponentCard>

                {/* WORKSPACE */}

                <div className="overflow-hidden rounded-xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/[0.03]">

                    <div
                        role="tablist"
                        className="flex overflow-x-auto border-b border-gray-200 px-4 dark:border-gray-800"
                    >

                        {tabs.map((tab) => (

                            <button
                                key={tab.value}
                                type="button"
                                role="tab"
                                aria-selected={
                                    activeTab === tab.value
                                }
                                onClick={() =>
                                    setActiveTab(tab.value)
                                }
                                className={[
                                    "whitespace-nowrap border-b-2 px-4 py-4 text-sm font-medium",

                                    activeTab === tab.value
                                        ? "border-brand-500 text-brand-500"
                                        : "border-transparent text-gray-500",
                                ].join(" ")}
                            >
                                {tab.label}
                            </button>

                        ))}

                    </div>

                    <div
                        role="tabpanel"
                        className="p-5"
                    >

                        {activeTab === "OVERVIEW" && (

                            <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">

                                {details.map((item) => (

                                    <div key={item.label}>

                                        <p className="text-sm text-gray-500">
                                            {item.label}
                                        </p>

                                        <p className="mt-1 text-sm font-medium text-gray-800 dark:text-white">
                                            {item.value}
                                        </p>

                                    </div>

                                ))}

                            </div>

                        )}

                        {activeTab === "CANDIDATES" && (

                            <div className="space-y-5">

                                {election.positions.map(
                                    (position) => (

                                        <section
                                            key={position.id}
                                            className="space-y-4 rounded-xl border border-gray-200 p-5 dark:border-gray-800"
                                        >

                                            <div>

                                                <h3 className="font-semibold text-gray-800 dark:text-white">
                                                    {position.title}
                                                </h3>

                                                <p className="mt-1 text-sm text-gray-500">
                                                    {position.seatCount} seats
                                                </p>

                                                {position.description && (

                                                    <p className="mt-2 text-sm text-gray-500">
                                                        {position.description}
                                                    </p>

                                                )}

                                            </div>

                                            {position.contestType === "REFERENDUM" ? (

                                                <div className="space-y-2">

                                                    {position.options.map(
                                                        (option) => (

                                                            <div
                                                                key={option.id}
                                                                className="rounded-lg bg-gray-50 p-3 text-sm dark:bg-gray-800 dark:text-gray-300"
                                                            >
                                                                {option.label}
                                                            </div>

                                                        ),
                                                    )}

                                                </div>

                                            ) : position.candidates.length === 0 ? (

                                                <p className="text-sm text-gray-500">
                                                    No approved candidates yet.
                                                </p>

                                            ) : (

                                                <div className="grid gap-3 md:grid-cols-2">

                                                    {position.candidates.map(
                                                        (candidate) => (

                                                            <article
                                                                key={candidate.id}
                                                                className="rounded-lg bg-gray-50 p-4 dark:bg-gray-800"
                                                            >

                                                                <h4 className="font-medium text-gray-800 dark:text-white">
                                                                    {candidate.displayName}
                                                                </h4>

                                                                {candidate.manifesto && (

                                                                    <p className="mt-2 whitespace-pre-wrap text-sm text-gray-500">
                                                                        {candidate.manifesto}
                                                                    </p>

                                                                )}

                                                            </article>

                                                        ),
                                                    )}

                                                </div>

                                            )}

                                        </section>

                                    ),
                                )}

                            </div>

                        )}

                        {activeTab === "NOMINATIONS" && (

                            <MemberElectionNominationPanel
                                key={election.id}
                                election={election}
                                onChanged={resource.refresh}
                            />

                        )}

                    </div>

                </div>

            </div>

        </>
    );
}