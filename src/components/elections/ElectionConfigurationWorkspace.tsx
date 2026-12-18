import { useState } from "react";

import ElectionPositionsPanel
    from "./ElectionPositionsPanel";

import ElectionCandidatesPanel
    from "./ElectionCandidatesPanel";

import ElectionEligibilityPanel
    from "./ElectionEligibilityPanel";

import ElectionVoterRegisterPanel
    from "./ElectionVoterRegisterPanel";

import {
    useElectionOrganizationPositions,
} from "../../hooks/useElectionOrganizationPositions";

import type {
    Election,
} from "../../types/ElectionType";

type ConfigurationTab =
    | "POSITIONS"
    | "ELIGIBILITY"
    | "CANDIDATES"
    | "VOTERS";

interface Props {
    election: Election;
    canManage?: boolean;
    onChanged?: () => void | Promise<unknown>;
}

const tabs: {
    value: ConfigurationTab;
    label: string;
}[] = [
    {
        value: "POSITIONS",
        label: "Positions",
    },
    {
        value: "ELIGIBILITY",
        label: "Eligibility",
    },
    {
        value: "CANDIDATES",
        label: "Candidates",
    },
    {
        value: "VOTERS",
        label: "Voter Register",
    },
];

export default function ElectionConfigurationWorkspace({
    election,
    canManage = false,
    onChanged,
}: Props) {

    const [activeTab, setActiveTab] =
        useState<ConfigurationTab>("POSITIONS");

    const organizationPositions =
        useElectionOrganizationPositions(
            activeTab === "POSITIONS" &&
            canManage &&
            election.status === "DRAFT",
        );

    return (
        <div className="space-y-6">

            <div
                role="tablist"
                aria-label="Election configuration"
                className="flex overflow-x-auto border-b border-gray-200 dark:border-gray-800"
            >

                {tabs.map((tab) => (
                    <button
                        key={tab.value}
                        type="button"
                        role="tab"
                        id={`configuration-tab-${tab.value}`}
                        aria-selected={
                            activeTab === tab.value
                        }
                        aria-controls="configuration-panel"
                        onClick={() =>
                            setActiveTab(tab.value)
                        }
                        className={[
                            "whitespace-nowrap border-b-2 px-4 py-3",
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
                id="configuration-panel"
                role="tabpanel"
                aria-labelledby={
                    `configuration-tab-${activeTab}`
                }
            >

                {activeTab === "POSITIONS" && (
                    <div className="space-y-4">

                        {organizationPositions.loading && (
                            <p className="text-sm text-gray-500">
                                Loading organization positions...
                            </p>
                        )}

                        {organizationPositions.error && (
                            <div
                                role="alert"
                                className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-red-50 p-3 text-sm text-red-600"
                            >

                                <span>
                                    {organizationPositions.error}
                                </span>

                                <button
                                    type="button"
                                    className="font-medium underline"
                                    onClick={() =>
                                        void organizationPositions.refresh()
                                    }
                                >
                                    Retry
                                </button>

                            </div>
                        )}

                        <ElectionPositionsPanel
                            key={election.id}
                            election={election}
                            organizationPositions={
                                organizationPositions.organizationPositions
                            }
                            canManage={
                                canManage &&
                                !organizationPositions.loading &&
                                !organizationPositions.error
                            }
                            onChanged={onChanged}
                        />

                    </div>
                )}

                {activeTab === "ELIGIBILITY" && (
                    <ElectionEligibilityPanel
                        key={election.id}
                        election={election}
                        canManage={canManage}
                        onChanged={onChanged}
                    />
                )}

                {activeTab === "CANDIDATES" && (
                    <ElectionCandidatesPanel
                        key={election.id}
                        election={election}
                        canManage={canManage}
                        onChanged={onChanged}
                    />
                )}

                {activeTab === "VOTERS" && (
                    <ElectionVoterRegisterPanel
                        key={election.id}
                        election={election}
                        canManage={canManage}
                        onChanged={onChanged}
                    />
                )}

            </div>

        </div>
    );
}