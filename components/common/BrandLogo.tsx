import React from "react";

interface BrandLogoProps {
  className?: string;
}

export default function BrandLogo({ className = "" }: BrandLogoProps) {
  return (
    <span
      className={`inline-flex items-center gap-2 select-none ${className}`}
      aria-label="DriveX"
    >
      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[var(--color-primary)] to-[var(--color-primary-accent)] shadow-md shadow-teal-600/20">
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <path
            d="M4 15.5L6.2 9.8C6.65 8.65 7.75 7.9 8.98 7.9H15.02C16.25 7.9 17.35 8.65 17.8 9.8L20 15.5"
            stroke="white"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M3 15.5H21V18.2C21 18.75 20.55 19.2 20 19.2H18.2C17.65 19.2 17.2 18.75 17.2 18.2V17.4H6.8V18.2C6.8 18.75 6.35 19.2 5.8 19.2H4C3.45 19.2 3 18.75 3 18.2V15.5Z"
            fill="white"
          />
          <circle cx="7.2" cy="13.5" r="1.1" fill="#CCFBF1" />
          <circle cx="16.8" cy="13.5" r="1.1" fill="#CCFBF1" />
        </svg>
      </span>
      <span className="text-[24px] sm:text-[28px] font-extrabold tracking-tight bg-gradient-to-r from-[var(--color-primary)] to-[var(--color-primary-accent)] bg-clip-text text-transparent leading-none">
        DRIVE<span className="text-[var(--color-primary-accent)]">X</span>
      </span>
    </span>
  );
}
