import {
    useEffect,
    useRef,
    useState,
} from "react";

import { useAuth } from "./useAuth";

import contactVerificationApi from "../api/ContactVerificationApi";

import authStorage from "../services/authStorage";
import tokenService from "../services/tokenService";

import { getApiError } from "../utils/apiError";

import {
    createContactChallenge,
    getRemainingSeconds,
    isValidContactOtp,
    mergeVerifiedContact,
} from "../utils/contactVerificationUtils";

import type {
    ContactVerificationChallenge,
    VerifiedContactData,
} from "../types/ContactVerificationTypes";

import type {
    FeedbackType,
} from "../components/customComponents/AlertMessage";

export function useContactVerification() {

    const { user } = useAuth();

    const [loading, setLoading] =
        useState(false);

    const [message, setMessage] =
        useState("");

    const [messageType, setMessageType] =
        useState<FeedbackType>("info");

    const [challenge, setChallenge] =
        useState<ContactVerificationChallenge | null>(
            null,
        );

    const [contact, setContact] =
        useState<VerifiedContactData | null>(null);

    const [now, setNow] =
        useState(Date.now());

    const operationLock = useRef(false);

    const operationVersion = useRef(0);

    // ======================================================
    // RESET ON ACCOUNT CHANGE
    // ======================================================

    useEffect(() => {

        operationVersion.current += 1;

        operationLock.current = false;

        setLoading(false);

        setChallenge(null);

        setContact(null);

        setMessage("");

        return () => {
            operationVersion.current += 1;
        };

    }, [user?.id]);

    // ======================================================
    // COUNTDOWN
    // ======================================================

    useEffect(() => {

        if (!challenge) {
            return;
        }

        setNow(Date.now());

        const timer = window.setInterval(
            () => setNow(Date.now()),
            1000,
        );

        return () => {
            window.clearInterval(timer);
        };

    }, [challenge]);

    const remainingSeconds = challenge
        ? getRemainingSeconds(
            challenge.expiresAt,
            now,
        )
        : 0;

    const resendSeconds = challenge
        ? getRemainingSeconds(
            challenge.resendAvailableAt,
            now,
        )
        : 0;

    // ======================================================
    // FEEDBACK
    // ======================================================

    const showMessage = (
        value: string,
        type: FeedbackType,
    ) => {

        setMessage(value);

        setMessageType(type);
    };

    const clearMessage = () => {
        setMessage("");
    };

    // ======================================================
    // SESSION CHECK
    // ======================================================

    const isCurrentOperation = (
        version: number,
        userId: string,
        refreshToken: string,
    ): boolean => {

        return (
            version === operationVersion.current &&
            authStorage.getUser()?.id === userId &&
            tokenService.getRefreshToken() === refreshToken
        );
    };

    // ======================================================
    // SYNCHRONIZE CONTACT
    // ======================================================

    const synchronizeContact = (
        data: VerifiedContactData,
    ) => {

        const storedUser =
            authStorage.getUser();

        if (!storedUser) {
            throw new Error(
                "Your session is no longer available.",
            );
        }

        const updatedUser =
            mergeVerifiedContact(
                storedUser,
                data,
            );

        authStorage.setUser(updatedUser);

        setContact(data);

        window.dispatchEvent(
            new Event("auth:contact-updated"),
        );
    };

    // ======================================================
    // REQUEST PHONE VERIFICATION
    // ======================================================

    const requestPhoneVerification =
        async (): Promise<boolean> => {

            if (!user || operationLock.current) {
                return false;
            }

            if (
                challenge &&
                getRemainingSeconds(
                    challenge.resendAvailableAt,
                ) > 0
            ) {
                showMessage(
                    "Please wait before requesting another verification code.",
                    "warning",
                );

                return false;
            }

            const refreshToken =
                tokenService.getRefreshToken();

            if (!refreshToken) {
                showMessage(
                    "Please sign in again.",
                    "error",
                );

                return false;
            }

            const version =
                operationVersion.current;

            const userId = user.id;

            operationLock.current = true;

            setLoading(true);

            clearMessage();

            try {

                const response =
                    await contactVerificationApi
                        .requestPhoneVerification();

                if (
                    !isCurrentOperation(
                        version,
                        userId,
                        refreshToken,
                    )
                ) {
                    return false;
                }

                if (!response.success) {
                    showMessage(
                        response.message,
                        "error",
                    );

                    return false;
                }

                const data = response.data;

                if (
                    data.alreadyVerified &&
                    data.phoneVerified
                ) {

                    const storedUser =
                        authStorage.getUser();

                    if (!storedUser) {
                        return false;
                    }

                    synchronizeContact({
                        id: storedUser.id,

                        email: storedUser.email,

                        emailVerified:
                            storedUser.emailVerified,

                        phoneNumber:
                            data.phoneNumber,

                        phoneVerified: true,
                    });

                    setChallenge(null);

                    showMessage(
                        response.message,
                        "success",
                    );

                    return true;
                }

                setChallenge(
                    createContactChallenge(data),
                );

                setNow(Date.now());

                showMessage(
                    response.message,
                    "success",
                );

                return true;

            } catch (error) {

                if (
                    isCurrentOperation(
                        version,
                        userId,
                        refreshToken,
                    )
                ) {
                    showMessage(
                        getApiError(error).message,
                        "error",
                    );
                }

                return false;

            } finally {

                if (
                    version === operationVersion.current
                ) {
                    operationLock.current = false;

                    setLoading(false);
                }
            }
        };

    // ======================================================
    // VERIFY PHONE
    // ======================================================

    const verifyPhone =
        async (otp: string): Promise<boolean> => {

            if (!user || operationLock.current) {
                return false;
            }

            if (!isValidContactOtp(otp)) {

                showMessage(
                    "Please enter a valid six-digit verification code.",
                    "error",
                );

                return false;
            }

            if (
                !challenge ||
                getRemainingSeconds(
                    challenge.expiresAt,
                ) === 0
            ) {
                showMessage(
                    "Your verification code has expired. Please request another code.",
                    "error",
                );

                return false;
            }

            const refreshToken =
                tokenService.getRefreshToken();

            if (!refreshToken) {
                showMessage(
                    "Please sign in again.",
                    "error",
                );

                return false;
            }

            const version =
                operationVersion.current;

            const userId = user.id;

            operationLock.current = true;

            setLoading(true);

            clearMessage();

            try {

                const response =
                    await contactVerificationApi.verifyPhone({
                        otp,
                    });

                if (
                    !isCurrentOperation(
                        version,
                        userId,
                        refreshToken,
                    )
                ) {
                    return false;
                }

                if (
                    !response.success ||
                    !response.data?.phoneVerified
                ) {
                    showMessage(
                        response.message ||
                        "Phone verification could not be confirmed.",
                        "error",
                    );

                    return false;
                }

                synchronizeContact(response.data);

                setChallenge(null);

                showMessage(
                    response.message,
                    "success",
                );

                return true;

            } catch (error) {

                if (
                    isCurrentOperation(
                        version,
                        userId,
                        refreshToken,
                    )
                ) {

                    const normalized =
                        getApiError(error);

                    if (
                        [
                            "OTP_EXPIRED",
                            "OTP_ATTEMPTS_EXCEEDED",
                            "CONTACT_CHALLENGE_STALE",
                        ].includes(
                            normalized.code ?? "",
                        )
                    ) {
                        setChallenge(null);
                    }

                    showMessage(
                        normalized.message,
                        "error",
                    );
                }

                return false;

            } finally {

                if (
                    version === operationVersion.current
                ) {
                    operationLock.current = false;

                    setLoading(false);
                }
            }
        };

    return {
        loading,

        message,

        messageType,

        challenge,

        contact,

        remainingSeconds,

        resendSeconds,

        clearMessage,

        requestPhoneVerification,

        verifyPhone,
    };
}