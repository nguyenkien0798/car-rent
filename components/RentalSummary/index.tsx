/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useEffect, useState } from "react";
import { Rating, TextField } from "@mui/material";
import { getDictionary } from "@/get-dictionary";
import { useDispatch, useSelector } from "react-redux";
import { getOrdersSummary } from "@/redux/slice/payment";
import { RootState } from "@/redux/store";
import dayjs from "dayjs";
import { getCookie } from "cookies-next";
import Notify from "../Notify";
import { customFetch } from "@/services/http";

const styleInput = {
  "& .MuiInputBase-input": {
    fontSize: { xs: "12px", sm: "14px" },
    paddingLeft: "32px",
    paddingRight: "32px",
    paddingTop: "16px",
    paddingBottom: "16px",
    "&::placeholder": {
      color: "#90A3BF",
      opacity: 1,
      fontSize: "14px",
      lineHeight: "21px",
      fontWeight: "500",
    },
  },
  "& .MuiInputBase-root": {
    borderRadius: "var(--radius-input) !important",
    "&::before": {
      borderBottom: "0px !important",
    },
  },
};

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

  const today = new Date();

  const accessToken = getCookie("access_token");
  const locale = getCookie("locale");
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
    const dataSummary = await customFetch<{ message: string }>(
      "/v1/orders/preview",
      {
        method: "POST",
        headers: { Authorization: `Bearer ${accessToken}` },
        lang: locale === "en" ? "en" : "vi",
        body: {
          items: [
            {
              id: cars_id,
              pickup_date: dayjs(watch("pickup_date")).format("MM/DD/YYYY"),
              dropoff_date: dayjs(watch("dropoff_date")).format("MM/DD/YYYY"),
            },
          ],
          coupon_code: valueCoupons,
          ...(addonIds.length > 0 ? { addon_ids: addonIds } : {}),
          ...(usePoints > 0 ? { use_points: usePoints } : {}),
        },
      },
    );

    if (dataSummary.message === "Success") {
      setPromoCode(valueCoupons);
      dispatch(
        getOrdersSummary({
          items: [
            {
              id: cars_id,
              pickup_date: dayjs(watch("pickup_date")).format("MM/DD/YYYY"),
              dropoff_date: dayjs(watch("dropoff_date")).format("MM/DD/YYYY"),
            },
          ],
          coupon_code: valueCoupons,
          ...(addonIds.length > 0 ? { addon_ids: addonIds } : {}),
          ...(usePoints > 0 ? { use_points: usePoints } : {}),
        }),
      );
      Notify({ message: dictionary.payment.messageCoupon, type: "success" });
    } else {
      Notify({ message: dataSummary.message, type: "error" });
    }
  };

  return (
    <div className="w-full h-fit bg-white rounded-[var(--radius-card)]">
      <div className="p-6">
        <p className="sm:text-[20px] xs:text-[16px] text-[#1A202C] font-bold xs:leading-[24px] sm:leading-[30px] tracking-[-3%]">
          {dictionary.payment.rentalSummary}
        </p>
        <p className="mt-1 xs:text-[12px] sm:text-[14px] text-[#90A3BF] font-medium xs:leading-[19px] sm:leading-[21px] tracking-[-2%]">
          {dictionary.payment.descriptionRentalSummary}
        </p>

        <div className="mt-[32px] flex items-center gap-4">
          <div
            className="flex items-center justify-center xs:w-[116px] sm:w-[132px] xs:h-[80px] sm:h-[108px] rounded-[var(--radius-inner)] bg-gradient-to-br from-[var(--color-primary)] to-[var(--color-primary-hover)] p-2"
          >
            <img
              className=""
              src={ordersSummary?.items[0]?.thumbnail_url || ""}
              alt=""
            />
          </div>
          <div>
            <p className="xs:text-[20px] sm:text-[32px] text-[#1A202C] font-bold xs:leading-[28px] sm:leading-[48px]">
              {ordersSummary?.items[0]?.name}
            </p>
            <div className="xs:mt-2 sm:mt-0 flex xs:flex-col sm:flex-row items-center gap-1">
              <div className="w-full text-left">
                <Rating
                  sx={{
                    "&.MuiRating-root": {
                      fontSize: { sm: "24px", xs: "18px" },
                    },
                  }}
                  name="read-only"
                  value={ordersSummary?.items[0]?.avg_rating}
                  readOnly
                />
              </div>
              <div className="text-left w-full">
                <p className="xs:text-[12px] sm:text-[14px] text-[#596780] font-medium xs:leading-[15px] sm:leading-[21px]">
                  440+ {dictionary.payment.reviewer}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="my-8 border-[1px] border-solid border-[var(--color-border-accent-soft)]"></div>

        <div className="flex justify-between">
          <p className="xs:text-[12px] sm:text-[16px] text-[#90A3BF] font-medium xs:leading-[15px] sm:leading-[24px]">
            {dictionary.payment.subtotal}
          </p>
          <p className="text-[16px] text-[#1A202C] font-semibold leading-[24px]">
            ${ordersSummary?.subtotal}
          </p>
        </div>

        {(ordersSummary?.addons_total ?? 0) > 0 && (
          <div className="mt-4 p-3 rounded-[var(--radius-inner)] bg-[#FAF8F5] border border-[#F3EAE2] space-y-1.5">
            <div className="flex justify-between text-[13px] font-semibold text-[#2B2D33]">
              <span>
                {locale === "en" ? "Add-ons & Insurance" : "Phụ kiện & Bảo hiểm"}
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
                <span>{addon.name}</span>
                <span>
                  ${addon.total ?? addon.price_per_day}
                </span>
              </div>
            ))}
          </div>
        )}

        <div className="mt-[24px] flex justify-between">
          <p className="xs:text-[12px] sm:text-[16px] text-[#90A3BF] font-medium xs:leading-[15px] sm:leading-[24px]">
            {dictionary.payment.tax}
          </p>
          <p className="text-[16px] text-[#1A202C] font-semibold leading-[24px]">
            ${ordersSummary?.tax}
          </p>
        </div>

        {(ordersSummary?.points_discount ?? 0) > 0 && (
          <div className="mt-4 flex justify-between">
            <p className="xs:text-[12px] sm:text-[15px] text-[#139BA4] font-semibold">
              {locale === "en" ? "Loyalty Points Discount" : "Giảm từ điểm thưởng"}
            </p>
            <p className="text-[15px] text-[#139BA4] font-bold">
              -${ordersSummary?.points_discount}
            </p>
          </div>
        )}

        {/* Promo code */}
        <div className="mt-[32px]">
          <TextField
            sx={styleInput}
            value={valueCoupons}
            fullWidth
            type="text"
            variant="filled"
            placeholder={dictionary.payment.applyPromoCode}
            InputProps={{
              endAdornment: (
                <p
                  className="w-[142px] text-center xs:text-[12px] sm:text-[16px] text-[#1A202C] font-semibold xs:leading-[15px] sm:leading-[24px] cursor-pointer"
                  onClick={handleSubmitCoupons}
                >
                  {dictionary.payment.applyNow}
                </p>
              ),
            }}
            onChange={(e) => setValueCoupons(e.target.value)}
          />
        </div>

        <div className="mt-[32px] flex items-center justify-between">
          <div className="xs:max-w-[140px] xm:max-w-[284px]">
            <p className="xs:text-[16px] sm:text-[20px] text-[#1A202C] font-bold xs:leading-[24px] sm:leading-[30px]">
              {dictionary.payment.totalRentalPrice}
            </p>
            <p className="mt-1 xs:text-[12px] sm:text-[14px] text-[#90A3BF] font-medium xs:leading-[15px] sm:leading-[21px]">
              {dictionary.payment.overallPrice}
            </p>
          </div>
          <div>
            <p className="xs:text-[20px] sm:text-[32px] text-[#1A202C] font-bold xs:leading-[30px] sm:leading-[40px]">
              ${ordersSummary?.total}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
