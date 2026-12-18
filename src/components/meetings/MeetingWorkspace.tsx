import {
    useState,
} from "react";

import type {
    Meeting,
} from "../../types/MeetingType";

import {
    MEETING_PERMISSIONS,
} from "../../constants/meetingConstants";

import MeetingParticipantsPanel
    from "./MeetingParticipantsPanel";

import MeetingAgendaPanel
    from "./MeetingAgendaPanel";

import MeetingResolutionsPanel
    from "./MeetingResolutionsPanel";

import MeetingMinutesPanel
    from "./MeetingMinutesPanel";

type WorkspaceTab =
    | "participants"
    | "agenda"
    | "resolutions"
    | "minutes";

interface Props {
    meeting: Meeting;

    hasPermission: (
        permission: string,
    ) => boolean;
}

export default function MeetingWorkspace({
    meeting,
    hasPermission,
}: Props) {
    const [selectedTab, setSelectedTab] =
        useState<WorkspaceTab>(
            "participants",
        );

    const tabs: {
        value: WorkspaceTab;
        label: string;
        visible: boolean;
    }[] = [
        {
            value: "participants",
            label: "Participants & Attendance",

            visible:
                hasPermission(
                    MEETING_PERMISSIONS.VIEW,
                ),
        },
        {
            value: "agenda",
            label: "Agenda",

            visible:
                hasPermission(
                    MEETING_PERMISSIONS.VIEW,
                ),
        },
        {
            value: "resolutions",
            label: "Resolutions",

            visible:
                hasPermission(
                    MEETING_PERMISSIONS.VIEW,
                ),
        },
        {
            value: "minutes",
            label: "Minutes",

            visible:
                hasPermission(
                    MEETING_PERMISSIONS.VIEW_MINUTES,
                ),
        },
    ];

    const visibleTabs =
        tabs.filter((tab) => tab.visible);

    const activeTab =
        visibleTabs.some(
            (tab) => tab.value === selectedTab,
        )
            ? selectedTab
            : visibleTabs[0]?.value;

    if (!activeTab) {
        return null;
    }

    return (
        <div className="space-y-5">
            <div
                role="tablist"
                aria-label="Meeting operations"
                className="
                    flex gap-2 overflow-x-auto
                    border-b border-gray-200
                    dark:border-gray-800
                "
            >
                {visibleTabs.map((tab) => (
                    <button
                        key={tab.value}
                        type="button"
                        role="tab"
                        aria-selected={
                            activeTab === tab.value
                        }
                        onClick={() =>
                            setSelectedTab(tab.value)
                        }
                        className={`
                            whitespace-nowrap
                            border-b-2 px-4 py-3
                            text-sm font-medium
                            ${
                                activeTab === tab.value
                                    ? "border-brand-500 text-brand-500"
                                    : "border-transparent text-gray-500 hover:text-gray-700"
                            }
                        `}
                    >
                        {tab.label}
                    </button>
                ))}
            </div>

            <div
                role="tabpanel"
                key={`${meeting.id}:${meeting.status}:${activeTab}`}
            >
                {activeTab === "participants" && (
                    <MeetingParticipantsPanel
                        meeting={meeting}
                        canManageAttendance={
                            hasPermission(
                                MEETING_PERMISSIONS.ATTENDANCE,
                            )
                        }
                    />
                )}

                {activeTab === "agenda" && (
                    <MeetingAgendaPanel
                        meeting={meeting}
                        canManageAgenda={
                            hasPermission(
                                MEETING_PERMISSIONS.AGENDA,
                            )
                        }
                    />
                )}

                {activeTab === "resolutions" && (
                    <MeetingResolutionsPanel
                        meeting={meeting}
                        canManageResolutions={
                            hasPermission(
                                MEETING_PERMISSIONS.RESOLUTIONS,
                            )
                        }
                    />
                )}

                {activeTab === "minutes" && (
                    <MeetingMinutesPanel
                        meeting={meeting}
                        canManageMinutes={
                            hasPermission(
                                MEETING_PERMISSIONS.MANAGE_MINUTES,
                            )
                        }
                        canPublishMinutes={
                            hasPermission(
                                MEETING_PERMISSIONS.PUBLISH_MINUTES,
                            )
                        }
                    />
                )}
            </div>
        </div>
    );
}