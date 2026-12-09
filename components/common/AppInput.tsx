"use client";

import React from "react";
import { SxProps, TextField, TextFieldProps, Theme } from "@mui/material";

export const appInputSx: SxProps<Theme> = {
  "& .MuiOutlinedInput-root": {
    backgroundColor: "#F6F7F9",
    borderRadius: "var(--radius-input)",
    fontSize: { xs: "13px", sm: "14px" },
    color: "#1A202C",
    transition: "background-color 0.15s ease, box-shadow 0.15s ease",
    "& fieldset": {
      borderColor: "transparent",
      borderWidth: "1.5px",
      transition: "border-color 0.15s ease",
    },
    "&:hover": {
      backgroundColor: "#EFF2F7",
      "& fieldset": {
        borderColor: "#CBD5E1",
      },
    },
    "&.Mui-focused": {
      backgroundColor: "#FFFFFF",
      boxShadow: "0 0 0 3px rgba(79, 70, 229, 0.14)",
      "& fieldset": {
        borderColor: "var(--color-primary)",
        borderWidth: "1.5px",
      },
    },
    "&.Mui-error": {
      backgroundColor: "#FFF5F5",
      "& fieldset": {
        borderColor: "#ED3F3F",
      },
    },
    "&.Mui-disabled": {
      backgroundColor: "#F1F5F9",
      color: "#90A3BF",
    },
  },
  "& .MuiInputBase-input": {
    padding: "13px 16px",
    fontSize: { xs: "13px", sm: "14px" },
    fontWeight: 500,
    color: "#1A202C",
    "&::placeholder": {
      color: "#90A3BF",
      opacity: 1,
      fontWeight: 400,
    },
  },
  "& .MuiInputBase-inputMultiline": {
    padding: 0,
  },
  "& .MuiOutlinedInput-multiline": {
    padding: "13px 16px",
  },
  "& .MuiInputLabel-root": {
    fontSize: "14px",
    color: "#90A3BF",
    "&.Mui-focused": {
      color: "var(--color-primary)",
    },
  },
  "& .MuiFormHelperText-root": {
    marginLeft: "4px",
    fontSize: "12px",
  },
  "input::-webkit-outer-spin-button, input::-webkit-inner-spin-button": {
    WebkitAppearance: "none",
    margin: 0,
  },
  "input[type=number]": {
    MozAppearance: "textfield",
  },
};

export type AppInputProps = TextFieldProps & {
  fieldLabel?: string;
};

const AppInput = React.forwardRef<HTMLDivElement, AppInputProps>(
  ({ fieldLabel, required, sx, fullWidth = true, ...props }, ref) => {
    const mergedSx: SxProps<Theme> = sx
      ? [appInputSx, ...(Array.isArray(sx) ? sx : [sx])]
      : appInputSx;

    if (!fieldLabel) {
      return (
        <TextField
          ref={ref}
          variant="outlined"
          fullWidth={fullWidth}
          required={required}
          sx={mergedSx}
          {...props}
        />
      );
    }

    return (
      <div className={fullWidth ? "w-full" : undefined}>
        <label className="block mb-2 text-[14px] font-semibold text-[#1A202C]">
          {fieldLabel}
          {required && <span className="text-[#ED3F3F] ml-0.5">*</span>}
        </label>
        <TextField
          ref={ref}
          variant="outlined"
          fullWidth={fullWidth}
          required={required}
          sx={mergedSx}
          {...props}
        />
      </div>
    );
  },
);

AppInput.displayName = "AppInput";

export default AppInput;
