import AlertMessage from "../../components/customComponents/AlertMessage";
import {
  useNavigate,
} from "react-router-dom";

import EmploymentForm from "../../components/customforms/member/EmploymentForm";

import {
  useEmployment,
} from "../../hooks/useEmployment";

import {
  CreateEmploymentPayload,
} from "../../types/EmploymentType";


const CreateMyEmployment = () => {

  const navigate =
    useNavigate();


  const {
    createMyEmployment,
    loading,
    message,
    messageType,
    clearMessage,
  } = useEmployment();


  const handleSubmit = async (
    payload: CreateEmploymentPayload
  ): Promise<boolean> => {

    clearMessage();


    const success =
      await createMyEmployment(
        payload
      );


    if (success) {

      navigate(
        "/profile"
      );
    }


    return success;
  };


  const handleCancel = () => {

    navigate(
      "/profile"
    );
  };


  return (
    <div className="space-y-6">

      <div>

        <button
          type="button"
          onClick={handleCancel}
          className="
            mb-2
            text-sm
            font-medium
            text-gray-500
            hover:text-gray-700
            dark:text-gray-400
            dark:hover:text-gray-200
          "
        >
          â† Back to Profile
        </button>


        <h1 className="text-xl font-semibold text-gray-800 dark:text-white/90">
          Add Employment
        </h1>


        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
          Add your employment information.
        </p>

      </div>


      <AlertMessage
    message={message}
    type={messageType}
    onDismiss={clearMessage}
    className="mb-4"
/>


      <EmploymentForm
        onSubmit={handleSubmit}
        
        loading={loading}
      />

    </div>
  );
};


export default CreateMyEmployment;