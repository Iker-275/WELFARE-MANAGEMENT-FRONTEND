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

import ElectionContestResults
    from "../../components/elections/ElectionContestResults";

import {
    useMemberElectionResults,
} from "../../hooks/useMemberElection";

import {
    formatElectionDate,
} from "../../utils/electionUtils";

export default function MemberElectionResultsPage() {

    const {
        electionId = "",
    } = useParams();

    const resource =
        useMemberElectionResults(electionId);

    const results = resource.data;

    return (
        <>

            <PageMeta
                title="Election Results"
                description="Official published election results."
            />

            <PageBreadcrumb
                pageTitle="Election Results"
            />

            <div className="space-y-6">

                <div className="flex flex-wrap items-center gap-3">

                    <Link
                        to={`/my-elections/${electionId}`}
                        className="rounded-lg border border-gray-300 px-4 py-2.5 text-sm dark:border-gray-700 dark:text-gray-300"
                    >
                        Back to Election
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

                </div>

                {resource.error ? (

                    <ComponentCard title="Results Unavailable">

                        <p className="text-sm text-red-600">
                            {resource.error}
                        </p>

                    </ComponentCard>

                ) : resource.loading && !results ? (

                    <p className="py-12 text-center text-sm text-gray-500">
                        Loading election results...
                    </p>

                ) : !results ? (

                    <ComponentCard title="Results Unavailable">

                        <p className="text-sm text-gray-500">
                            No published results are available.
                        </p>

                    </ComponentCard>

                ) : (

                    <>

                        <ComponentCard title={results.title}>

                            <p className="text-sm text-gray-500">
                                {results.electionNumber}
                            </p>

                            <p className="mt-2 text-sm text-green-600">
                                Official Published Results
                            </p>

                            <p className="mt-2 text-sm text-gray-500">

                                Published:{" "}

                                {formatElectionDate(
                                    results.resultsPublishedAt,
                                    "UTC",
                                )}

                                {" UTC"}

                            </p>

                        </ComponentCard>

                        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">

                            {[
                                {
                                    label: "Eligible Voters",
                                    value: results.turnout.eligible,
                                },
                                {
                                    label: "Members Voted",
                                    value: results.turnout.voted,
                                },
                                {
                                    label: "Ballots Cast",
                                    value: results.turnout.ballots,
                                },
                                {
                                    label: "Turnout",
                                    value:
                                        `${results.turnout.turnoutPercentage}%`,
                                },
                            ].map((item) => (

                                <div
                                    key={item.label}
                                    className="rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03]"
                                >

                                    <p className="text-sm text-gray-500">
                                        {item.label}
                                    </p>

                                    <p className="mt-2 text-2xl font-semibold text-gray-800 dark:text-white">
                                        {item.value}
                                    </p>

                                </div>

                            ))}

                        </div>

                        {results.positions.map(
                            (contest) => (

                                <ElectionContestResults
                                    key={contest.positionId}
                                    contest={contest}
                                />

                            ),
                        )}

                    </>

                )}

            </div>

        </>
    );
}