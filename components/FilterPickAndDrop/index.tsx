/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React from "react";
import LocationOnOutlinedIcon from "@mui/icons-material/LocationOnOutlined";
import CalendarTodayOutlinedIcon from "@mui/icons-material/CalendarTodayOutlined";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import dayjs from "dayjs";
import { getDictionary } from "@/get-dictionary";
import { Controller } from "react-hook-form";
import AppSelect from "@/components/common/AppSelect";
import { InputAdornment } from "@mui/material";
import { useParams } from "next/navigation";
import { useLocations } from "@/hooks/useLocations";

const compactControlSx = {
  "& .MuiOutlinedInput-root": {
    height: "44px",
    backgroundColor: "#F6F7F9",
    borderRadius: "var(--radius-input)",
    fontSize: "13px",
    color: "#1A202C",
    transition: "background-color 0.15s ease, box-shadow 0.15s ease",
    "& fieldset": {
      borderColor: "transparent",
      borderWidth: "1.5px",
    },
    "&:hover": {
      backgroundColor: "#EFF2F7",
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
    padding: "10px 12px 10px 4px",
    fontSize: "13px",
    fontWeight: 500,
    color: "#1A202C",
    "&::placeholder": {
      color: "#90A3BF",
      opacity: 1,
      fontWeight: 400,
    },
  },
  "& .MuiSelect-select": {
    padding: "10px 34px 10px 4px !important",
    display: "flex",
    alignItems: "center",
  },
  "& .MuiSelect-icon": {
    color: "#90A3BF",
    fontSize: "20px",
    right: "10px",
  },
  "& .MuiInputAdornment-positionEnd .MuiIconButton-root": {
    color: "#90A3BF",
    padding: "4px",
    marginRight: "-4px",
  },
};

const datePickerPaperSx = {
  mt: 0.75,
  borderRadius: "12px",
  boxShadow: "0 10px 30px rgba(26, 32, 44, 0.12)",
  border: "1px solid #E2E8F0",
  "& .MuiPickersDay-root.Mui-selected": {
    backgroundColor: "var(--color-primary)",
    "&:hover": { backgroundColor: "var(--color-primary-hover)" },
  },
};

const FilterPickAndDrop = ({
  title,
  dictionary,
  control,
  watch,
}: {
  title: string;
  dictionary: Awaited<ReturnType<typeof getDictionary>>["common"];
  control: any;
  watch: any;
}) => {
  const todayNow = new Date();
  const isPickUp = title === dictionary.pickUp;
  const locationField = isPickUp ? "pickup_location_id" : "dropoff_location_id";
  const dateField = isPickUp ? "pickup_date" : "dropoff_date";

  const routeParams = useParams<{ lang?: string }>();
  const isVi = routeParams?.lang !== "en";
  const locations = useLocations([
    { id: 1, name: "Da Nang", name_vi: dictionary.danang },
    { id: 2, name: "Quang Nam", name_vi: dictionary.quangnam },
  ]);

  const cityOptions = locations.map((loc) => ({
    value: String(loc.id),
    label: isVi && loc.name_vi ? loc.name_vi : loc.name,
  }));

  const dateValue = isPickUp
    ? watch("pickup_date")
      ? dayjs(watch("pickup_date"))
      : dayjs(todayNow)
    : watch("dropoff_date")
      ? dayjs(watch("dropoff_date"))
      : dayjs(watch("pickup_date") || todayNow);

  return (
    <div className="xs:px-[20px] lg:px-[32px] py-[22px] bg-white w-full rounded-[var(--radius-card)] shadow-[0_2px_10px_rgba(26,32,44,0.03)]">
      <div className="mb-[16px] flex items-center">
        {isPickUp ? (
          <div className="w-4 h-4 flex justify-center items-center bg-[var(--color-primary-soft)] rounded-full">
            <div className="w-2 h-2 bg-[var(--color-primary)] rounded-full" />
          </div>
        ) : (
          <div className="w-4 h-4 flex justify-center items-center bg-[var(--color-secondary-soft)] rounded-full">
            <div className="w-2 h-2 bg-[var(--color-primary-hover)] rounded-full" />
          </div>
        )}
        <p className="ml-[8px] text-[16px] font-semibold text-[#1A202C]">
          {title}
        </p>
      </div>

      <div className="flex items-stretch gap-4 sm:gap-5">
        <div className="flex-1 min-w-0">
          <p className="mb-2 text-[14px] font-bold text-[#1A202C]">
            {dictionary.location}
          </p>
          <Controller
            name={locationField}
            control={control}
            render={({ field }) => (
              <AppSelect
                value={watch(locationField) || ""}
                onChange={(e) => field.onChange(e)}
                placeholder={dictionary.selectYourCity}
                options={cityOptions}
                sx={compactControlSx}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start" sx={{ mr: 0.5, ml: 0.5 }}>
                      <LocationOnOutlinedIcon
                        sx={{ fontSize: "18px", color: "#90A3BF" }}
                      />
                    </InputAdornment>
                  ),
                }}
              />
            )}
          />
        </div>

        <div className="w-[1px] bg-[var(--color-border-accent-soft)] my-1 shrink-0" />

        <div className="flex-1 min-w-0">
          <p className="mb-2 text-[14px] font-bold text-[#1A202C]">
            {dictionary.date}
          </p>
          <Controller
            name={dateField}
            control={control}
            render={({ field }) => (
              <LocalizationProvider dateAdapter={AdapterDayjs}>
                <DatePicker
                  sx={{ width: "100%" }}
                  format="DD/MM/YYYY"
                  minDate={
                    isPickUp
                      ? dayjs(todayNow)
                      : watch("pickup_date")
                        ? dayjs(watch("pickup_date"))
                        : dayjs(todayNow)
                  }
                  maxDate={
                    isPickUp && watch("dropoff_date")
                      ? dayjs(watch("dropoff_date"))
                      : undefined
                  }
                  value={dateValue}
                  onChange={(e) => field.onChange(e)}
                  slots={{
                    openPickerIcon: CalendarTodayOutlinedIcon,
                  }}
                  slotProps={{
                    desktopPaper: { sx: datePickerPaperSx },
                    openPickerIcon: { sx: { fontSize: "18px", color: "#90A3BF" } },
                    textField: {
                      variant: "outlined",
                      fullWidth: true,
                      placeholder: `${dictionary.selectYourDate}`,
                      sx: [
                        compactControlSx,
                        {
                          "& .MuiInputBase-input": {
                            paddingLeft: "14px",
                          },
                        },
                      ],
                    },
                  }}
                />
              </LocalizationProvider>
            )}
          />
        </div>
      </div>
    </div>
  );
};

export default FilterPickAndDrop;
