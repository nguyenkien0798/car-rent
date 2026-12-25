/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useState } from "react";
import { getDictionary } from "@/get-dictionary";
import { Checkbox } from "@mui/material";
import SecuritySafety from "../../public/images/security_safety.png";
import Image from "next/image";
import { PayPalButtons } from "@paypal/react-paypal-js";
import RefreshIcon from "@mui/icons-material/Refresh";
import VerifiedUserOutlinedIcon from "@mui/icons-material/VerifiedUserOutlined";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";

export default function PaymentConfirm({
  dictionary,
  paymentMethod,
  trigger,
  onApprove,
  createOrder,
  onCancel,
  isLoadingButtonSubmit,
}: {
  dictionary: Awaited<ReturnType<typeof getDictionary>>;
  paymentMethod: number;
  trigger: () => void;
  onApprove: (data: any) => Promise<void>;
  createOrder: (data: any) => Promise<string>;
  onCancel: (data: any) => Promise<void>;
  isLoadingButtonSubmit: boolean;
}) {
  const [agreeMarketing, setAgreeMarketing] = useState<boolean>(false);
  const [checkoboxAgreeTerms, setCheckboxAgreeTerms] = useState<boolean>(false);

  return (
    <div className="w-full h-fit bg-white rounded-[20px] border border-[#F3E5D8] shadow-[0_4px_20px_-6px_rgba(30,36,48,0.06)]">
      <div className="xs:p-4 sm:p-6">
        <div className="flex items-start justify-between gap-3 pb-4 border-b border-[#F3EAE2]">
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#ECFDF5] text-[#047857] flex items-center justify-center shrink-0">
              <VerifiedUserOutlinedIcon sx={{ fontSize: "20px" }} />
            </div>
            <div>
              <p className="xs:text-[16px] sm:text-[19px] text-[#1E2430] font-bold leading-snug">
                {dictionary.payment.confirmation}
              </p>
              <p className="mt-0.5 text-[13px] text-[#6B7280] font-medium">
                {dictionary.payment.weAreGettingToTheEnd}
              </p>
            </div>
          </div>
          <span className="px-2.5 py-1 rounded-full bg-[#FAF8F5] border border-[#F3EAE2] text-[11.5px] font-bold text-[#6B7280] shrink-0">
            {dictionary.payment.step4Of4}
          </span>
        </div>

        <div className="mt-5 space-y-3">
          <label
            className={`px-4 py-3.5 flex items-start sm:items-center gap-3.5 rounded-[14px] border cursor-pointer transition-colors ${
              agreeMarketing
                ? "bg-[#FFF8F3] border-[#FADAC1]"
                : "bg-[#FAF8F5] border-[#F3EAE2] hover:border-[#FADAC1]"
            }`}
          >
            <Checkbox
              checked={agreeMarketing}
              onChange={(_, val) => setAgreeMarketing(val)}
              sx={{
                p: 0,
                color: "#9CA3AF",
                "&.Mui-checked": { color: "#EA6A1F" },
              }}
            />
            <span className="text-[13px] sm:text-[14px] font-medium text-[#2B2D33] leading-snug">
              {dictionary.payment.iAgreeWithSending}
            </span>
          </label>

          <label
            className={`px-4 py-3.5 flex items-start sm:items-center gap-3.5 rounded-[14px] border cursor-pointer transition-colors ${
              checkoboxAgreeTerms
                ? "bg-[#FFF8F3] border-[#EA6A1F]"
                : "bg-[#FAF8F5] border-[#F3EAE2] hover:border-[#FADAC1]"
            }`}
          >
            <Checkbox
              checked={checkoboxAgreeTerms}
              onChange={(_, val) => setCheckboxAgreeTerms(val)}
              sx={{
                p: 0,
                color: "#9CA3AF",
                "&.Mui-checked": { color: "#EA6A1F" },
              }}
            />
            <span className="text-[13px] sm:text-[14px] font-semibold text-[#1E2430] leading-snug">
              {dictionary.payment.iAgreeWithOurTerms}{" "}
              <span className="text-[#EA6A1F]">*</span>
            </span>
          </label>
        </div>

        {/* Submit / PayPal Action */}
        <div className="mt-6 relative">
          {paymentMethod === 1 ? (
            <div className="space-y-2">
              <div
                className={
                  !checkoboxAgreeTerms ? "opacity-50 pointer-events-none" : ""
                }
              >
                <PayPalButtons
                  disabled={!checkoboxAgreeTerms}
                  style={{
                    layout: "horizontal",
                    tagline: false,
                    height: 48,
                  }}
                  createOrder={(data) => createOrder(data)}
                  onApprove={(data) => onApprove(data)}
                  onCancel={(data) => onCancel(data)}
                  onClick={async (data, actions) => {
                    const result: any = await trigger();
                    if (!result) {
                      return actions.reject();
                    } else {
                      return actions.resolve();
                    }
                  }}
                />
              </div>
            </div>
          ) : (
            <button
              type="submit"
              disabled={!checkoboxAgreeTerms || isLoadingButtonSubmit}
              className={`w-full sm:w-auto sm:min-w-[240px] h-[50px] inline-flex items-center justify-center gap-2 px-7 text-[15px] font-bold rounded-[12px] transition-all ${
                checkoboxAgreeTerms
                  ? "bg-gradient-to-r from-[#EA6A1F] to-[#D45A14] hover:from-[#D45A14] hover:to-[#BC4E0F] text-white shadow-[0_8px_20px_-6px_rgba(234,106,31,0.5)] cursor-pointer"
                  : "bg-zinc-200 text-zinc-400 cursor-not-allowed"
              }`}
            >
              {isLoadingButtonSubmit ? (
                <RefreshIcon className="animate-spin h-5" />
              ) : (
                <>
                  <LockOutlinedIcon sx={{ fontSize: "18px" }} />
                  <span>{dictionary.payment.rentNow}</span>
                </>
              )}
            </button>
          )}
        </div>

        {/* Security Assurance Box */}
        <div className="mt-6 p-4 rounded-[14px] bg-[#FAF8F5] border border-[#F3EAE2] flex items-start gap-3.5">
          <Image
            src={SecuritySafety}
            width={32}
            height={32}
            alt="Security"
            className="shrink-0 mt-0.5"
          />
          <div>
            <p className="text-[14px] text-[#1E2430] font-bold">
              {dictionary.payment.allYourDateAreSafe}
            </p>
            <p className="mt-1 text-[12.5px] text-[#6B7280] leading-relaxed">
              {dictionary.payment.weAreUsingTheMost}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
