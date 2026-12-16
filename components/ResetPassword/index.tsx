"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { CircularProgress } from "@mui/material";
import ArrowBackIosIcon from "@mui/icons-material/ArrowBackIos";
import ErrorOutlineIcon from "@mui/icons-material/ErrorOutline";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import { getDictionary } from "@/get-dictionary";
import { Locale } from "@/i18n-config";
import { resetPassword } from "@/services/api/authService";
import Notify from "../Notify";

export default function ResetPassword({
  dictionary,
  profileDict,
  lang,
  initialToken = "",
}: {
  dictionary: Awaited<ReturnType<typeof getDictionary>>["forgotPassword"];
  profileDict: Awaited<ReturnType<typeof getDictionary>>["profile"];
  lang: Locale;
  initialToken?: string;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = (initialToken || searchParams.get("token") || "").trim();

  const [newPassword, setNewPassword] = useState<string>("");
  const [confirmPassword, setConfirmPassword] = useState<string>("");
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage("");

    if (!token) {
      setErrorMessage(dictionary.invalidTokenNotice);
      return;
    }
    if (newPassword.length < 8) {
      setErrorMessage(profileDict.passwordMinLength);
      return;
    }
    if (newPassword !== confirmPassword) {
      setErrorMessage(profileDict.passwordMismatch);
      return;
    }

    setIsLoading(true);
    try {
      await resetPassword({
        token,
        new_password: newPassword,
      });
      Notify({ message: dictionary.resetSuccess, type: "success" });
      router.push(`/${lang}/login`);
    } catch (error: unknown) {
      const apiMsg = (error as { response?: { data?: { message?: string } } })
        ?.response?.data?.message;
      setErrorMessage(apiMsg || dictionary.invalidTokenNotice);
      Notify({
        message: apiMsg || dictionary.invalidTokenNotice,
        type: "error",
      });
    } finally {
      setIsLoading(false);
    }
  };

  if (!token) {
    return (
      <div className="max-w-[520px] mx-auto my-8 px-4">
        <div className="bg-white rounded-[var(--radius-card)] border border-[#F3E5D8] shadow-sm p-6 sm:p-8 text-center">
          <div className="w-14 h-14 mx-auto rounded-full bg-red-50 flex items-center justify-center text-red-500">
            <ErrorOutlineIcon sx={{ fontSize: "30px" }} />
          </div>
          <h1 className="mt-4 text-[22px] font-extrabold text-[#2B2D33]">
            {dictionary.resetTitle}
          </h1>
          <p className="mt-2 text-[14px] text-[#6B7280] leading-relaxed">
            {dictionary.invalidTokenNotice}
          </p>
          <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              href={`/${lang}/forgot-password`}
              className="w-full sm:w-auto app-btn-primary px-6"
            >
              {dictionary.requestNewLink}
            </Link>
            <Link
              href={`/${lang}/login`}
              className="text-[13px] font-semibold text-[#596780] hover:text-[var(--color-primary)]"
            >
              {dictionary.backToLogin}
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-[520px] mx-auto my-8 px-4">
      <div className="bg-white rounded-[var(--radius-card)] border border-[#F3E5D8] shadow-sm p-6 sm:p-8">
        <Link
          href={`/${lang}/login`}
          className="inline-flex items-center text-[13px] font-semibold text-[#596780] hover:text-[var(--color-primary)] mb-5"
        >
          <ArrowBackIosIcon sx={{ fontSize: "14px" }} />
          <span>{dictionary.backToLogin}</span>
        </Link>

        <h1 className="text-[24px] sm:text-[28px] font-extrabold text-[#2B2D33]">
          {dictionary.resetTitle}
        </h1>
        <p className="mt-2 text-[14px] text-[#6B7280] leading-relaxed">
          {dictionary.resetSubtitle}
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="block text-[13px] font-semibold text-[#2B2D33] mb-1.5">
              {dictionary.newPasswordLabel}
            </label>
            <div className="relative flex items-center">
              <LockOutlinedIcon
                sx={{
                  fontSize: "18px",
                  color: "#9CA3AF",
                  position: "absolute",
                  left: "12px",
                  pointerEvents: "none",
                }}
              />
              <input
                type="password"
                required
                value={newPassword}
                onChange={(e) => {
                  setNewPassword(e.target.value);
                  setErrorMessage("");
                }}
                className="w-full h-[42px] pl-10 pr-3.5 text-[14px] text-[#2B2D33] bg-[#FAF8F5] border border-zinc-200 rounded-[var(--radius-input)] focus:outline-none focus:border-[#EA6A1F]"
              />
            </div>
          </div>

          <div>
            <label className="block text-[13px] font-semibold text-[#2B2D33] mb-1.5">
              {dictionary.confirmPasswordLabel}
            </label>
            <div className="relative flex items-center">
              <LockOutlinedIcon
                sx={{
                  fontSize: "18px",
                  color: "#9CA3AF",
                  position: "absolute",
                  left: "12px",
                  pointerEvents: "none",
                }}
              />
              <input
                type="password"
                required
                value={confirmPassword}
                onChange={(e) => {
                  setConfirmPassword(e.target.value);
                  setErrorMessage("");
                }}
                className="w-full h-[42px] pl-10 pr-3.5 text-[14px] text-[#2B2D33] bg-[#FAF8F5] border border-zinc-200 rounded-[var(--radius-input)] focus:outline-none focus:border-[#EA6A1F]"
              />
            </div>
          </div>

          {errorMessage && (
            <p className="text-[13px] font-medium text-red-600">
              {errorMessage}
            </p>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className="w-full mt-2 h-[var(--btn-height-lg)] inline-flex items-center justify-center gap-2 text-[length:var(--font-size-btn)] text-white font-semibold bg-[var(--color-primary)] hover:bg-[var(--color-primary-hover)] rounded-[var(--radius-btn)] transition-opacity disabled:opacity-60 cursor-pointer"
          >
            {isLoading && <CircularProgress size={16} color="inherit" />}
            <span>{dictionary.resetSubmit}</span>
          </button>
        </form>
      </div>
    </div>
  );
}
