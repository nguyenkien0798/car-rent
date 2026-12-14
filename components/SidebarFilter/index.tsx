"use client";

import React from "react";
import FormGroup from "@mui/material/FormGroup";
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
  isSearchFilter,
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
    <div className="">
      <FormGroup>
        {list?.map((item, index) => {
          const itemKey =
            typeFilter === "type" && item.id !== undefined
              ? item.id.toString()
              : item.name.toString();
          const isChecked = checked?.includes(itemKey) ?? false;

          return (
            <div
              key={index}
              className={`${index === 0 ? "h-[24px] flex items-center" : "xs:mt-[14px] mh:mt-[18px] h-[24px] flex items-center"}`}
            >
              <Checkbox
                sx={{
                  width: "24px",
                  height: "24px",
                  mr: "8px",
                }}
                name={itemKey}
                checked={isChecked}
                onChange={(e, val) => onChangeValue(val, e.target.name)}
              />
              <p
                className={`${isSearchFilter ? "xs:text-[13px] sm:text-[14px]" : "xs:text-[14px] sm:text-[15px]"} mr-1 text-[#596780] font-semibold leading-[24px]`}
              >
                {typeFilter === "capacity"
                  ? `${item.name} ${dictionary?.person ?? ""}`
                  : item.name}
              </p>
              <p
                className={`${isSearchFilter ? "xs:text-[13px] sm:text-[14px] text-[#90A3BF]" : "text-[14px] text-[#90A3BF]"}`}
              >{`(${item.total})`}</p>
            </div>
          );
        })}
      </FormGroup>
    </div>
  );
};

export default SidebarFilter;
