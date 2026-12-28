/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useEffect, useState } from "react";
import { Rating } from "@mui/material";
import LocalOfferOutlinedIcon from "@mui/icons-material/LocalOfferOutlined";
import ShieldOutlinedIcon from "@mui/icons-material/ShieldOutlined";
import CalendarMonthOutlinedIcon from "@mui/icons-material/CalendarMonthOutlined";
import ReceiptLongOutlinedIcon from "@mui/icons-material/ReceiptLongOutlined";
import LocalFireDepartmentIcon from "@mui/icons-material/LocalFireDepartment";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import KeyboardArrowUpIcon from "@mui/icons-material/KeyboardArrowUp";
import { getDictionary } from "@/get-dictionary";
import { useDispatch, useSelector } from "react-redux";
import { getOrdersSummary } from "@/redux/slice/payment";
import { RootState } from "@/redux/store";
import dayjs from "dayjs";
import { getCookie } from "cookies-next";
import Notify from "../Notify";
import { customFetch } from "@/services/http";

export default function RentalSummary({
  dictionary,
  cars_id,
  watch,
  addonIds = [],
  usePoints = 0,
  handleChangeCarPrice,
  handleChangeTotalPrice,
  handleChangeSubtotal,
  handleChangeCoupons,
  handleChangeSaleCarPrice,
}: {
  dictionary: Awaited<ReturnType<typeof getDictionary>>;
  cars_id: string;
  watch: any;
  addonIds?: number[];
  usePoints?: number;
  handleChangeCarPrice: (value: number) => void;
  handleChangeSubtotal: (value: number) => void;
  handleChangeTotalPrice: (value: number) => void;
  handleChangeCoupons: (value: string) => void;
  handleChangeSaleCarPrice: (value: number) => void;
}) {
  const dispatch = useDispatch();
  const { ordersSummary, errorRentalSummary } = useSelector(
    (state: RootState) => state.payment,
  );
  const [valueCoupons, setValueCoupons] = useState<string>("");
  const [promoCode, setPromoCode] = useState<string>("");
  const [applyingCoupon, setApplyingCoupon] = useState<boolean>(false);
  const [showDailyBreakdown, setShowDailyBreakdown] = useState<boolean>(false);

  const today = new Date();

  const accessToken = getCookie("access_token");
  const locale = getCookie("locale");
  const isEn = locale === "en";

  useEffect(() => {
    if (errorRentalSummary?.error_id) {
      Notify({ message: errorRentalSummary.message, type: "error" });
    }
  }, [errorRentalSummary]);

  useEffect(() => {
    handleChangeSubtotal(ordersSummary.subtotal);
    handleChangeTotalPrice(ordersSummary.total);
    handleChangeCarPrice(ordersSummary.items[0].price);
    handleChangeSaleCarPrice(ordersSummary.items[0].sale_price);
  }, [ordersSummary]);

  useEffect(() => {
    if (promoCode) {
      handleChangeCoupons(promoCode);
    }
  }, [promoCode]);

  const addonIdsKey = addonIds.join(",");

  useEffect(() => {
    if (accessToken) {
      dispatch(
        getOrdersSummary({
          items: [
            {
              id: cars_id,
              pickup_date: watch("pickup_date")
                ? dayjs(watch("pickup_date")).format("MM/DD/YYYY")
                : dayjs(today).format("MM/DD/YYYY"),
              dropoff_date: watch("dropoff_date")
                ? dayjs(watch("dropoff_date")).format("MM/DD/YYYY")
                : dayjs(today).format("MM/DD/YYYY"),
            },
          ],
          ...(promoCode ? { coupon_code: promoCode } : {}),
          ...(addonIds.length > 0 ? { addon_ids: addonIds } : {}),
          ...(usePoints > 0 ? { use_points: usePoints } : {}),
        }),
      );
    }
  }, [watch("pickup_date"), watch("dropoff_date"), addonIdsKey, usePoints]);

  const handleSubmitCoupons = async () => {
    if (!valueCoupons.trim() || applyingCoupon) return;
    setApplyingCoupon(true);
    try {
      const dataSummary = await customFetch<{ message: string }>(
        "/v1/orders/preview",
        {
          method: "POST",
          headers: { Authorization: `Bearer ${accessToken}` },
          lang: isEn ? "en" : "vi",
          body: {
            items: [
              {
                id: cars_id,
                pickup_date: dayjs(watch("pickup_date")).format("MM/DD/YYYY"),
                dropoff_date: dayjs(watch("dropoff_date")).format("MM/DD/YYYY"),
              },
            ],
            coupon_code: valueCoupons.trim(),
            ...(addonIds.length > 0 ? { addon_ids: addonIds } : {}),
            ...(usePoints > 0 ? { use_points: usePoints } : {}),
          },
        },
      );

      if (dataSummary.message === "Success") {
        setPromoCode(valueCoupons.trim());
        dispatch(
          getOrdersSummary({
            items: [
              {
                id: cars_id,
                pickup_date: dayjs(watch("pickup_date")).format("MM/DD/YYYY"),
                dropoff_date: dayjs(watch("dropoff_date")).format("MM/DD/YYYY"),
              },
            ],
            coupon_code: valueCoupons.trim(),
            ...(addonIds.length > 0 ? { addon_ids: addonIds } : {}),
            ...(usePoints > 0 ? { use_points: usePoints } : {}),
          }),
        );
        Notify({ message: dictionary.payment.messageCoupon, type: "success" });
      } else {
        Notify({ message: dataSummary.message, type: "error" });
      }
    } finally {
      setApplyingCoupon(false);
    }
  };

  const pickupDate = watch("pickup_date");
  const dropoffDate = watch("dropoff_date");
  const rentalDays =
    pickupDate && dropoffDate && dayjs(pickupDate).isValid() && dayjs(dropoffDate).isValid()
      ? Math.max(1, dayjs(dropoffDate).startOf("day").diff(dayjs(pickupDate).startOf("day"), "day") + 1)
      : 1;

  const carItem = ordersSummary?.items?.[0];

  return (
    <div className="w-full h-fit bg-white">
      {/* Summary Header */}
      <div className="px-6 py-5 bg-gradient-to-r from-[#1E2430] to-[#2B3344] text-white">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center">
            <ReceiptLongOutlinedIcon sx={{ fontSize: "19px", color: "#EA6A1F" }} />
          </div>
          <div>
            <p className="text-[17px] font-bold leading-tight">
              {dictionary.payment.rentalSummary}
            </p>
            <p className="text-[12px] text-zinc-300 mt-0.5">
              {dictionary.payment.descriptionRentalSummary}
            </p>
          </div>
        </div>
      </div>

      <div className="p-5 sm:p-6">
        {/* Selected Car Card */}
        <div className="p-3.5 rounded-[14px] bg-[#FAF8F5] border border-[#F3EAE2] flex items-center gap-4">
          <div className="flex items-center justify-center w-[108px] sm:w-[120px] h-[76px] sm:h-[84px] rounded-[12px] bg-gradient-to-br from-[#EA6A1F] to-[#D45A14] p-2 shrink-0 shadow-xs">
            <img
              className="w-full h-full object-contain drop-shadow"
              src={carItem?.thumbnail_url || ""}
              alt={carItem?.name || "Car"}
            />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-[17px] sm:text-[19px] text-[#1E2430] font-extrabold leading-snug truncate">
              {carItem?.name || "—"}
            </p>
            <div className="mt-1 flex items-center gap-1.5 flex-wrap">
              <Rating
                sx={{ "&.MuiRating-root": { fontSize: "16px" } }}
                name="read-only"
                value={carItem?.avg_rating ?? 0}
                readOnly
              />
              <span className="text-[11.5px] text-[#6B7280] font-medium">
                440+ {dictionary.payment.reviewer}
              </span>
            </div>
            <div className="mt-1.5 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white border border-[#EFE3D7] text-[11px] font-bold text-[#0E7C84]">
              <CalendarMonthOutlinedIcon sx={{ fontSize: "13px" }} />
              <span>
                {rentalDays} {isEn ? (rentalDays > 1 ? "days" : "day") : "ngày"}
              </span>
            </div>
          </div>
        </div>

        {/* Itemized Breakdown */}
        <div className="mt-5 space-y-3 text-[14px]">
          <div className="flex items-center justify-between">
            <span className="text-[#6B7280] font-medium">
              {dictionary.payment.subtotal}
            </span>
            <span className="text-[#1E2430] font-bold">
              ${ordersSummary?.subtotal ?? 0}
            </span>
          </div>

          {(ordersSummary?.addons_total ?? 0) > 0 && (
            <div className="p-3 rounded-[12px] bg-[#FAF8F5] border border-[#F3EAE2] space-y-1.5">
              <div className="flex justify-between text-[13px] font-bold text-[#1E2430]">
                <span>
                  {isEn ? "Add-ons & Insurance" : "Phụ kiện & Bảo hiểm"}
                </span>
                <span className="text-[#EA6A1F]">
                  +${ordersSummary?.addons_total}
                </span>
              </div>
              {(ordersSummary?.addons ?? []).map((addon) => (
                <div
                  key={addon.id}
                  className="flex justify-between text-[12px] text-[#596780]"
                >
                  <span>• {addon.name}</span>
                  <span>${addon.total ?? addon.price_per_day}</span>
                </div>
              ))}
            </div>
          )}

          <div className="flex items-center justify-between">
            <span className="text-[#6B7280] font-medium">
              {dictionary.payment.tax}
            </span>
            <span className="text-[#1E2430] font-bold">
              ${ordersSummary?.tax ?? 0}
            </span>
          </div>

          {(ordersSummary?.campaign_discount ?? 0) > 0 && (
            <div className="p-3 rounded-[12px] bg-[#ECFDF5] border border-[#A7F3D0] space-y-2">
              <div className="flex items-start justify-between gap-2 text-[13px]">
                <span className="text-[#047857] font-bold flex items-center gap-1 flex-wrap">
                  <LocalFireDepartmentIcon sx={{ fontSize: "15px" }} />
                  <span>
                    {isEn ? "Campaign Discount" : "Ưu đãi chiến dịch"}
                    {(ordersSummary?.applied_campaigns?.length ?? 0) > 0
                      ? ` (${ordersSummary.applied_campaigns!
                          .map((c) => c.name)
                          .join(", ")})`
                      : ""}
                  </span>
                </span>
                <span className="text-[#047857] font-extrabold shrink-0">
                  -${Number(ordersSummary?.campaign_discount ?? 0).toLocaleString()}
                </span>
              </div>

              {(ordersSummary?.daily_breakdown?.length ?? 0) > 0 && (
                <div>
                  <button
                    type="button"
                    onClick={() => setShowDailyBreakdown((v) => !v)}
                    className="inline-flex items-center gap-1 text-[12px] font-bold text-[#0E7C84] hover:underline cursor-pointer"
                  >
                    <span>
                      {isEn
                        ? "View daily price breakdown"
                        : "Xem chi tiết giá theo từng ngày"}
                    </span>
                    {showDailyBreakdown ? (
                      <KeyboardArrowUpIcon sx={{ fontSize: "16px" }} />
                    ) : (
                      <KeyboardArrowDownIcon sx={{ fontSize: "16px" }} />
                    )}
                  </button>

                  {showDailyBreakdown && (
                    <div className="mt-2 pt-2 border-t border-[#A7F3D0] space-y-1.5 max-h-[180px] overflow-y-auto pr-1">
                      {ordersSummary.daily_breakdown!.map((row, idx) => (
                        <div
                          key={`${row.date}-${idx}`}
                          className="flex items-center justify-between gap-2 text-[11.5px]"
                        >
                          <div className="flex items-center gap-1.5 min-w-0">
                            <span className="font-mono font-semibold text-[#1E2430] shrink-0">
                              {dayjs(row.date).format("DD/MM/YYYY")}
                            </span>
                            {row.campaign_name ? (
                              <span className="px-1.5 py-0.5 rounded bg-[#FFF3EB] text-[#C85312] font-bold truncate max-w-[130px]">
                                {row.campaign_name}
                              </span>
                            ) : (
                              <span className="text-[#6B7280]">
                                {isEn ? "Standard" : "Giá thường"}
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            {row.discount_amount > 0 && (
                              <span className="text-[#9CA3AF] line-through">
                                ${row.base_price}
                              </span>
                            )}
                            <span className="font-bold text-[#047857]">
                              ${row.final_price}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {(ordersSummary?.coupons?.amount ?? 0) > 0 && (
            <div className="flex items-center justify-between">
              <span className="text-[#0E7C84] font-semibold">
                {isEn ? "Promo Discount" : "Mã giảm giá"}
                {ordersSummary?.coupons?.code
                  ? ` (${ordersSummary.coupons.code})`
                  : ""}
              </span>
              <span className="text-[#0E7C84] font-bold">
                -${ordersSummary.coupons.amount}
              </span>
            </div>
          )}

          {(ordersSummary?.points_discount ?? 0) > 0 && (
            <div className="flex items-center justify-between">
              <span className="text-[#0E7C84] font-semibold">
                {isEn ? "Loyalty Points Discount" : "Giảm từ điểm thưởng"}
              </span>
              <span className="text-[#0E7C84] font-bold">
                -${ordersSummary?.points_discount}
              </span>
            </div>
          )}
        </div>

        {/* Promo Code Input */}
        <div className="mt-5">
          <div className="flex items-center gap-2 p-1.5 rounded-[12px] bg-[#FAF8F5] border border-[#E5E7EB] focus-within:border-[#EA6A1F] focus-within:bg-white transition-colors">
            <LocalOfferOutlinedIcon
              sx={{ fontSize: "18px", color: "#9CA3AF", ml: 1 }}
            />
            <input
              type="text"
              value={valueCoupons}
              onChange={(e) => setValueCoupons(e.target.value)}
              placeholder={dictionary.payment.applyPromoCode}
              className="flex-1 min-w-0 bg-transparent text-[13px] font-medium text-[#1E2430] placeholder:text-[#9CA3AF] focus:outline-none px-1 py-1.5"
            />
            <button
              type="button"
              disabled={!valueCoupons.trim() || applyingCoupon}
              onClick={handleSubmitCoupons}
              className="px-3.5 py-2 rounded-[9px] bg-[#1E2430] hover:bg-[#EA6A1F] disabled:opacity-40 text-white text-[12.5px] font-bold transition-colors cursor-pointer shrink-0"
            >
              {dictionary.payment.applyNow}
            </button>
          </div>
        </div>

        {/* Dashed Receipt Divider */}
        <div className="my-5 border-t border-dashed border-[#E5D5C5]" />

        {/* Total Rental Price */}
        <div className="p-4 rounded-[14px] bg-[#FFF8F3] border border-[#FADAC1] flex items-center justify-between gap-3">
          <div>
            <p className="text-[15px] text-[#1E2430] font-extrabold">
              {dictionary.payment.totalRentalPrice}
            </p>
            <p className="mt-0.5 text-[11.5px] text-[#6B7280] font-medium">
              {dictionary.payment.overallPrice}
            </p>
          </div>
          <p className="text-[26px] sm:text-[30px] text-[#EA6A1F] font-extrabold leading-none shrink-0">
            ${ordersSummary?.total ?? 0}
          </p>
        </div>

        {/* Refundable Security Deposit */}
        {(ordersSummary?.deposit_amount ?? 0) > 0 && (
          <div className="mt-3.5 p-3.5 rounded-[14px] bg-[#E8F7F8] border border-[#B2E6E9] flex items-center justify-between gap-3">
            <div className="flex items-start gap-2.5">
              <ShieldOutlinedIcon
                sx={{ fontSize: "19px", color: "#0E7C84", mt: "1px" }}
              />
              <div>
                <p className="text-[13.5px] font-bold text-[#0E7C84]">
                  {isEn ? "Security Deposit" : "Tiền đặt cọc bảo đảm"}
                </p>
                <p className="text-[11.5px] text-[#3A7D82] mt-0.5 leading-snug">
                  {isEn
                    ? "Refundable after returning the vehicle in good condition"
                    : "Hoàn lại sau khi trả xe và quyết toán phụ phí (nếu có)"}
                </p>
              </div>
            </div>
            <p className="text-[18px] font-extrabold text-[#0E7C84] shrink-0">
              ${Number(ordersSummary?.deposit_amount ?? 0).toLocaleString()}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
