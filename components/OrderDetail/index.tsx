"use client";

import { getDictionary } from "@/get-dictionary";
import { getOrderDetail, resetOrderDetail } from "@/redux/slice/payment";
import { RootState } from "@/redux/store";
import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import ArrowBackIosIcon from "@mui/icons-material/ArrowBackIos";
import { Skeleton } from "@mui/material";
import { useRouter } from "next/navigation";
import NoData from "../../public/images/no-data.png";

function OrderDetailSkeleton() {
  return (
    <div className="xs:m-6 1xl:m-0 p-6 bg-white rounded-[var(--radius-card)]">
      {/* Back */}
      <div className="w-fit flex items-center">
        <Skeleton variant="text" width={70} height={24} />
      </div>

      {/* Title Order */}
      <div className="mb-8 flex justify-center">
        <div className="flex flex-col items-center">
          <Skeleton variant="text" width={200} height={38} />
          <Skeleton variant="text" width={100} height={22} />
        </div>
      </div>

      {/* Info Order */}
      <div className="mt-4 flex lx:flex-row xs:flex-col lx:justify-between gap-6">
        <div className="flex xs:justify-between sm:justify-start items-center gap-8">
          <Skeleton
            variant="rounded"
            className="xs:w-[100px] sm:w-[140px] xs:h-[90px] sm:h-[135px]"
            width={140}
            height={110}
          />
          <div className="flex flex-col gap-2">
            <Skeleton variant="text" width={180} height={32} />
            <Skeleton variant="text" width={80} height={24} />
          </div>
        </div>

        {/* Pick-up and Drop-off */}
        <div className="flex xs:flex-col md:flex-row xs:justify-start md:justify-between lx:justify-start md:items-center xs:gap-8 md:gap-20">
          <div className="flex flex-col">
            <Skeleton variant="text" width={100} height={28} />
            <div className="flex xs:justify-between sm:justify-start xs:gap-14 sm:gap-16 mt-4">
              <div>
                <Skeleton variant="text" width={80} height={24} />
                <Skeleton variant="text" width={110} height={24} />
              </div>
              <div>
                <Skeleton variant="text" width={60} height={24} />
                <Skeleton variant="text" width={100} height={24} />
              </div>
            </div>
          </div>

          <div className="w-[1px] h-full bg-[#00000026]" />

          <div className="flex flex-col">
            <Skeleton variant="text" width={100} height={28} />
            <div className="flex xs:justify-between sm:justify-start xs:gap-14 sm:gap-16 mt-4">
              <div>
                <Skeleton variant="text" width={80} height={24} />
                <Skeleton variant="text" width={110} height={24} />
              </div>
              <div>
                <Skeleton variant="text" width={60} height={24} />
                <Skeleton variant="text" width={100} height={24} />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="my-8 h-[1px] bg-[#00000026]" />

      {/* Billing Info */}
      <div>
        {[...Array(4)].map((_, index) => (
          <div key={index} className="mt-4 flex justify-between gap-4">
            <Skeleton variant="text" width={130} height={22} />
            <Skeleton variant="text" width={160} height={22} />
          </div>
        ))}
      </div>

      <div className="my-8 h-[1px] bg-[#00000026]" />

      {/* Price */}
      <div>
        {[...Array(5)].map((_, index) => (
          <div key={index} className="mt-4 flex justify-between gap-4">
            <Skeleton variant="text" width={130} height={22} />
            <Skeleton variant="text" width={90} height={22} />
          </div>
        ))}
      </div>

      <div className="mt-10 mb-4 flex justify-center">
        <Skeleton variant="rounded" width={140} height={44} />
      </div>
    </div>
  );
}

export default function OrderDetail({
  dictionary,
  order_id,
}: {
  dictionary: Awaited<ReturnType<typeof getDictionary>>;
  order_id: string;
}) {
  const dispatch = useDispatch();
  const router = useRouter();
  const { orderDetail, isLoadingOrderDetail } = useSelector(
    (state: RootState) => state.payment,
  );
  const [isInitialLoading, setIsInitialLoading] = useState(true);

  useEffect(() => {
    dispatch(getOrderDetail(order_id));
    setIsInitialLoading(false);

    return () => {
      dispatch(resetOrderDetail());
    };
  }, [order_id, dispatch]);

  const isLoading = isInitialLoading || isLoadingOrderDetail;

  return (
    <div className="max-w-[1312px] mx-auto py-[32px]">
      {isLoading ? (
        <OrderDetailSkeleton />
      ) : orderDetail ? (
        <div className="xs:m-6 1xl:m-0 p-6 app-card">
          {/* Back */}
          <div
            className="w-fit flex items-center cursor-pointer"
            onClick={() => router.back()}
          >
            <ArrowBackIosIcon sx={{ fontSize: "15px" }} />
            <p className="app-text">{dictionary.orders.back}</p>
          </div>

          {/* Title Order */}
          <div className="mb-8 flex justify-center">
            <div className="flex flex-col items-center">
              <p className="app-title font-semibold uppercase">
                {dictionary.orders.orderDetail}
              </p>
              <p className="mt-1 app-subtitle">
                ID: #{orderDetail?.id}
              </p>
            </div>
          </div>

          {/* Info Order */}
          {orderDetail?.items.map((item, index) => (
            <div
              key={`${item.id}-${index}`}
              className="mt-4 flex lx:flex-row xs:flex-col lx:justify-between"
            >
              <div className="flex xs:justify-between sm:justify-start items-center gap-8">
                <img
                  className="xs:w-[100px] sm:w-[140px] xs:h-[90px] sm:h-[135px] object-contain"
                  src={item.thumbnail}
                  alt=""
                />
                <div className="flex flex-col">
                  <p className="app-heading font-bold">
                    {item.name}
                  </p>
                  <p className="app-text font-semibold">
                    ${item.sale_price ? item.sale_price : item.price}
                  </p>
                </div>
              </div>

              {/* Pick-up and Drop-off */}
              <div className="flex xs:flex-col md:flex-row xs:justify-start md:justify-between lx:justify-start md:items-center xs:gap-8 md:gap-20">
                <div className="flex flex-col">
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 flex justify-center items-center bg-[var(--color-primary-soft)] rounded-[50%]">
                      <div className="w-2 h-2 bg-[var(--color-primary)] rounded-[50%]"></div>
                    </div>
                    <p className="app-text font-semibold">
                      {dictionary.orders.pickUp}
                    </p>
                  </div>
                  <div className="flex xs:justify-between sm:justify-start xs:gap-14 sm:gap-16">
                    <div className="mt-3">
                      <p className="app-text-sm font-semibold">
                        {dictionary.orders.location}
                      </p>
                      <p className="mt-1 app-text-sm">
                        {item.pickup_location}
                      </p>
                    </div>
                    <div className="mt-3">
                      <p className="app-text-sm font-semibold">
                        {dictionary.orders.date}
                      </p>
                      <p className="mt-1 app-text-sm">
                        {item.pickup_date}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="w-[1px] h-full bg-[#00000026]"></div>

                <div className="flex flex-col">
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 flex justify-center items-center bg-[var(--color-secondary-soft)] rounded-[50%]">
                      <div className="w-2 h-2 bg-[var(--color-primary-hover)] rounded-[50%]"></div>
                    </div>
                    <p className="app-text font-semibold">
                      {dictionary.orders.dropOff}
                    </p>
                  </div>

                  <div className="flex xs:justify-between sm:justify-start xs:gap-14 sm:gap-16">
                    <div className="mt-3">
                      <p className="app-text-sm font-semibold">
                        {dictionary.orders.location}
                      </p>
                      <p className="mt-1 app-text-sm">
                        {item.dropoff_location}
                      </p>
                    </div>
                    <div className="mt-3">
                      <p className="app-text-sm font-semibold">
                        {dictionary.orders.date}
                      </p>
                      <p className="mt-1 app-text-sm">
                        {item.dropoff_date}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}

          <div className="my-8 app-divider"></div>

          {/* Billing Info */}
          <div>
            <div className="mt-3 flex justify-between gap-4">
              <p className="app-text font-medium">
                {dictionary.orders.customerName}:
              </p>
              <p className="app-text">
                {orderDetail?.customer_name}
              </p>
            </div>
            <div className="mt-3 flex justify-between gap-4">
              <p className="app-text font-medium">
                {dictionary.orders.phoneNumber}:
              </p>
              <p className="app-text">
                {orderDetail?.phone_number}
              </p>
            </div>
            <div className="mt-3 flex justify-between gap-4">
              <p className="app-text font-medium">
                {dictionary.orders.address}:
              </p>
              <p className="app-text">
                {orderDetail?.address}
              </p>
            </div>
            <div className="mt-3 flex justify-between gap-4">
              <p className="app-text font-medium">
                {dictionary.orders.townCity}:
              </p>
              <p className="app-text">
                {orderDetail?.city}
              </p>
            </div>
          </div>

          <div className="my-8 app-divider"></div>

          {/* Price */}
          <div>
            <div className="mt-3 flex justify-between gap-4">
              <p className="app-text font-medium">
                {dictionary.orders.paymentMethod}:
              </p>
              <p className="app-text">
                {orderDetail?.payment_method_name}
              </p>
            </div>
            <div className="mt-3 flex justify-between gap-4">
              <p className="app-text font-medium">
                {dictionary.orders.subtotal}:
              </p>
              <p className="app-text">
                ${orderDetail?.subtotal}
              </p>
            </div>
            <div className="mt-3 flex justify-between gap-4">
              <p className="app-text font-medium">
                {dictionary.orders.tax}:
              </p>
              <p className="app-text">
                ${orderDetail?.tax}
              </p>
            </div>
            <div className="mt-3 flex justify-between gap-4">
              <p className="app-text font-medium">
                {dictionary.orders.coupon}:
              </p>
              <p className="app-text">
                ${orderDetail?.coupon_discount}
              </p>
            </div>
            <div className="mt-4 flex justify-between gap-4">
              <p className="app-total font-bold">
                {dictionary.orders.totalPrice}:
              </p>
              <p className="app-total font-bold">
                ${orderDetail?.total}
              </p>
            </div>
          </div>

          <div className="mt-8 mb-4 flex justify-center">
            <button className="w-[140px] app-btn-primary px-[20px] py-[10px] uppercase">
              {dictionary.orders.download}
            </button>
          </div>
        </div>
      ) : (
        <div className="my-[64px] max-w-[375px] mx-auto">
          <div className="flex justify-center">
            <img src={NoData.src} alt="no-data" />
          </div>
          <p className="mt-8 text-center text-[16px] font-semibold">
            {dictionary.common.noData}
          </p>
        </div>
      )}
    </div>
  );
}
