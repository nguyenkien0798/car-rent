/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { getDictionary } from "@/get-dictionary";
import AppInput from "@/components/common/AppInput";
import PersonOutlineOutlinedIcon from "@mui/icons-material/PersonOutlineOutlined";
import React, { useEffect, useRef } from "react";
import { Controller } from "react-hook-form";

interface BillingInfo {
  customer_name: string;
  phone_number: string;
  address: string;
  city: string;
}

export default function BillingInfo({
  dictionary,
  control,
  errors,
}: {
  dictionary: Awaited<ReturnType<typeof getDictionary>>;
  control: any;
  errors: any;
}) {
  const elementRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (
      errors.customer_name ||
      errors.phone_number ||
      errors.address ||
      errors.city
    ) {
      if (elementRef.current) {
        elementRef.current.scrollIntoView({ behavior: "smooth" });
      }
    }
  }, [errors]);

  return (
    <div
      ref={elementRef}
      className="w-full h-fit bg-white rounded-[20px] border border-[#F3E5D8] shadow-[0_4px_20px_-6px_rgba(30,36,48,0.06)]"
    >
      <div className="xs:p-4 sm:p-6">
        <div className="flex items-start justify-between gap-3 pb-4 border-b border-[#F3EAE2]">
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#FFF3EB] text-[#EA6A1F] flex items-center justify-center shrink-0">
              <PersonOutlineOutlinedIcon sx={{ fontSize: "20px" }} />
            </div>
            <div>
              <p className="xs:text-[16px] sm:text-[19px] text-[#1E2430] font-bold leading-snug">
                {dictionary.payment.billingInfo}
              </p>
              <p className="mt-0.5 text-[13px] text-[#6B7280] font-medium">
                {dictionary.payment.pleaseEnterYourBillingInfo}
              </p>
            </div>
          </div>
          <span className="px-2.5 py-1 rounded-full bg-[#FAF8F5] border border-[#F3EAE2] text-[11.5px] font-bold text-[#6B7280] shrink-0">
            {dictionary.payment.step1Of4}
          </span>
        </div>

        <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div>
            <p className="mb-2 text-[13.5px] text-[#2B2D33] font-semibold">
              {dictionary.payment.name}
            </p>
            <Controller
              name="customer_name"
              control={control}
              render={({ field }) => (
                <AppInput
                  {...field}
                  type="text"
                  placeholder={dictionary.payment.name}
                  error={!!errors?.customer_name}
                  helperText={errors.customer_name?.message}
                  onChange={(e) => field.onChange(e)}
                  onBlur={(e) => {
                    field.onChange(
                      e.target.value
                        .replace(/^\s+|\s+$/g, "")
                        .replace(/\s+/g, " "),
                    );
                  }}
                />
              )}
            />
          </div>

          <div>
            <p className="mb-2 text-[13.5px] text-[#2B2D33] font-semibold">
              {dictionary.payment.phoneNumber}
            </p>
            <Controller
              name="phone_number"
              control={control}
              render={({ field }) => (
                <AppInput
                  {...field}
                  type="number"
                  placeholder={dictionary.payment.phoneNumber}
                  error={!!errors?.phone_number}
                  helperText={errors.phone_number?.message}
                  onChange={(e) => field.onChange(e)}
                />
              )}
            />
          </div>

          <div>
            <p className="mb-2 text-[13.5px] text-[#2B2D33] font-semibold">
              {dictionary.payment.address}
            </p>
            <Controller
              name="address"
              control={control}
              render={({ field }) => (
                <AppInput
                  {...field}
                  type="text"
                  placeholder={dictionary.payment.address}
                  error={!!errors?.address}
                  helperText={errors.address?.message}
                  onChange={(e) => field.onChange(e)}
                  onBlur={(e) => {
                    field.onChange(
                      e.target.value
                        .replace(/^\s+|\s+$/g, "")
                        .replace(/\s+/g, " "),
                    );
                  }}
                />
              )}
            />
          </div>

          <div>
            <p className="mb-2 text-[13.5px] text-[#2B2D33] font-semibold">
              {dictionary.payment.townCity}
            </p>
            <Controller
              name="city"
              control={control}
              render={({ field }) => (
                <AppInput
                  {...field}
                  type="text"
                  placeholder={dictionary.payment.townOrCity}
                  error={!!errors?.city}
                  helperText={errors.city?.message}
                  onChange={(e) => field.onChange(e)}
                  onBlur={(e) => {
                    field.onChange(
                      e.target.value
                        .replace(/^\s+|\s+$/g, "")
                        .replace(/\s+/g, " "),
                    );
                  }}
                />
              )}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
