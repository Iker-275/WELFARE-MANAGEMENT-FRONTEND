import {
    Navigate,
    Outlet,
} from "react-router-dom";

import {
    useAuth,
} from "../../hooks/useAuth";

export default function MeetingMemberGuard() {
    const {
        user,
        authReady,
    } = useAuth();

    if (!authReady) {
        return (
            <p className="
                py-10 text-center
                text-sm text-gray-500
            ">
                Checking authorization...
            </p>
        );
    }

    if (!user) {
        return (
            <Navigate
                to="/signin"
                replace
            />
        );
    }

    // if (user.userType !== "MEMBER") {
    //     return (
    //         <div className="
    //             rounded-xl border border-gray-200
    //             bg-white p-8 text-center
    //             dark:border-gray-800
    //             dark:bg-gray-900
    //         ">
    //             <h2 className="
    //                 text-lg font-semibold
    //                 text-gray-800 dark:text-white
    //             ">
    //                 Access denied
    //             </h2>

    //             <p className="mt-2 text-sm text-gray-500">
    //                 This section is available to
    //                 association members only.
    //             </p>
    //         </div>
    //     );
    // }

    return <Outlet />;
}