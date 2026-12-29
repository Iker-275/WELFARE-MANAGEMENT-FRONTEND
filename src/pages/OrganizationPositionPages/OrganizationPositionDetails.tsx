// import { useEffect, useState } from "react";

// import {
//     Link,
//     useParams,
// } from "react-router-dom";

// import PageMeta from "../../components/common/PageMeta";

// import PageBreadcrumb
//     from "../../components/common/PageBreadCrumb";

// import ComponentCard
//     from "../../components/common/ComponentCard";

// import {
//     OrganizationFeedback,
//     OrganizationStatus,
//     OrganizationConfirmation,
//     formatOrganizationDate,
//     organizationButtonClass,
//     organizationSecondaryButtonClass,
// } from "../../components/customComponents/OrganizationSharedComponents";

// import { useOrganizationPosition }
//     from "../../hooks/useOrganizationPosition";

// export default function OrganizationPositionDetails() {
//     const { id } = useParams<{ id: string }>();

//     const [loading, setLoading] = useState(true);

//     const [confirm, setConfirm] = useState(false);

//     const {
//         selectedPosition,
//         fetchPosition,
//         activatePosition,
//         deactivatePosition,
//         submitting,
//         message,
//         error,
//         clearMessage,
//     } = useOrganizationPosition();

//     useEffect(() => {
//         let cancelled = false;

//         clearMessage();

//         const load = async () => {
//             setLoading(true);

//             if (id) await fetchPosition(id);

//             if (!cancelled) setLoading(false);
//         };

//         void load();

//         return () => {
//             cancelled = true;
//         };
//     }, [id, fetchPosition, clearMessage]);

//     const position =
//         selectedPosition?.id === id
//             ? selectedPosition
//             : null;

//     return (
//         <>
//             <PageMeta
//                 title="Organization Position Details"
//                 description="View organization position information"
//             />

//             <PageBreadcrumb pageTitle="Position Details" />

//             <div className="space-y-6">
//                 <OrganizationFeedback
//                     message={message}
//                     error={error}
//                 />

//                 <ComponentCard title="Position Information">
//                     {loading ? (
//                         <p>Loading position...</p>
//                     ) : !position ? (
//                         <p>Organization position not found.</p>
//                     ) : (
//                         <div className="space-y-6">
//                             <div className="flex flex-wrap items-center justify-between gap-3">
//                                 <div>
//                                     <h2 className="text-xl font-semibold dark:text-white">
//                                         {position.name}
//                                     </h2>

//                                     <p className="text-sm text-gray-500">
//                                         {position.code}
//                                     </p>
//                                 </div>

//                                 <OrganizationStatus
//                                     isActive={position.isActive}
//                                 />
//                             </div>

//                             <div className="grid gap-5 md:grid-cols-2">
//                                 {[
//                                     [
//                                         "Description",
//                                         position.description || "—",
//                                     ],
//                                     [
//                                         "Assignments",
//                                         position._count?.assignments ?? "—",
//                                     ],
//                                     [
//                                         "Created At",
//                                         formatOrganizationDate(position.createdAt),
//                                     ],
//                                     [
//                                         "Updated At",
//                                         formatOrganizationDate(position.updatedAt),
//                                     ],
//                                 ].map(([label, value]) => (
//                                     <div key={label}>
//                                         <p className="text-sm text-gray-500">
//                                             {label}
//                                         </p>

//                                         <p className="mt-1 font-medium dark:text-white">
//                                             {value}
//                                         </p>
//                                     </div>
//                                 ))}
//                             </div>

//                             <div className="flex flex-wrap gap-3">
//                                 <Link
//                                     to={`/organization-positions/edit/${position.id}`}
//                                     className={organizationButtonClass}
//                                 >
//                                     Edit Position
//                                 </Link>

//                                 <Link
//                                     to={`/organization-assignments?positionId=${position.id}`}
//                                     className={organizationSecondaryButtonClass}
//                                 >
//                                     View Assignments
//                                 </Link>

//                                 <button
//                                     type="button"
//                                     disabled={submitting}
//                                     onClick={() => setConfirm(true)}
//                                     className={organizationSecondaryButtonClass}
//                                 >
//                                     {position.isActive
//                                         ? "Deactivate"
//                                         : "Activate"}
//                                 </button>

//                                 <Link
//                                     to="/organization-positions"
//                                     className={organizationSecondaryButtonClass}
//                                 >
//                                     Back
//                                 </Link>
//                             </div>
//                         </div>
//                     )}
//                 </ComponentCard>
//             </div>

//             {confirm && position && (
//                 <OrganizationConfirmation
//                     title={
//                         position.isActive
//                             ? "Deactivate Position"
//                             : "Activate Position"
//                     }
//                     description={`Confirm this status change for ${position.name}.`}
//                     onConfirm={() =>
//                         position.isActive
//                             ? deactivatePosition(position.id)
//                             : activatePosition(position.id)
//                     }
//                     onClose={() => setConfirm(false)}
//                 />
//             )}
//         </>
//     );
// }

import { useEffect, useState } from "react";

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

import OrganizationPositionPermissionEditor
    from "../../components/customComponents/OrganizationPositionPermissionEditor";

import {
    OrganizationFeedback,
    OrganizationStatus,
    OrganizationConfirmation,
    formatOrganizationDate,
    organizationButtonClass,
    organizationSecondaryButtonClass,
} from "../../components/customComponents/OrganizationSharedComponents";

import {
    useOrganizationPosition,
} from "../../hooks/useOrganizationPosition";

export default function OrganizationPositionDetails() {

    const { id } = useParams<{ id: string }>();

    const [loading, setLoading] =
        useState(true);

    const [confirm, setConfirm] =
        useState(false);

    const {
        selectedPosition,
        fetchPosition,
        activatePosition,
        deactivatePosition,
        submitting,
        message,
        error,
        clearMessage,
    } = useOrganizationPosition();

    useEffect(() => {

        let cancelled = false;

        clearMessage();

        const load = async () => {

            setLoading(true);

            if (id) {
                await fetchPosition(id);
            }

            if (!cancelled) {
                setLoading(false);
            }
        };

        void load();

        return () => {
            cancelled = true;
        };

    }, [
        id,
        fetchPosition,
        clearMessage,
    ]);

    const position =
        selectedPosition?.id === id
            ? selectedPosition
            : null;

    return (
        <>

            <PageMeta
                title="Organization Position Details"
                description="View organization position information"
            />

            <PageBreadcrumb
                pageTitle="Position Details"
            />

            <div className="space-y-6">

                <OrganizationFeedback
                    message={message}
                    error={error}
                />

                <ComponentCard title="Position Information">

                    {loading ? (

                        <p>Loading position...</p>

                    ) : !position ? (

                        <p>
                            Organization position not found.
                        </p>

                    ) : (

                        <div className="space-y-6">

                            <div className="flex flex-wrap items-center justify-between gap-3">

                                <div>

                                    <h2 className="text-xl font-semibold dark:text-white">
                                        {position.name}
                                    </h2>

                                    <p className="text-sm text-gray-500">
                                        {position.code}
                                    </p>
                                </div>

                                <OrganizationStatus
                                    isActive={position.isActive}
                                />
                            </div>

                            <div className="grid gap-5 md:grid-cols-2">

                                {[
                                    [
                                        "Description",
                                        position.description || "—",
                                    ],
                                    [
                                        "Assignments",
                                        position._count?.assignments ?? "—",
                                    ],
                                    [
                                        "Created At",
                                        formatOrganizationDate(
                                            position.createdAt,
                                        ),
                                    ],
                                    [
                                        "Updated At",
                                        formatOrganizationDate(
                                            position.updatedAt,
                                        ),
                                    ],
                                ].map(([label, value]) => (

                                    <div key={label}>

                                        <p className="text-sm text-gray-500">
                                            {label}
                                        </p>

                                        <p className="mt-1 font-medium dark:text-white">
                                            {value}
                                        </p>
                                    </div>
                                ))}
                            </div>

                            <div className="flex flex-wrap gap-3">

                                <Link
                                    to={`/organization-positions/edit/${position.id}`}

                                    className={
                                        organizationButtonClass
                                    }
                                >
                                    Edit Position
                                </Link>

                                <Link
                                    to={`/organization-assignments?positionId=${position.id}`}

                                    className={
                                        organizationSecondaryButtonClass
                                    }
                                >
                                    View Assignments
                                </Link>

                                <button
                                    type="button"

                                    disabled={submitting}

                                    onClick={() =>
                                        setConfirm(true)
                                    }

                                    className={
                                        organizationSecondaryButtonClass
                                    }
                                >
                                    {position.isActive
                                        ? "Deactivate"
                                        : "Activate"}
                                </button>

                                <Link
                                    to="/organization-positions"

                                    className={
                                        organizationSecondaryButtonClass
                                    }
                                >
                                    Back
                                </Link>
                            </div>
                        </div>
                    )}
                </ComponentCard>

                {!loading && position && (

                    <OrganizationPositionPermissionEditor
                        key={position.id}

                        positionId={position.id}

                        positionName={position.name}
                    />
                )}
            </div>

            {confirm && position && (

                <OrganizationConfirmation

                    title={
                        position.isActive
                            ? "Deactivate Position"
                            : "Activate Position"
                    }

                    description={
                        `Confirm this status change for ${position.name}.`
                    }

                    onConfirm={() =>
                        position.isActive
                            ? deactivatePosition(position.id)
                            : activatePosition(position.id)
                    }

                    onClose={() =>
                        setConfirm(false)
                    }
                />
            )}
        </>
    );
}