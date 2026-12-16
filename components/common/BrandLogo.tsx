import React from "react";

interface BrandLogoProps {
  className?: string;
}

export default function BrandLogo({ className = "" }: BrandLogoProps) {
  return (
    <span
      className={`inline-flex items-center gap-2.5 select-none ${className}`}
      aria-label="RentGo"
    >
      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#EA6A1F] to-[#F58238] shadow-md shadow-orange-500/25">
        <svg
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          {/* Sleek car silhouette + motion streak */}
          <path
            d="M3 14.5H5.5M3.5 11.5H6.5"
            stroke="#FFEDD5"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <path
            d="M7.5 15L9.3 9.8C9.7 8.7 10.7 8 11.9 8H16.6C17.8 8 18.8 8.7 19.2 9.8L21 15"
            stroke="white"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M6.8 14.8H21.2V17.4C21.2 17.95 20.75 18.4 20.2 18.4H18.8C18.25 18.4 17.8 17.95 17.8 17.4V16.8H10.2V17.4C10.2 17.95 9.75 18.4 9.2 18.4H7.8C7.25 18.4 6.8 17.95 6.8 17.4V14.8Z"
            fill="white"
          />
          <circle cx="10.2" cy="13.2" r="1" fill="#139BA4" />
          <circle cx="18" cy="13.2" r="1" fill="#139BA4" />
        </svg>
      </span>
      <span className="text-[24px] sm:text-[26px] font-extrabold tracking-tight text-[#2B2D33] leading-none">
        Rent<span className="text-[#EA6A1F]">Go</span>
      </span>
    </span>
  );
}
