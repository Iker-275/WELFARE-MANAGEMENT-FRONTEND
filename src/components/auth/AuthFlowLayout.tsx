import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

import AuthLayout from "../../pages/AuthPages/AuthPageLayout";
import PageMeta from "../common/PageMeta";
import AlertMessage from "../customComponents/AlertMessage";

import { useAuth } from "../../hooks/useAuth";

interface AuthFlowLayoutProps {
  title: string;
  description: string;
  backTo?: string;
  backLabel?: string;
  children: ReactNode;
}

export default function AuthFlowLayout({
  title,
  description,
  backTo = "/signin",
  backLabel = "Back to Sign In",
  children,
}: AuthFlowLayoutProps) {
  const {
    message,
    messageType,
    setMessage,
  } = useAuth();

  return (
    <>
      <PageMeta
        title={title}
        description={description}
      />

      <AuthLayout>
        <div className="flex w-full flex-1 flex-col overflow-y-auto px-5 py-8 lg:w-1/2">
          <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center">

            <Link
              to={backTo}
              onClick={() => setMessage("")}
              className="mb-8 inline-flex items-center gap-2 text-sm text-gray-500 hover:text-brand-500 dark:text-gray-400"
            >
              <ArrowLeft size={18} />
              {backLabel}
            </Link>

            <div className="mb-6">
              <h1 className="mb-2 text-title-md font-semibold text-gray-900 dark:text-white">
                {title}
              </h1>

              <p className="text-sm leading-6 text-gray-500 dark:text-gray-400">
                {description}
              </p>
            </div>

            <AlertMessage
              message={message}
              type={messageType}
              onDismiss={() => setMessage("")}
              className="mb-4"
            />

            {children}

          </div>
        </div>
      </AuthLayout>
    </>
  );
}