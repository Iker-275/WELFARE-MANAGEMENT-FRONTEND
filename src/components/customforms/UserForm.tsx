
// import {
//   useEffect,
//   useState,
// } from "react";

// import ComponentCard from "../common/ComponentCard";

// import Label from "../form/Label";

// import Input from "../form/input/InputField";

// import Button from "../ui/button/Button";

// import RoleDropdown from "../customDropdowns/RoleDropdown";

// import AccountStatusDropdown from "../customDropdowns/AccountStatusDropdown";

// import {
//   UpdateUserDto,
//   User,
// } from "../../types/UserType";


// interface UserFormProps {
//   user: User;

//   loading?: boolean;

//   onSubmit: (
//     data: UpdateUserDto
//   ) => void;

//   onCancel: () => void;
// }


// export default function UserForm({
//   user,
//   loading = false,
//   onSubmit,
//   onCancel,
// }: UserFormProps) {

//   const [
//     roleId,
//     setRoleId,
//   ] = useState(
//     user.roleId ||
//     user.role?.id ||
//     ""
//   );


//   const [
//     accountStatus,
//     setAccountStatus,
//   ] = useState(
//     user.accountStatus ||
//     ""
//   );


//   const [
//     errors,
//     setErrors,
//   ] = useState<{
//     roleId?: string;
//     accountStatus?: string;
//   }>({});


//   /*
//    * Synchronize form state whenever
//    * a different user is loaded.
//    */
//   useEffect(() => {

//     setRoleId(
//       user.roleId ||
//       user.role?.id ||
//       ""
//     );

//     setAccountStatus(
//       user.accountStatus ||
//       ""
//     );

//     setErrors({});

//   }, [user]);


//   const validate = () => {

//     const newErrors: {
//       roleId?: string;
//       accountStatus?: string;
//     } = {};


//     if (!roleId) {
//       newErrors.roleId =
//         "Please select a role.";
//     }


//     if (!accountStatus) {
//       newErrors.accountStatus =
//         "Please select an account status.";
//     }


//     setErrors(newErrors);

//     return (
//       Object.keys(newErrors).length === 0
//     );
//   };


//   const handleSubmit = (
//     event: React.FormEvent<HTMLFormElement>
//   ) => {

//     event.preventDefault();


//     if (!validate()) {
//       return;
//     }


//     const payload: UpdateUserDto = {
//       accountStatus,
//       roleId,
//     };


//     onSubmit(payload);
//   };


//   return (
//     <ComponentCard
//       title="User Information"
//     >

//       <form
//         onSubmit={handleSubmit}
//         className="space-y-6"
//       >

//         {/* User Information */}

//         <div className="grid grid-cols-1 gap-5 md:grid-cols-2">

//           <div>

//             <Label>
//               Email
//             </Label>

//             <Input
//               type="email"
//               value={user.email}
//               disabled
//             />

//           </div>


//           <div>

//             <Label>
//               User Type
//             </Label>

//             <Input
//               type="text"
//               value={user.userType || ""}
//               disabled
//             />

//           </div>


//           <div>

//             <Label>
//               First Name
//             </Label>

//             <Input
//               type="text"
//               value={user.firstName || ""}
//               disabled
//             />

//           </div>


//           <div>

//             <Label>
//               Last Name
//             </Label>

//             <Input
//               type="text"
//               value={user.lastName || ""}
//               disabled
//             />

//           </div>


//           <div>

//             <Label>
//               Phone Number
//             </Label>

//             <Input
//               type="text"
//               value={user.phoneNumber || ""}
//               disabled
//             />

//           </div>


//           <div>

//             <Label>
//               Gender
//             </Label>

//             <Input
//               type="text"
//               value={user.gender || ""}
//               disabled
//             />

//           </div>

//         </div>


//         {/* Account Management */}

//         <div className="border-t border-gray-200 pt-6 dark:border-gray-800">

//           <h3 className="mb-4 text-base font-semibold text-gray-800 dark:text-white/90">
//             Account Management
//           </h3>


//           <div className="grid grid-cols-1 gap-5 md:grid-cols-2">

//             <RoleDropdown
//               value={roleId}
//               onChange={(
//                 selectedRoleId
//               ) => {
//                 setRoleId(
//                   selectedRoleId
//                 );

//                 setErrors(
//                   (previous) => ({
//                     ...previous,
//                     roleId: undefined,
//                   })
//                 );
//               }}
//               label="Role"
//               placeholder="Select role"
//               disabled={loading}
//               required
//               error={errors.roleId}
//             />


//             <AccountStatusDropdown
//               value={accountStatus}
//               onChange={(
//                 selectedStatus
//               ) => {
//                 setAccountStatus(
//                   selectedStatus
//                 );

//                 setErrors(
//                   (previous) => ({
//                     ...previous,
//                     accountStatus: undefined,
//                   })
//                 );
//               }}
//               label="Account Status"
//               placeholder="Select account status"
//               disabled={loading}
//               required
//               error={
//                 errors.accountStatus
//               }
//             />

//           </div>

//         </div>


//         {/* Membership Information */}

//         {user.member && (
//           <div className="border-t border-gray-200 pt-6 dark:border-gray-800">

//             <h3 className="mb-4 text-base font-semibold text-gray-800 dark:text-white/90">
//               Membership Information
//             </h3>


//             <div className="grid grid-cols-1 gap-5 md:grid-cols-2">

//               <div>

//                 <Label>
//                   Membership Number
//                 </Label>

//                 <Input
//                   type="text"
//                   value={
//                     user.member.membershipNumber
//                   }
//                   disabled
//                 />

//               </div>


//               <div>

//                 <Label>
//                   Membership Status
//                 </Label>

//                 <Input
//                   type="text"
//                   value={
//                     user.member.status
//                   }
//                   disabled
//                 />

//               </div>

//             </div>

//           </div>
//         )}


//         {/* Actions */}

//         <div className="flex items-center justify-end gap-3 border-t border-gray-200 pt-6 dark:border-gray-800">

//           <Button
          
//             variant="outline"
//             onClick={onCancel}
//             disabled={loading}
//           >
//             Cancel
//           </Button>


//           <Button
//             disabled={loading}
//           >
//             {loading
//               ? "Updating..."
//               : "Update User"}
//           </Button>

//         </div>

//       </form>

//     </ComponentCard>
//   );
// }

import {
    useState,
} from "react";

import type {
    FormEvent,
} from "react";

import {
    Link,
} from "react-router-dom";

import ComponentCard from
    "../common/ComponentCard";

import RoleDropdown from
    "../customDropdowns/RoleDropdown";

import AccountStatusDropdown from
    "../customDropdowns/AccountStatusDropdown";

import type {
    User,
    UpdateUserDto,
} from "../../types/UserType";


interface Props {
    user: User;

    loading?: boolean;

    onSubmit: (
        payload: UpdateUserDto,
    ) => Promise<unknown>;

    onCancel: () => void;
}


const inputClass = `
    w-full rounded-lg border border-gray-300
    bg-transparent px-3 py-2.5 text-sm
    text-gray-800 outline-none
    focus:border-brand-500
    disabled:bg-gray-100
    disabled:text-gray-500
    dark:border-gray-700
    dark:text-gray-200
    dark:disabled:bg-gray-800
`;


interface UserFieldProps {
    label: string;

    value: string;

    onChange?: (value: string) => void;

    disabled?: boolean;

    type?: string;

    help?: string;
}


function UserField({
    label,
    value,
    onChange,
    disabled = false,
    type = "text",
    help,
}: UserFieldProps) {
    return (
        <label className="block space-y-1.5">
            <span className="
                text-sm font-medium
                text-gray-700 dark:text-gray-300
            ">
                {label}
            </span>

            <input
                type={type}
                value={value}
                disabled={disabled}
                onChange={(event) =>
                    onChange?.(event.target.value)
                }
                className={inputClass}
            />

            {help && (
                <span className="
                    block text-xs text-gray-500
                ">
                    {help}
                </span>
            )}
        </label>
    );
}


export default function UserForm({
    user,

    loading = false,

    onSubmit,

    onCancel,
}: Props) {
    const [firstName, setFirstName] =
        useState(user.firstName ?? "");

    const [lastName, setLastName] =
        useState(user.lastName ?? "");

    const [phoneNumber, setPhoneNumber] =
        useState(user.phoneNumber ?? "");

    const [roleId, setRoleId] =
        useState(
            user.roleId ??
            user.role?.id ??
            "",
        );

    const [accountStatus, setAccountStatus] =
        useState(user.accountStatus);

    const [error, setError] =
        useState("");

    const hasMember =
        Boolean(user.member?.id);


    // ==================================================
    // SUBMIT USER CHANGES
    // ==================================================

    const handleSubmit = async (
        event: FormEvent<HTMLFormElement>,
    ) => {
        event.preventDefault();

        if (loading) {
            return;
        }

        setError("");

        if (
            firstName.trim() !==
                (user.firstName ?? "").trim() &&
            firstName.trim().length < 2
        ) {
            setError(
                "Enter a valid first name.",
            );

            return;
        }

        if (
            lastName.trim() !==
                (user.lastName ?? "").trim() &&
            lastName.trim().length < 2
        ) {
            setError(
                "Enter a valid last name.",
            );

            return;
        }

        if (!roleId) {
            setError("Select a user role.");

            return;
        }

        const payload: UpdateUserDto = {};

        if (
            firstName.trim() !==
            (user.firstName ?? "").trim()
        ) {
            payload.firstName =
                firstName.trim();
        }

        if (
            lastName.trim() !==
            (user.lastName ?? "").trim()
        ) {
            payload.lastName =
                lastName.trim();
        }

        if (
            hasMember &&
            phoneNumber.trim() !==
                (user.phoneNumber ?? "").trim()
        ) {
            const phone =
                phoneNumber.replace(
                    /[\s()-]/g,
                    "",
                );

            if (
                phone &&
                !/^(?:\+254|254|0)[17]\d{8}$/.test(phone)
            ) {
                setError(
                    "Enter a valid Kenyan phone number.",
                );

                return;
            }

            payload.phoneNumber =
                phoneNumber.trim() || null;
        }

        if (
            roleId !==
            (user.roleId ?? user.role?.id ?? "")
        ) {
            payload.roleId = roleId;
        }

        if (
            accountStatus !== user.accountStatus
        ) {
            payload.accountStatus =
                accountStatus;
        }

        if (
            Object.keys(payload).length === 0
        ) {
            setError(
                "No changes have been made.",
            );

            return;
        }

        try {
            await onSubmit(payload);
        } catch (requestError) {
            setError(
                requestError instanceof Error
                    ? requestError.message
                    : "Unable to update user.",
            );
        }
    };


    return (
        <ComponentCard title="User management">
            <form
                onSubmit={handleSubmit}
                className="space-y-6"
            >
                <div>
                    <h3 className="
                        mb-4 font-semibold
                        text-gray-800 dark:text-white
                    ">
                        Account information
                    </h3>

                    <div className="
                        grid grid-cols-1 gap-5
                        md:grid-cols-2
                    ">
                        <UserField
                            label="First name"
                            value={firstName}
                            onChange={setFirstName}
                            disabled={loading}
                        />

                        <UserField
                            label="Last name"
                            value={lastName}
                            onChange={setLastName}
                            disabled={loading}
                        />

                        <UserField
                            label="Email address"
                            value={user.email ?? ""}
                            disabled
                            help="Email changes require secure verification."
                        />

                        <UserField
                            label="Phone number"
                            type="tel"
                            value={phoneNumber}
                            onChange={setPhoneNumber}
                            disabled={
                                loading ||
                                !hasMember
                            }
                            help={
                                hasMember
                                    ? "Changing this number requires verification again."
                                    : "Contact changes require a linked membership."
                            }
                        />

                        <UserField
                            label="User type"
                            value={user.userType ?? ""}
                            disabled
                        />

                        <UserField
                            label="Gender"
                            value={user.gender ?? ""}
                            disabled
                        />
                    </div>
                </div>


                {/* Account management */}

                <div className="
                    border-t border-gray-200 pt-6
                    dark:border-gray-800
                ">
                    <h3 className="
                        mb-4 font-semibold
                        text-gray-800 dark:text-white
                    ">
                        Account management
                    </h3>

                    <div className="
                        grid grid-cols-1 gap-5
                        md:grid-cols-2
                    ">
                        <RoleDropdown
                            value={roleId}
                            onChange={setRoleId}
                            label="Role"
                            placeholder="Select role"
                            disabled={loading}
                            required
                        />

                        <AccountStatusDropdown
                            value={accountStatus}
                            onChange={setAccountStatus}
                            label="Account status"
                            placeholder="Select account status"
                            disabled={loading}
                            required
                        />
                    </div>
                </div>


                {/* Linked membership */}

                {user.member && (
                    <div className="
                        border-t border-gray-200 pt-6
                        dark:border-gray-800
                    ">
                        <h3 className="
                            mb-4 font-semibold
                            text-gray-800 dark:text-white
                        ">
                            Membership information
                        </h3>

                        <div className="
                            grid grid-cols-1 gap-5
                            md:grid-cols-2
                        ">
                            <UserField
                                label="Membership number"
                                value={
                                    user.member.membershipNumber
                                }
                                disabled
                            />

                            <UserField
                                label="Membership status"
                                value={user.member.status}
                                disabled
                            />
                        </div>

                        <Link
                            to={`/members/edit/${user.member.id}`}
                            className="
                                mt-4 inline-flex text-sm
                                font-medium text-brand-500
                                hover:underline
                            "
                        >
                            Manage membership information →
                        </Link>
                    </div>
                )}


                {error && (
                    <div
                        role="alert"
                        className="
                            rounded-lg border border-red-200
                            bg-red-50 p-3 text-sm text-red-600
                        "
                    >
                        {error}
                    </div>
                )}


                {/* Actions */}

                <div className="
                    flex justify-end gap-3
                    border-t border-gray-200 pt-6
                    dark:border-gray-800
                ">
                    <button
                        type="button"
                        onClick={onCancel}
                        disabled={loading}
                        className="
                            rounded-lg border border-gray-300
                            px-5 py-2.5 text-sm
                            dark:border-gray-700
                        "
                    >
                        Cancel
                    </button>

                    <button
                        type="submit"
                        disabled={loading}
                        className="
                            rounded-lg bg-brand-500
                            px-5 py-2.5 text-sm text-white
                            hover:bg-brand-600
                            disabled:opacity-50
                        "
                    >
                        {loading
                            ? "Updating..."
                            : "Update User"}
                    </button>
                </div>
            </form>
        </ComponentCard>
    );
}