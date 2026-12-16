"use client";

import React from "react";
import ScrollToTop from "react-scroll-up";
import KeyboardArrowUpIcon from "@mui/icons-material/KeyboardArrowUp";

export default function ScrollToTopButton() {
  return (
    <ScrollToTop
      showUnder={160}
      style={{
        position: "fixed",
        bottom: 24,
        right: 20,
        zIndex: 40,
        cursor: "pointer",
      }}
    >
      <div className="no-print w-12 h-12 rounded-full bg-white hover:bg-[#FFF3EB] border border-[#F3E5D8] text-[#EA6A1F] shadow-md flex items-center justify-center transition-all hover:scale-105">
        <KeyboardArrowUpIcon sx={{ fontSize: "26px" }} />
      </div>
    </ScrollToTop>
  );
}