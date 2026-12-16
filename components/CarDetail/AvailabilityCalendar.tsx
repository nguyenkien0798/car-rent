"use client";

import React, { useMemo, useState } from "react";
import dayjs from "dayjs";
import ChevronLeftIcon from "@mui/icons-material/ChevronLeft";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import { CarBookedRange } from "@/services/api/carService";

interface AvailabilityCalendarProps {
  pickupDate: string;
  dropoffDate: string;
  bookedRanges: CarBookedRange[];
  isVi: boolean;
  onSelectRange: (pickup: string, dropoff: string) => void;
}

export default function AvailabilityCalendar({
  pickupDate,
  dropoffDate,
  bookedRanges,
  isVi,
  onSelectRange,
}: AvailabilityCalendarProps) {
  const todayStr = dayjs().format("YYYY-MM-DD");
  const [viewMonth, setViewMonth] = useState(() =>
    dayjs(pickupDate || todayStr).startOf("month"),
  );
  const [selectingEnd, setSelectingEnd] = useState(false);

  const normalizedBooked = useMemo(
    () =>
      bookedRanges
        .map((r) => ({
          start: dayjs(r.pickup_date).format("YYYY-MM-DD"),
          end: dayjs(r.dropoff_date).format("YYYY-MM-DD"),
        }))
        .filter((r) => r.start !== "Invalid Date" && r.end !== "Invalid Date"),
    [bookedRanges],
  );

  const isDateBooked = (dateStr: string) =>
    normalizedBooked.some((r) => dateStr >= r.start && dateStr <= r.end);

  const rangeHasBookedDate = (startStr: string, endStr: string) =>
    normalizedBooked.some((r) => startStr <= r.end && endStr >= r.start);

  const weekdays = isVi
    ? ["T2", "T3", "T4", "T5", "T6", "T7", "CN"]
    : ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];

  const daysInMonth = viewMonth.daysInMonth();
  // Convert Sunday(0)..Saturday(6) -> Monday(0)..Sunday(6)
  const firstDayOffset = (viewMonth.day() + 6) % 7;

  const calendarCells: (string | null)[] = [
    ...Array(firstDayOffset).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) =>
      viewMonth.date(i + 1).format("YYYY-MM-DD"),
    ),
  ];

  const handleDayClick = (dateStr: string) => {
    if (dateStr < todayStr || isDateBooked(dateStr)) return;

    if (!selectingEnd || !pickupDate || dateStr < pickupDate) {
      onSelectRange(dateStr, dateStr);
      setSelectingEnd(true);
      return;
    }

    if (rangeHasBookedDate(pickupDate, dateStr)) {
      // Reset start date to clicked date if intermediate days are booked
      onSelectRange(dateStr, dateStr);
      setSelectingEnd(true);
      return;
    }

    onSelectRange(pickupDate, dateStr);
    setSelectingEnd(false);
  };

  const canGoPrev = viewMonth.isAfter(dayjs().startOf("month"));

  return (
    <div className="p-3.5 rounded-[var(--radius-inner)] bg-[#FAF8F5] border border-[#F3EAE2]">
      {/* Month Header */}
      <div className="flex items-center justify-between mb-2.5">
        <button
          type="button"
          disabled={!canGoPrev}
          onClick={() => setViewMonth((m) => m.subtract(1, "month"))}
          aria-label="Previous month"
          className="w-7 h-7 rounded-lg flex items-center justify-center text-[#596780] hover:bg-white disabled:opacity-30 cursor-pointer"
        >
          <ChevronLeftIcon sx={{ fontSize: "18px" }} />
        </button>
        <p className="text-[13px] font-bold text-[#2B2D33] capitalize">
          {isVi
            ? `Tháng ${viewMonth.month() + 1}, ${viewMonth.year()}`
            : viewMonth.format("MMMM YYYY")}
        </p>
        <button
          type="button"
          onClick={() => setViewMonth((m) => m.add(1, "month"))}
          aria-label="Next month"
          className="w-7 h-7 rounded-lg flex items-center justify-center text-[#596780] hover:bg-white cursor-pointer"
        >
          <ChevronRightIcon sx={{ fontSize: "18px" }} />
        </button>
      </div>

      {/* Weekday Row */}
      <div className="grid grid-cols-7 gap-1 mb-1">
        {weekdays.map((wd) => (
          <div
            key={wd}
            className="text-center text-[11px] font-semibold text-[#9CA3AF] py-0.5"
          >
            {wd}
          </div>
        ))}
      </div>

      {/* Days Grid */}
      <div className="grid grid-cols-7 gap-1">
        {calendarCells.map((dateStr, idx) => {
          if (!dateStr) {
            return <div key={`empty-${idx}`} className="h-8" />;
          }

          const isPast = dateStr < todayStr;
          const isBooked = isDateBooked(dateStr);
          const isDisabled = isPast || isBooked;
          const isStart = dateStr === pickupDate;
          const isEnd = dateStr === dropoffDate;
          const isInRange =
            Boolean(pickupDate && dropoffDate) &&
            dateStr > pickupDate &&
            dateStr < dropoffDate &&
            !isBooked;

          let cellClass =
            "text-[#2B2D33] hover:bg-[#FFF3EB] hover:text-[#EA6A1F] cursor-pointer";
          if (isBooked) {
            cellClass =
              "bg-red-50 text-red-400 line-through cursor-not-allowed";
          } else if (isPast) {
            cellClass = "text-zinc-300 cursor-not-allowed";
          } else if (isStart || isEnd) {
            cellClass = "bg-[#EA6A1F] text-white font-bold shadow-xs cursor-pointer";
          } else if (isInRange) {
            cellClass = "bg-[#FFF3EB] text-[#C85312] font-semibold cursor-pointer";
          }

          return (
            <button
              key={dateStr}
              type="button"
              disabled={isDisabled}
              onClick={() => handleDayClick(dateStr)}
              title={
                isBooked
                  ? isVi
                    ? "Ngày đã được đặt"
                    : "Already booked"
                  : dateStr
              }
              className={`h-8 w-full rounded-lg text-[12px] flex items-center justify-center transition-colors ${cellClass}`}
            >
              {dayjs(dateStr).date()}
            </button>
          );
        })}
      </div>

      {/* Legend */}
      <div className="mt-3 pt-2.5 border-t border-[#EFE3D7] flex items-center justify-between text-[11px] text-[#6B7280]">
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-sm bg-[#EA6A1F]" />
            {isVi ? "Đang chọn" : "Selected"}
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-sm bg-red-100 border border-red-300" />
            {isVi ? "Đã đặt" : "Booked"}
          </span>
        </div>
        <span className="text-[10.5px] text-[#9CA3AF]">
          {selectingEnd
            ? isVi
              ? "Chọn ngày trả"
              : "Pick return date"
            : isVi
              ? "Chọn ngày nhận"
              : "Pick start date"}
        </span>
      </div>
    </div>
  );
}
