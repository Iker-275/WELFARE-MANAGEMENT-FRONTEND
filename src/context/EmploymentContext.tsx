import { useOperationMessage } from "../hooks/useOperationMessage";
import type { FeedbackType } from "../components/customComponents/AlertMessage";


import {
  createContext,
  ReactNode,
  useCallback,
  useState,
} from "react";

import employmentService from "../api/EmploymentApi";

import {
  CreateEmploymentPayload,
  Employment,
  UpdateEmploymentPayload,
} from "../types/EmploymentType";

import { getApiError } from "../utils/apiError";


// ============================================================
// CONTEXT TYPE
// ============================================================

interface EmploymentContextType {

  // ============================================================
  // STATE
  // ============================================================

  myEmployment: Employment | null;

  memberEmployment: Employment | null;

  selectedEmployment: Employment | null;

  loading: boolean;

  message: string;
  messageType: FeedbackType;


  // ============================================================
  // SELF-SERVICE
  // ============================================================

  getMyEmployment: () => Promise<boolean>;

  createMyEmployment: (
    payload: CreateEmploymentPayload
  ) => Promise<boolean>;

  updateMyEmployment: (
    payload: UpdateEmploymentPayload
  ) => Promise<boolean>;

  deleteMyEmployment: () => Promise<boolean>;


  // ============================================================
  // ADMIN / MEMBER
  // ============================================================

  createMemberEmployment: (
    memberId: string,
    payload: CreateEmploymentPayload
  ) => Promise<boolean>;

  getMemberEmployment: (
    memberId: string
  ) => Promise<boolean>;

  updateMemberEmployment: (
    memberId: string,
    payload: UpdateEmploymentPayload
  ) => Promise<boolean>;

  getEmployment: (
    employmentId: string
  ) => Promise<Employment | null>;

  deleteEmployment: (
    employmentId: string
  ) => Promise<boolean>;


  // ============================================================
  // UTILITIES
  // ============================================================

  clearMessage: () => void;

  clearSelectedEmployment: () => void;

  setMessage: (message: string, type?: FeedbackType) => void;
}


// ============================================================
// CONTEXT
// ============================================================

export const EmploymentContext =
  createContext<EmploymentContextType | undefined>(
    undefined
  );


// ============================================================
// PROVIDER PROPS
// ============================================================

interface EmploymentProviderProps {
  children: ReactNode;
}


// ============================================================
// PROVIDER
// ============================================================

export const EmploymentProvider = ({
  children,
}: EmploymentProviderProps) => {

  // ============================================================
  // STATE
  // ============================================================

  const [
    myEmployment,
    setMyEmployment,
  ] = useState<Employment | null>(null);


  const [
    memberEmployment,
    setMemberEmployment,
  ] = useState<Employment | null>(null);


  const [
    selectedEmployment,
    setSelectedEmployment,
  ] = useState<Employment | null>(null);


  const [
    loading,
    setLoading,
  ] = useState(false);


  const { message, messageType, setMessage: setMessageState } = useOperationMessage("");


  // ============================================================
  // SELF-SERVICE
  // ============================================================

  const getMyEmployment = useCallback(
    async (): Promise<boolean> => {

      setLoading(true);
      setMessageState("");

      try {

        const response =
          await employmentService.getMyEmployment();

        if (!response.success) {

          setMessageState(response.message ||
              "Failed to retrieve employment information.", "error");

          return false;
        }

        setMyEmployment(
          response.data
        );

        

        return true;

      } catch (error) {

        setMessageState(getApiError(error).message, "error");

        return false;

      } finally {

        setLoading(false);
      }
    },
    [setMessageState]
  );


  const createMyEmployment = useCallback(
    async (
      payload: CreateEmploymentPayload
    ): Promise<boolean> => {

      setLoading(true);
      setMessageState("");

      try {

        const response =
          await employmentService.createMyEmployment(
            payload
          );

        if (!response.success) {

          setMessageState(response.message ||
              "Failed to create employment information.", "error");

          return false;
        }

        setMyEmployment(
          response.data
        );

        setMessageState(response.message || "Employment information updated successfully.", "success");

        return true;

      } catch (error) {

        setMessageState(getApiError(error).message, "error");

        return false;

      } finally {

        setLoading(false);
      }
    },
    [setMessageState]
  );


  const updateMyEmployment = useCallback(
    async (
      payload: UpdateEmploymentPayload
    ): Promise<boolean> => {

      setLoading(true);
      setMessageState("");

      try {

        const response =
          await employmentService.updateMyEmployment(
            payload
          );

        if (!response.success) {

          setMessageState(response.message ||
              "Failed to update employment information.", "error");

          return false;
        }

        setMyEmployment(
          response.data
        );

        setMessageState(response.message || "Employment information updated successfully.", "success");

        return true;

      } catch (error) {

        setMessageState(getApiError(error).message, "error");

        return false;

      } finally {

        setLoading(false);
      }
    },
    [setMessageState]
  );


  const deleteMyEmployment = useCallback(
    async (): Promise<boolean> => {

      setLoading(true);
      setMessageState("");

      try {

        const response =
          await employmentService.deleteMyEmployment();

        if (!response.success) {

          setMessageState(response.message ||
              "Failed to delete employment information.", "error");

          return false;
        }

        setMyEmployment(null);

        setMessageState(response.message || "Employment information updated successfully.", "success");

        return true;

      } catch (error) {

        setMessageState(getApiError(error).message, "error");

        return false;

      } finally {

        setLoading(false);
      }
    },
    [setMessageState]
  );


  // ============================================================
  // ADMIN / MEMBER MANAGEMENT
  // ============================================================

  const createMemberEmployment = useCallback(
    async (
      memberId: string,
      payload: CreateEmploymentPayload
    ): Promise<boolean> => {

      setLoading(true);
      setMessageState("");

      try {

        const response =
          await employmentService.createMemberEmployment(
            memberId,
            payload
          );

        if (!response.success) {

          setMessageState(response.message ||
              "Failed to create employment information.", "error");

          return false;
        }

        setMemberEmployment(
          response.data
        );

        setSelectedEmployment(
          response.data
        );

        setMessageState(response.message || "Employment information updated successfully.", "success");

        return true;

      } catch (error) {

        setMessageState(getApiError(error).message, "error");

        return false;

      } finally {

        setLoading(false);
      }
    },
    [setMessageState]
  );


  const getMemberEmployment = useCallback(
    async (
      memberId: string
    ): Promise<boolean> => {

      setLoading(true);
      setMessageState("");

      try {

        const response =
          await employmentService.getMemberEmployment(
            memberId
          );

        if (!response.success) {

          setMessageState(response.message ||
              "Failed to retrieve employment information.", "error");

          return false;
        }

        setMemberEmployment(
          response.data
        );

        setSelectedEmployment(
          response.data
        );

        

        return true;

      } catch (error) {

        setMessageState(getApiError(error).message, "error");

        return false;

      } finally {

        setLoading(false);
      }
    },
    [setMessageState]
  );


  const updateMemberEmployment = useCallback(
    async (
      memberId: string,
      payload: UpdateEmploymentPayload
    ): Promise<boolean> => {

      setLoading(true);
      setMessageState("");

      try {

        const response =
          await employmentService.updateMemberEmployment(
            memberId,
            payload
          );

        if (!response.success) {

          setMessageState(response.message ||
              "Failed to update employment information.", "error");

          return false;
        }

        setMemberEmployment(
          response.data
        );

        setSelectedEmployment(
          response.data
        );

        setMessageState(response.message || "Employment information updated successfully.", "success");

        return true;

      } catch (error) {

        setMessageState(getApiError(error).message, "error");

        return false;

      } finally {

        setLoading(false);
      }
    },
    [setMessageState]
  );


  const getEmployment = useCallback(
    async (
      employmentId: string
    ): Promise<Employment | null> => {

      setLoading(true);
      setMessageState("");

      try {

        const response =
          await employmentService.getEmployment(
            employmentId
          );

        if (!response.success) {

          setMessageState(response.message ||
              "Employment record not found.", "error");

          return null;
        }

        setSelectedEmployment(
          response.data
        );

        

        return response.data;

      } catch (error) {

        setMessageState(getApiError(error).message, "error");

        return null;

      } finally {

        setLoading(false);
      }
    },
    [setMessageState]
  );


  const deleteEmployment = useCallback(
    async (
      employmentId: string
    ): Promise<boolean> => {

      setLoading(true);
      setMessageState("");

      try {

        const response =
          await employmentService.deleteEmployment(
            employmentId
          );

        if (!response.success) {

          setMessageState(response.message ||
              "Failed to delete employment information.", "error");

          return false;
        }

        setMemberEmployment(null);

        setSelectedEmployment(null);

        setMessageState(response.message || "Employment information updated successfully.", "success");

        return true;

      } catch (error) {

        setMessageState(getApiError(error).message, "error");

        return false;

      } finally {

        setLoading(false);
      }
    },
    [setMessageState]
  );


  // ============================================================
  // UTILITIES
  // ============================================================

  const clearMessage = useCallback(() => {

    setMessageState("");

  }, [setMessageState]);


  const clearSelectedEmployment = useCallback(() => {

    setSelectedEmployment(null);

  }, []);


  const setMessage = useCallback(
    (value: string, type: FeedbackType = "info") => {

      setMessageState(value, type);

    },
    [setMessageState]
  );


  // ============================================================
  // PROVIDER
  // ============================================================

  return (
    <EmploymentContext.Provider
      value={{
        // STATE
        myEmployment,
        memberEmployment,
        selectedEmployment,
        loading,
        message,
        messageType,
        // SELF-SERVICE
        getMyEmployment,
        createMyEmployment,
        updateMyEmployment,
        deleteMyEmployment,

        // ADMIN / MEMBER
        createMemberEmployment,
        getMemberEmployment,
        updateMemberEmployment,
        getEmployment,
        deleteEmployment,

        // UTILITIES
        clearMessage,
        clearSelectedEmployment,
        setMessage,
      }}
    >
      {children}
    </EmploymentContext.Provider>
  );
};


export default EmploymentProvider;