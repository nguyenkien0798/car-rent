"use client";

import React from "react";
import Checkbox from "@mui/material/Checkbox";
import { getDictionary } from "@/get-dictionary";

interface ListType {
  id?: number;
  name: string;
  total: number;
}

const SidebarFilter = ({
  list,
  dictionary,
  onChangeValue,
  typeFilter,
  checked,
}: {
  list?: ListType[];
  dictionary?: Awaited<ReturnType<typeof getDictionary>>["common"];
  onChangeValue: (checked: boolean, name: string) => void;
  typeFilter: string;
  isSearchFilter?: boolean;
  checked?: string[];
}) => {
  return (
    <div className="space-y-1.5">
      {list?.map((item, index) => {
        const itemKey =
          typeFilter === "type" && item.id !== undefined
            ? item.id.toString()
            : item.name.toString();
        const isChecked = checked?.includes(itemKey) ?? false;

        return (
          <label
            key={index}
            className={`flex items-center justify-between gap-2 px-2.5 py-2 rounded-[10px] border transition-all cursor-pointer select-none ${
              isChecked
                ? "bg-[#FFF8F3] border-[#FADAC1] text-[#EA6A1F]"
                : "bg-transparent border-transparent hover:bg-[#FAF8F5] text-[#4B5563]"
            }`}
          >
            <span className="flex items-center gap-2 min-w-0">
              <Checkbox
                size="small"
                sx={{
                  p: 0,
                  color: "#CBD5E1",
                  "&.Mui-checked": { color: "#EA6A1F" },
                }}
                name={itemKey}
                checked={isChecked}
                onChange={(e, val) => onChangeValue(val, e.target.name)}
              />
              <span
                className={`text-[13.5px] truncate ${
                  isChecked
                    ? "font-bold text-[#1E2430]"
                    : "font-semibold text-[#4B5563]"
                }`}
              >
                {typeFilter === "capacity"
                  ? `${item.name} ${dictionary?.person ?? ""}`
                  : item.name}
              </span>
            </span>

            <span
              className={`px-2 py-0.5 rounded-full text-[11px] font-bold shrink-0 ${
                isChecked
                  ? "bg-[#EA6A1F] text-white"
                  : "bg-[#F3F4F6] text-[#6B7280]"
              }`}
            >
              {item.total}
            </span>
          </label>
        );
      })}
    </div>
  );
};

export default SidebarFilter;
