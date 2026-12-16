"use client";

import React, { useEffect } from "react";
import { getDictionary } from "@/get-dictionary";
import LoginForm from "../LoginForm";
import GoogleSignInButton from "../GoogleSignInButton";
import type { Login } from "@/types/auth";
import { useDispatch } from "react-redux";
import { useRouter } from "next/navigation";
import { getCurrentUser } from "@/redux/slice/auth";
import Notify from "../Notify";
import { getCookie, setCookie } from "cookies-next";
import { Locale } from "@/i18n-config";
import { customFetch } from "@/services/http";

export default function Login({
  dictionary,
  callbackUrl,
  lang,
}: {
  dictionary: Awaited<ReturnType<typeof getDictionary>>["login"];
  callbackUrl: string;
  lang: Locale;
}) {
  const router = useRouter();
  const dispatch = useDispatch();
  const [errorMessage, setErrorMessage] = React.useState<string>("");
  const [isLoading, setIsLoading] = React.useState<boolean>(false);

  const accessToken = getCookie("access_token");
  useEffect(() => {
    if (accessToken) {
      router.back();
    }
  }, []);

  const handleLoginForm = async (login: Login) => {
    if (isLoading) return;
    setIsLoading(true);
    setErrorMessage("");

    try {
      const data = await customFetch<{
        message: string;
        data: { access_token: string; refresh_token: string };
      }>("/v1/auth/login", {
        method: "POST",
        lang,
        body: login,
      });

      if (data.message === "Success") {
        setCookie("access_token", data.data.access_token, { path: "/" });
        setCookie("refresh_token", data.data.refresh_token, { path: "/" });
        Notify({ message: dictionary.signInSuccessfully, type: "success" });
        dispatch(getCurrentUser());
        if (callbackUrl) {
          router.push(`${callbackUrl}`, { scroll: true });
        } else {
          router.push(`/${lang}/`);
        }
      } else {
        setErrorMessage(data.message);
        setIsLoading(false);
      }
    } catch {
      setErrorMessage(dictionary.signInError);
      setIsLoading(false);
    }
  };

  const handleChangeErrorMessage = () => {
    setErrorMessage("");
  };

  return (
    <div className="xs:w-[350px] xm:w-[410px] sm:w-[600px] lg:w-[650px] m-auto py-[32px] bg-white rounded-[20px] shadow-cardCar">
      <p className="pb-[40px] text-[42px] text-center font-semibold">
        {dictionary.loginTitle}
      </p>
      <LoginForm
        dictionary={dictionary}
        lang={lang}
        handleLoginForm={handleLoginForm}
        errorMessage={errorMessage}
        handleChangeErrorMessage={handleChangeErrorMessage}
        isLoading={isLoading}
      />
      <GoogleSignInButton lang={lang} callbackUrl={callbackUrl} />
    </div>
  );
}
