"use client";

import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  IconButton,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import CompareArrowsIcon from "@mui/icons-material/CompareArrows";
import Link from "next/link";
import { RootState } from "@/redux/store";
import { clearCompareCars, removeCompareCar } from "@/redux/slice/product";
import { getDictionary } from "@/get-dictionary";
import { Locale } from "@/i18n-config";

export default function CompareBar({
  dictionary,
  lang,
}: {
  dictionary: Awaited<ReturnType<typeof getDictionary>>["common"];
  lang: Locale;
}) {
  const dispatch = useDispatch();
  const { compareCars } = useSelector((state: RootState) => state.product);
  const [openModal, setOpenModal] = useState(false);

  if (!compareCars || compareCars.length === 0) {
    return null;
  }

  const isVi = lang === "vi";

  return (
    <>
      {/* Floating Bottom Bar */}
      <div className="no-print fixed bottom-4 left-1/2 -translate-x-1/2 z-40 w-[94%] max-w-[820px] bg-white rounded-[18px] shadow-[0_16px_44px_-12px_rgba(30,36,48,0.28)] border border-[#F3E5D8] px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 flex-wrap">
          <span className="inline-flex items-center gap-1.5 text-[13px] font-bold text-[#2B2D33]">
            <CompareArrowsIcon sx={{ fontSize: "18px", color: "#139BA4" }} />
            <span>
              {isVi ? "So sánh" : "Compare"} ({compareCars.length}/3)
            </span>
          </span>

          <div className="flex items-center gap-2 flex-wrap">
            {compareCars.map((car) => (
              <div
                key={car.id}
                className="flex items-center gap-1.5 pl-1.5 pr-2 py-1 bg-[#FAF8F5] border border-[#EFE3D7] rounded-full"
              >
                <img
                  src={car.thumbnail_url}
                  alt={car.name}
                  className="w-7 h-5 object-contain rounded"
                />
                <span className="text-[12px] font-semibold text-[#2B2D33] max-w-[90px] truncate">
                  {car.name}
                </span>
                <button
                  type="button"
                  onClick={() => dispatch(removeCompareCar(car.id))}
                  aria-label={`Remove ${car.name}`}
                  className="text-[#9CA3AF] hover:text-red-500 flex items-center cursor-pointer"
                >
                  <CloseIcon sx={{ fontSize: "14px" }} />
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2 ml-auto">
          <button
            type="button"
            onClick={() => dispatch(clearCompareCars())}
            className="px-3 py-1.5 text-[12px] font-semibold text-[#6B7280] hover:text-red-600 cursor-pointer"
          >
            {isVi ? "Xóa hết" : "Clear"}
          </button>
          <button
            type="button"
            disabled={compareCars.length < 2}
            onClick={() => setOpenModal(true)}
            className="h-[34px] inline-flex items-center justify-center px-4 text-[13px] font-semibold text-white bg-[#139BA4] hover:bg-[#0E7F87] rounded-[10px] disabled:opacity-50 transition-colors cursor-pointer"
          >
            {isVi ? "So sánh ngay" : "Compare Now"}
          </button>
        </div>
      </div>

      {/* Side-by-Side Comparison Modal */}
      <Dialog
        open={openModal}
        onClose={() => setOpenModal(false)}
        maxWidth="md"
        fullWidth
        PaperProps={{ sx: { borderRadius: "20px" } }}
      >
        <DialogTitle className="flex items-center justify-between border-b border-zinc-100">
          <span className="text-[18px] font-extrabold text-[#2B2D33]">
            {isVi ? "So sánh xe" : "Compare Cars"}
          </span>
          <IconButton onClick={() => setOpenModal(false)} size="small">
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent sx={{ p: 3 }}>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[540px] border-collapse">
              <thead>
                <tr>
                  <th className="w-[140px] p-3 text-left text-[12px] font-semibold text-[#9CA3AF] uppercase" />
                  {compareCars.map((car) => (
                    <th key={car.id} className="p-3 text-center align-top">
                      <div className="p-3 bg-[#FAF8F5] rounded-[14px] border border-[#F3EAE2]">
                        <img
                          src={car.thumbnail_url}
                          alt={car.name}
                          className="h-[88px] w-full object-contain mx-auto"
                        />
                        <p className="mt-2 text-[15px] font-bold text-[#2B2D33] truncate">
                          {car.name}
                        </p>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 text-[14px]">
                <tr>
                  <td className="p-3 font-semibold text-[#6B7280]">
                    {dictionary.price}
                  </td>
                  {compareCars.map((car) => (
                    <td
                      key={car.id}
                      className="p-3 text-center font-extrabold text-[#EA6A1F]"
                    >
                      ${car.sale_price > 0 ? car.sale_price : car.price} /{" "}
                      <span className="text-[12px] font-medium text-[#6B7280]">
                        {dictionary.day}
                      </span>
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-3 font-semibold text-[#6B7280]">
                    {dictionary.brand}
                  </td>
                  {compareCars.map((car) => (
                    <td
                      key={car.id}
                      className="p-3 text-center font-semibold text-[#2B2D33]"
                    >
                      {car.brand || "-"}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-3 font-semibold text-[#6B7280]">
                    {dictionary.typeCar}
                  </td>
                  {compareCars.map((car) => (
                    <td
                      key={car.id}
                      className="p-3 text-center font-semibold text-[#2B2D33]"
                    >
                      {car.type}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-3 font-semibold text-[#6B7280]">
                    {dictionary.capacity}
                  </td>
                  {compareCars.map((car) => (
                    <td
                      key={car.id}
                      className="p-3 text-center font-semibold text-[#2B2D33]"
                    >
                      {car.capacity} {dictionary.person}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-3 font-semibold text-[#6B7280]">
                    {dictionary.steering}
                  </td>
                  {compareCars.map((car) => (
                    <td
                      key={car.id}
                      className="p-3 text-center font-semibold text-[#2B2D33]"
                    >
                      {car.steering}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-3 font-semibold text-[#6B7280]">
                    {dictionary.gasoline}
                  </td>
                  {compareCars.map((car) => (
                    <td
                      key={car.id}
                      className="p-3 text-center font-semibold text-[#2B2D33]"
                    >
                      {car.gasoline}L
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-3" />
                  {compareCars.map((car) => (
                    <td key={car.id} className="p-3 text-center">
                      <Link
                        href={`/${lang}/cars/${car.id}`}
                        onClick={() => setOpenModal(false)}
                        className="app-btn-primary px-4"
                      >
                        {dictionary.rentalNow}
                      </Link>
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
