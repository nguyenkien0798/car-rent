"use client";

import React, { useState } from "react";
import Link from "next/link";
import { CircularProgress } from "@mui/material";
import EmailOutlinedIcon from "@mui/icons-material/EmailOutlined";
import ArrowBackIosIcon from "@mui/icons-material/ArrowBackIos";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import { getDictionary } from "@/get-dictionary";
import { Locale } from "@/i18n-config";
import { forgotPassword } from "@/services/api/authService";
import { ForgotPasswordResponse } from "@/types/auth";
import Notify from "../Notify";

export default function ForgotPassword({
  dictionary,
  lang,
}: {
  dictionary: Awaited<ReturnType<typeof getDictionary>>["forgotPassword"];
  lang: Locale;
}) {
  const [email, setEmail] = useState<string>("");
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [result, setResult] = useState<ForgotPasswordResponse | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || isLoading) return;

    setIsLoading(true);
    setErrorMessage("");
    setResult(null);

    try {
      const response = await forgotPassword(email.trim());
      setResult(response.data);
      Notify({
        message: response.message || dictionary.title,
        type: "success",
      });
    } catch (error: unknown) {
      const apiMsg = (error as { response?: { data?: { message?: string } } })
        ?.response?.data?.message;
      setErrorMessage(apiMsg || "Request failed");
      Notify({ message: apiMsg || "Request failed", type: "error" });
    } finally {
      setIsLoading(false);
    }
  };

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
          {dictionary.title}
        </h1>
        <p className="mt-2 text-[14px] text-[#6B7280] leading-relaxed">
          {dictionary.subtitle}
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          <div>
            <label className="block text-[13px] font-semibold text-[#2B2D33] mb-1.5">
              {dictionary.emailLabel}
            </label>
            <div className="relative flex items-center">
              <EmailOutlinedIcon
                sx={{
                  fontSize: "18px",
                  color: "#9CA3AF",
                  position: "absolute",
                  left: "12px",
                  pointerEvents: "none",
                }}
              />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setErrorMessage("");
                }}
                placeholder={dictionary.emailPlaceholder}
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
            className="w-full h-[var(--btn-height-lg)] inline-flex items-center justify-center gap-2 text-[length:var(--font-size-btn)] text-white font-semibold bg-[var(--color-primary)] hover:bg-[var(--color-primary-hover)] rounded-[var(--radius-btn)] transition-opacity disabled:opacity-60 cursor-pointer"
          >
            {isLoading && <CircularProgress size={16} color="inherit" />}
            <span>{dictionary.submit}</span>
          </button>
        </form>

        {result && (
          <div className="mt-6 p-4 rounded-[var(--radius-inner)] bg-[#F2FAFA] border border-[#CBEBEC] space-y-3">
            <div className="flex items-start gap-2.5 text-[#0E7F87]">
              <CheckCircleOutlineIcon
                sx={{ fontSize: "20px", mt: "1px", flexShrink: 0 }}
              />
              <p className="text-[13px] leading-relaxed font-medium">
                {result.email_sent
                  ? `${dictionary.emailSentNotice} ${result.expires_in_minutes} ${dictionary.minutes}`
                  : `${dictionary.demoTokenNotice} ${result.expires_in_minutes} ${dictionary.minutes}`}
              </p>
            </div>

            {result.reset_token && (
              <div className="pt-1">
                <Link
                  href={`/${lang}/reset-password?token=${encodeURIComponent(result.reset_token)}`}
                  className="w-full h-[var(--btn-height)] inline-flex items-center justify-center text-[length:var(--font-size-btn)] font-semibold text-white bg-[#139BA4] hover:bg-[#0E7F87] rounded-[var(--radius-btn)] transition-colors"
                >
                  {dictionary.goToReset}
                </Link>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
