/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useEffect, useRef } from "react";
import { DatePicker, LocalizationProvider } from "@mui/x-date-pickers";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { DemoContainer } from "@mui/x-date-pickers/internals/demo";
import CalendarTodayOutlinedIcon from "@mui/icons-material/CalendarTodayOutlined";
import EventAvailableOutlinedIcon from "@mui/icons-material/EventAvailableOutlined";
import { getDictionary } from "@/get-dictionary";
import dayjs from "dayjs";
import { Controller } from "react-hook-form";
import { useParams } from "next/navigation";
import AppSelect from "@/components/common/AppSelect";
import { useLocations } from "@/hooks/useLocations";

const styleDatePicker = {
  "&.MuiStack-root": {
    pt: 0,
    backgroundColor: "transparent",
  },
  "& .MuiTextField-root": {
    width: "100%",
  },
  "& .MuiOutlinedInput-root": {
    borderRadius: "var(--radius-input)",
    backgroundColor: "#FFFFFF",
    "& fieldset": {
      borderColor: "#E5E7EB",
      borderWidth: "1.5px",
    },
    "&:hover": {
      backgroundColor: "#FFFFFF",
      "& fieldset": {
        borderColor: "#CBD5E1",
      },
    },
    "&.Mui-focused": {
      backgroundColor: "#FFFFFF",
      boxShadow: "0 0 0 3px rgba(234, 106, 31, 0.14)",
      "& fieldset": {
        borderColor: "var(--color-primary)",
      },
    },
  },
  "& .MuiInputBase-input": {
    fontSize: { xs: "13px", sm: "14px" },
    fontWeight: 500,
    color: "#1A202C",
    padding: "12.5px 14px",
  },
  "& .MuiSvgIcon-root": {
    color: "#90A3BF",
  },
};

export default function RentalInfo({
  dictionary,
  control,
  errors,
  watch,
  pickup_location_id,
  dropoff_location_id,
}: {
  dictionary: Awaited<ReturnType<typeof getDictionary>>;
  control: any;
  errors: any;
  watch: any;
  pickup_location_id: string;
  dropoff_location_id: string;
}) {
  const today = new Date();
  const routeParams = useParams<{ lang?: string }>();
  const isVi = routeParams?.lang !== "en";
  const locations = useLocations([
    { id: 1, name: "Da Nang", name_vi: dictionary.common.danang },
    { id: 2, name: "Quang Nam", name_vi: dictionary.common.quangnam },
  ]);
  const locationOptions = locations.map((loc) => ({
    value: String(loc.id),
    label: isVi && loc.name_vi ? loc.name_vi : loc.name,
  }));

  const elementRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (
      errors.customer_name ||
      errors.phone_number ||
      errors.address ||
      errors.city
    ) {
      return;
    } else if (
      errors.pickup_location_id ||
      errors.pickup_date ||
      errors.dropoff_location_id ||
      errors.dropoff_date
    ) {
      if (elementRef.current) {
        elementRef.current.scrollIntoView({ behavior: "smooth" });
      }
    }
  }, [errors]);

  return (
    <div
      ref={elementRef}
      className="w-full mx-auto h-fit bg-white rounded-[20px] border border-[#F3E5D8] shadow-[0_4px_20px_-6px_rgba(30,36,48,0.06)]"
    >
      <div className="xs:p-4 sm:p-6">
        <div className="flex items-start justify-between gap-3 pb-4 border-b border-[#F3EAE2]">
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#E8F7F8] text-[#0E7C84] flex items-center justify-center shrink-0">
              <EventAvailableOutlinedIcon sx={{ fontSize: "20px" }} />
            </div>
            <div>
              <p className="xs:text-[16px] sm:text-[19px] text-[#1E2430] font-bold leading-snug">
                {dictionary.payment.rentalInfo}
              </p>
              <p className="mt-0.5 text-[13px] text-[#6B7280] font-medium">
                {dictionary.payment.pleaseSelectYourRentalDate}
              </p>
            </div>
          </div>
          <span className="px-2.5 py-1 rounded-full bg-[#FAF8F5] border border-[#F3EAE2] text-[11.5px] font-bold text-[#6B7280] shrink-0">
            {dictionary.payment.step2Of4}
          </span>
        </div>

        {/* Pick up */}
        <div className="mt-5 p-4 sm:p-5 rounded-[14px] bg-[#FAF8F5] border border-[#F3EAE2]">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-4 h-4 flex justify-center items-center bg-[var(--color-primary-soft)] rounded-full">
              <div className="w-2 h-2 bg-[var(--color-primary)] rounded-full" />
            </div>
            <p className="text-[14.5px] text-[#1E2430] font-bold">
              {dictionary.payment.pickUp}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <p className="mb-2 text-[13px] text-[#2B2D33] font-semibold">
                {dictionary.payment.location}
              </p>
              <Controller
                name="pickup_location_id"
                control={control}
                render={({ field }) => (
                  <AppSelect
                    {...field}
                    placeholder={dictionary.payment.selectYourCity}
                    value={field.value || pickup_location_id || ""}
                    error={!!errors?.pickup_location_id}
                    helperText={errors.pickup_location_id?.message}
                    onChange={(e) => field.onChange(e)}
                    options={locationOptions}
                  />
                )}
              />
            </div>
            <div>
              <p className="mb-2 text-[13px] text-[#2B2D33] font-semibold">
                {dictionary.payment.date}
              </p>
              <Controller
                name="pickup_date"
                control={control}
                render={({ field }) => (
                  <LocalizationProvider dateAdapter={AdapterDayjs}>
                    <DemoContainer
                      sx={styleDatePicker}
                      components={["DatePicker"]}
                    >
                      <DatePicker
                        format="DD/MM/YYYY"
                        slots={{
                          openPickerIcon: CalendarTodayOutlinedIcon,
                        }}
                        minDate={dayjs(today)}
                        maxDate={
                          watch("dropoff_date")
                            ? dayjs(watch("dropoff_date"))
                            : undefined
                        }
                        value={dayjs(watch("pickup_date"))}
                        onChange={(e) => field.onChange(e)}
                        slotProps={{
                          textField: {
                            placeholder: `${dictionary.payment.selectYourDate}`,
                            error: !!errors.pickup_date,
                            helperText: errors.pickup_date?.message,
                            onKeyDown: (e) => e.preventDefault(),
                          },
                        }}
                      />
                    </DemoContainer>
                  </LocalizationProvider>
                )}
              />
            </div>
          </div>
        </div>

        {/* Drop off */}
        <div className="mt-4 p-4 sm:p-5 rounded-[14px] bg-[#F5FAFA] border border-[#DDF1F2]">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-4 h-4 flex justify-center items-center bg-[#D6F1F3] rounded-full">
              <div className="w-2 h-2 bg-[#139BA4] rounded-full" />
            </div>
            <p className="text-[14.5px] text-[#1E2430] font-bold">
              {dictionary.payment.dropOff}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <p className="mb-2 text-[13px] text-[#2B2D33] font-semibold">
                {dictionary.payment.location}
              </p>
              <Controller
                name="dropoff_location_id"
                control={control}
                render={({ field }) => (
                  <AppSelect
                    {...field}
                    placeholder={dictionary.payment.selectYourCity}
                    value={field.value || dropoff_location_id || ""}
                    error={!!errors?.dropoff_location_id}
                    helperText={errors.dropoff_location_id?.message}
                    onChange={(e) => field.onChange(e)}
                    options={locationOptions}
                  />
                )}
              />
            </div>
            <div>
              <p className="mb-2 text-[13px] text-[#2B2D33] font-semibold">
                {dictionary.payment.date}
              </p>
              <Controller
                name="dropoff_date"
                control={control}
                render={({ field }) => (
                  <LocalizationProvider dateAdapter={AdapterDayjs}>
                    <DemoContainer
                      sx={styleDatePicker}
                      components={["DatePicker"]}
                    >
                      <DatePicker
                        format="DD/MM/YYYY"
                        slots={{
                          openPickerIcon: CalendarTodayOutlinedIcon,
                        }}
                        minDate={dayjs(watch("pickup_date"))}
                        value={dayjs(watch("dropoff_date"))}
                        onChange={(e) => field.onChange(e)}
                        slotProps={{
                          textField: {
                            placeholder: `${dictionary.payment.selectYourDate}`,
                            error: !!errors.dropoff_date,
                            helperText: errors.dropoff_date?.message,
                            onKeyDown: (e) => e.preventDefault(),
                          },
                        }}
                      />
                    </DemoContainer>
                  </LocalizationProvider>
                )}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
