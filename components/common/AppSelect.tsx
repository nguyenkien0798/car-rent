"use client";

import React from "react";
import { MenuItem, SxProps, TextField, TextFieldProps, Theme } from "@mui/material";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import { appInputSx } from "./AppInput";

export interface SelectOption {
  value: string | number;
  label: React.ReactNode;
}

export const appMenuProps = {
  PaperProps: {
    sx: {
      mt: 0.75,
      borderRadius: "var(--radius-input)",
      boxShadow: "0 10px 30px rgba(26, 32, 44, 0.12)",
      border: "1px solid #E2E8F0",
      "& .MuiList-root": {
        padding: "6px",
      },
      "& .MuiMenuItem-root": {
        borderRadius: "var(--radius-input)",
        fontSize: "14px",
        fontWeight: 500,
        color: "#1A202C",
        padding: "10px 12px",
        "&:hover": {
          backgroundColor: "#F6F7F9",
        },
        "&.Mui-selected": {
          backgroundColor: "rgba(79, 70, 229, 0.1)",
          color: "var(--color-primary)",
          fontWeight: 600,
          "&:hover": {
            backgroundColor: "rgba(79, 70, 229, 0.16)",
          },
        },
      },
    },
  },
};

const selectIconSx: SxProps<Theme> = {
  "& .MuiSelect-icon": {
    color: "#90A3BF",
    right: "12px",
    transition: "transform 0.2s ease",
  },
  "& .MuiSelect-select": {
    paddingRight: "38px !important",
  },
};

export type AppSelectProps = Omit<TextFieldProps, "select"> & {
  fieldLabel?: string;
  options?: SelectOption[];
  placeholder?: string;
};

const AppSelect = React.forwardRef<HTMLDivElement, AppSelectProps>(
  (
    {
      fieldLabel,
      options,
      placeholder,
      required,
      sx,
      fullWidth = true,
      SelectProps,
      children,
      ...props
    },
    ref,
  ) => {
    const mergedSx: SxProps<Theme> = sx
      ? [appInputSx, selectIconSx, ...(Array.isArray(sx) ? sx : [sx])]
      : [appInputSx, selectIconSx];

    const field = (
      <TextField
        ref={ref}
        select
        variant="outlined"
        fullWidth={fullWidth}
        required={required}
        sx={mergedSx}
        SelectProps={{
          IconComponent: KeyboardArrowDownIcon,
          MenuProps: appMenuProps,
          displayEmpty: Boolean(placeholder),
          ...SelectProps,
        }}
        {...props}
      >
        {placeholder && (
          <MenuItem value="" disabled>
            <span className="text-[#90A3BF] font-normal">{placeholder}</span>
          </MenuItem>
        )}
        {options
          ? options.map((opt) => (
              <MenuItem key={String(opt.value)} value={opt.value}>
                {opt.label}
              </MenuItem>
            ))
          : children}
      </TextField>
    );

    if (!fieldLabel) {
      return field;
    }

    return (
      <div className={fullWidth ? "w-full" : undefined}>
        <label className="block mb-2 text-[14px] font-semibold text-[#1A202C]">
          {fieldLabel}
          {required && <span className="text-[#ED3F3F] ml-0.5">*</span>}
        </label>
        {field}
      </div>
    );
  },
);

AppSelect.displayName = "AppSelect";

export default AppSelect;
