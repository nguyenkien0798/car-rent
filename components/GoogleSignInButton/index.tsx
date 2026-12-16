"use client";

import React, { useEffect, useRef, useState } from "react";
import { useDispatch } from "react-redux";
import { useRouter } from "next/navigation";
import { setCookie } from "cookies-next";
import { CircularProgress } from "@mui/material";
import { Locale } from "@/i18n-config";
import { loginWithGoogle } from "@/services/api/authService";
import { getCurrentUserSuccess } from "@/redux/slice/auth";
import Notify from "../Notify";

declare global {
  interface Window {
    google?: {
      accounts?: {
        id?: {
          initialize: (config: {
            client_id: string;
            callback: (response: { credential?: string }) => void;
          }) => void;
          renderButton: (
            parent: HTMLElement,
            options: Record<string, unknown>,
          ) => void;
        };
      };
    };
  }
}

const GOOGLE_CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID?.trim() || "";

export default function GoogleSignInButton({
  lang,
  callbackUrl,
}: {
  lang: Locale;
  callbackUrl?: string;
}) {
  const router = useRouter();
  const dispatch = useDispatch();
  const buttonContainerRef = useRef<HTMLDivElement | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const isVi = lang === "vi";

  useEffect(() => {
    if (!GOOGLE_CLIENT_ID || typeof window === "undefined") return;

    const handleCredentialResponse = async (response: {
      credential?: string;
    }) => {
      if (!response?.credential) return;
      setIsLoading(true);
      try {
        const res = await loginWithGoogle(response.credential);
        setCookie("access_token", res.access_token, { path: "/" });
        setCookie("refresh_token", res.refresh_token, { path: "/" });
        if (res.user) {
          dispatch(getCurrentUserSuccess(res.user));
        }
        Notify({
          message: isVi
            ? "Đăng nhập Google thành công!"
            : "Signed in with Google!",
          type: "success",
        });
        if (callbackUrl) {
          router.push(callbackUrl, { scroll: true });
        } else {
          router.push(`/${lang}/`);
        }
      } catch (error: unknown) {
        const apiMsg = (
          error as { response?: { data?: { message?: string } } }
        )?.response?.data?.message;
        Notify({
          message:
            apiMsg ||
            (isVi
              ? "Đăng nhập Google thất bại. Vui lòng thử lại."
              : "Google sign-in failed. Please try again."),
          type: "error",
        });
      } finally {
        setIsLoading(false);
      }
    };

    const renderGoogleButton = () => {
      if (!window.google?.accounts?.id || !buttonContainerRef.current) return;
      window.google.accounts.id.initialize({
        client_id: GOOGLE_CLIENT_ID,
        callback: handleCredentialResponse,
      });
      buttonContainerRef.current.innerHTML = "";
      window.google.accounts.id.renderButton(buttonContainerRef.current, {
        theme: "outline",
        size: "large",
        shape: "pill",
        text: isVi ? "signin_with" : "continue_with",
        locale: isVi ? "vi" : "en",
        width: 300,
      });
    };

    if (window.google?.accounts?.id) {
      renderGoogleButton();
      return;
    }

    const existingScript = document.getElementById("google-gsi-client");
    if (existingScript) {
      existingScript.addEventListener("load", renderGoogleButton);
      return () =>
        existingScript.removeEventListener("load", renderGoogleButton);
    }

    const script = document.createElement("script");
    script.id = "google-gsi-client";
    script.src = "https://accounts.google.com/gsi/client";
    script.async = true;
    script.defer = true;
    script.onload = renderGoogleButton;
    document.head.appendChild(script);

    return () => {
      script.onload = null;
    };
  }, [lang, callbackUrl, dispatch, router, isVi]);

  if (!GOOGLE_CLIENT_ID) {
    return null;
  }

  return (
    <div className="mt-6 px-6 sm:px-10">
      <div className="flex items-center gap-3 mb-4">
        <div className="h-[1px] flex-1 bg-zinc-200" />
        <span className="text-[12px] font-medium text-[#9CA3AF] uppercase">
          {isVi ? "Hoặc tiếp tục với" : "Or continue with"}
        </span>
        <div className="h-[1px] flex-1 bg-zinc-200" />
      </div>

      <div className="flex flex-col items-center justify-center min-h-[44px]">
        {isLoading ? (
          <CircularProgress size={24} sx={{ color: "#EA6A1F" }} />
        ) : (
          <div ref={buttonContainerRef} />
        )}
      </div>
    </div>
  );
}
