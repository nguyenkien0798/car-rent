"use client";

import React, { useEffect } from "react";
import Image from "next/image";
import EmailSuccess from "../../public/images/email-success.png";
import EmailFailed from "../../public/images/email-failed.png";
import { getDictionary } from "@/get-dictionary";
import { useRouter, useSearchParams } from "next/navigation";
import { Locale } from "@/i18n-config";
import { customFetch } from "@/services/http";

export default function VerifyEmail({
  dictionary,
  lang,
}: {
  dictionary: Awaited<ReturnType<typeof getDictionary>>["verifyEmail"];
  lang: Locale;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token");
  const [isLoading, setIsLoading] = React.useState<boolean>(true);
  const [isVerifyEmail, setIsVerifyEmail] = React.useState<string>("");
  useEffect(() => {
    if (token) {
      verifyToken();
    }
  }, [token]);

  const verifyToken = async () => {
    setIsLoading(true);
    const data = await customFetch<string>("/v1/auth/verify/email", {
      query: { token },
      lang,
    });

    if (data === "errors.jwt expired") {
      setIsVerifyEmail("error");
      setIsLoading(false);
    } else {
      setIsVerifyEmail("success");
      setIsLoading(false);
    }
  };

  const handleRedirectSignIn = () => {
    router.push("/login");
  };

  const renderContent = () => {
    switch (isVerifyEmail) {
      case "success":
        return (
          <div className="max-w-[600px] mx-auto bg-[#FFFFFF]">
            <div className="py-[32px] flex flex-col items-center rounded-[var(--radius-card)] shadow-cardCar">
              <Image src={EmailSuccess} width={200} height={200} alt="email" />
              <p className="mt-[24px] text-center text-[32px] font-bold">
                {dictionary.titleVerifyEmailSuccess}
              </p>
              <p className="mt-[16px] text-center font-medum">
                {dictionary.contentVerifyEmailSuccess}
              </p>
              <button
                className="mt-[24px] h-[var(--btn-height)] inline-flex items-center justify-center px-6 bg-[var(--color-primary)] hover:bg-[var(--color-primary-hover)] text-[#FFFFFF] text-[length:var(--font-size-btn)] font-semibold rounded-[var(--radius-btn)] normal-case"
                onClick={handleRedirectSignIn}
              >
                {dictionary.goToSignIn}
              </button>
            </div>
          </div>
        );
      case "error":
        return (
          <div className="max-w-[600px] mx-auto bg-[#FFFFFF]">
            <div className="py-[32px] flex flex-col items-center rounded-[var(--radius-card)] shadow-cardCar">
              <Image src={EmailFailed} width={200} height={200} alt="email" />
              <p className="mt-[24px] text-center text-[32px] font-bold">
                {dictionary.titleVerifyEmailFail}
              </p>
              <p className="mt-[16px] text-center font-medum">
                {dictionary.contentVerifyEmailFail}
              </p>
              <button
                className="mt-[24px] h-[var(--btn-height)] inline-flex items-center justify-center px-6 bg-[var(--color-primary)] hover:bg-[var(--color-primary-hover)] text-[#FFFFFF] text-[length:var(--font-size-btn)] font-semibold rounded-[var(--radius-btn)] normal-case"
                onClick={handleRedirectSignIn}
              >
                {dictionary.goToSignIn}
              </button>
            </div>
          </div>
        );
    }
  };

  return (
    <div>
      {isLoading ? (
        <div className="animate-spin w-[100px] h-[100px] mx-auto my-[100px] border-x-2 border-[#13131399] rounded-[50%]" />
      ) : (
        renderContent()
      )}
    </div>
  );
}
