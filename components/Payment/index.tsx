/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/ban-ts-comment */
"use client";

import { getDictionary } from "@/get-dictionary";
import React, { useEffect, useState } from "react";
import BillingInfo from "../BillingInfo";
import RentalSummary from "../RentalSummary";
import RentalInfo from "../RentalInfo";
import PaymentMethod from "../PaymentMethod";
import PaymentConfirm from "../PaymentConfirm";
import LocationsMap from "../LocationsMap";
import { yupResolver } from "@hookform/resolvers/yup";
import { useForm } from "react-hook-form";
import * as Yup from "yup";
import { getCookie } from "cookies-next";
import { useSelector } from "react-redux";
import { RootState } from "@/redux/store";
import Notify from "../Notify";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Locale } from "@/i18n-config";
import dayjs from "dayjs";
import {
  destroySDKScript,
  getScriptID,
  usePayPalScriptReducer,
} from "@paypal/react-paypal-js";
import {
  CreateOrderPayload,
  createOrder,
  capturePayment,
  cancelPayment,
  getAddons,
} from "@/services/api/payment";
import { CarBookedRange, getCarAvailability } from "@/services/api/carService";
import { AddonItem, PaymentInfo } from "@/types/payment";
import {
  CreateOrderData,
  OnApproveData,
} from "@paypal/paypal-js/types/components/buttons";

export default function Payment({
  dictionary,
  cars_id,
  params,
  pickup_location_id,
  pickup_date,
  dropoff_location_id,
  dropoff_date,
}: {
  dictionary: Awaited<ReturnType<typeof getDictionary>>;
  cars_id: string;
  params: Locale;
  pickup_location_id: string;
  pickup_date: string;
  dropoff_location_id: string;
  dropoff_date: string;
}) {
  const router = useRouter();
  const [paymentMethod, setPaymentMethod] = useState<number>(2);
  const [carPrice, setCarPrice] = useState<number>(0);
  const [saleCarPrice, setSaleCarPrice] = useState<number>(0);
  const [subTotal, setSubTotal] = useState<number>(0);
  const [totalPrice, setTotalPrice] = useState<number>(0);
  const [coupons, setCoupons] = useState<string>("");
  const [isLoadingButtonSubmit, setIsLoadingButtonSubmit] =
    useState<boolean>(false);
  const [bookedRanges, setBookedRanges] = useState<CarBookedRange[]>([]);
  const [addons, setAddons] = useState<AddonItem[]>([]);
  const [selectedAddonIds, setSelectedAddonIds] = useState<number[]>([]);
  const [usePoints, setUsePoints] = useState<number>(0);

  useEffect(() => {
    let cancelled = false;
    getAddons()
      .then((list) => {
        if (!cancelled) setAddons(list ?? []);
      })
      .catch(() => {
        if (!cancelled) setAddons([]);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const toggleAddon = (id: number) => {
    setSelectedAddonIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  useEffect(() => {
    if (!cars_id) return;
    let cancelled = false;
    getCarAvailability(cars_id)
      .then((res) => {
        if (!cancelled) setBookedRanges(res?.booked_ranges ?? []);
      })
      .catch(() => {
        if (!cancelled) setBookedRanges([]);
      });
    return () => {
      cancelled = true;
    };
  }, [cars_id]);

  const accessToken = getCookie("access_token");
  const locale = getCookie("locale");
  const { user } = useSelector((state: RootState) => state.auth);

  useEffect(() => {
    if (!accessToken) {
      router.back();
    }
  }, []);

  const handleChangeSaleCarPrice = (price: number) => {
    setSaleCarPrice(price);
  };

  const handleChangeCoupons = (coupons: string) => {
    setCoupons(coupons);
  };

  const handleChangeSubtotal = (total: number) => {
    setSubTotal(total);
  };

  const handleChangeTotalPrice = (price: number) => {
    setTotalPrice(price);
  };

  const handleChangePaymentMethod = (method: number) => {
    setPaymentMethod(method);
  };

  const handleChangeCarPrice = (value: number) => {
    setCarPrice(value);
  };

  const paymentInfoSchema = Yup.object()
    .shape({
      customer_name: Yup.string().required(
        dictionary.payment.thisFieldIsRequired,
      ),
      phone_number: Yup.string().required(
        dictionary.payment.thisFieldIsRequired,
      ),
      address: Yup.string().required(dictionary.payment.thisFieldIsRequired),
      city: Yup.string().required(dictionary.payment.thisFieldIsRequired),
      pickup_location_id: Yup.string().required(
        dictionary.payment.thisFieldIsRequired,
      ),
      pickup_date: Yup.string().required(
        dictionary.payment.thisFieldIsRequired,
      ),
      dropoff_location_id: Yup.string().required(
        dictionary.payment.thisFieldIsRequired,
      ),
      dropoff_date: Yup.string().required(
        dictionary.payment.thisFieldIsRequired,
      ),
    })
    .required();

  const {
    formState: { errors },
    handleSubmit,
    control,
    watch,
    trigger,
    setValue,
  } = useForm<PaymentInfo>({
    defaultValues: {
      customer_name: "",
      phone_number: "",
      address: "",
      city: "",
    },
    resolver: yupResolver(paymentInfoSchema),
    mode: "all",
  });

  const todayNow = new Date();

  useEffect(() => {
    if (user?.full_name && !watch("customer_name")) {
      setValue("customer_name", user.full_name, { shouldValidate: true });
    }
    if (user?.phone && !watch("phone_number")) {
      setValue("phone_number", user.phone, { shouldValidate: true });
    }
  }, [user, setValue, watch]);

  useEffect(() => {
    if (pickup_location_id) {
      setValue("pickup_location_id", pickup_location_id);
    }
    if (pickup_date) {
      setValue("pickup_date", pickup_date);
    } else {
      setValue("pickup_date", dayjs(todayNow).toString());
    }
    if (dropoff_location_id) {
      setValue("dropoff_location_id", dropoff_location_id);
    }
    if (dropoff_date) {
      setValue("dropoff_date", dropoff_date);
    } else {
      setValue("dropoff_date", dayjs(todayNow).toString());
    }
  }, [pickup_location_id, pickup_date, dropoff_location_id, dropoff_date]);

  const clientIdPaypal = {
    clientId: process.env.NEXT_PUBLIC_CLIENT_ID_PAYPAL ?? "",
  };

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [{ isResolved }, dispatch] = usePayPalScriptReducer();

  useEffect(() => {
    destroySDKScript(getScriptID(clientIdPaypal));
    dispatch({
      type: "setLoadingStatus",
      // @ts-ignore
      value: "initial",
    });
  }, [
    watch,
    carPrice,
    subTotal,
    totalPrice,
    paymentMethod,
    saleCarPrice,
    coupons,
  ]);

  const buildOrderPayload = (form: {
    customer_name: string;
    phone_number: string;
    address: string;
    city: string;
    pickup_location_id: string;
    pickup_date: string;
    dropoff_location_id: string;
    dropoff_date: string;
  }): CreateOrderPayload => ({
    customer_name: form.customer_name,
    phone_number: form.phone_number,
    address: form.address,
    city: form.city,
    coupon_code: coupons ? coupons : "",
    payment_method_id: paymentMethod,
    ...(selectedAddonIds.length > 0 ? { addon_ids: selectedAddonIds } : {}),
    ...(usePoints > 0 ? { use_points: usePoints } : {}),
    items: [
      {
        id: cars_id,
        price: carPrice,
        sale_price: saleCarPrice,
        pickup_location_id: form.pickup_location_id,
        pickup_date: dayjs(form.pickup_date).format("MM/DD/YYYY"),
        dropoff_location_id: form.dropoff_location_id,
        dropoff_date: dayjs(form.dropoff_date).format("MM/DD/YYYY"),
      },
    ],
  });

  const onSubmit = async (data: PaymentInfo) => {
    if (conflictingRange) {
      Notify({
        message:
          params === "vi"
            ? "Xe đã được đặt trong khoảng thời gian này. Vui lòng chọn ngày khác."
            : "This car is already booked for the selected dates. Please choose other dates.",
        type: "error",
      });
      return;
    }

    setIsLoadingButtonSubmit(true);
    try {
      const response = await createOrder(buildOrderPayload(data));

      if (response.error_id) {
        Notify({ message: response.message, type: "error" });
        return;
      }

      if (response.message === "Success") {
        Notify({
          message: `${dictionary.payment.ordersSuccessfully}`,
          type: "success",
        });
        const createdOrderId = response.data?.id ?? response.data?.order_id;
        if (paymentMethod === 3 && createdOrderId) {
          router.push(`/${params}/orders/${createdOrderId}`, { scroll: true });
        } else {
          router.push(`/${params}/orders`, { scroll: true });
        }
      }
    } catch (error: any) {
      const msg =
        error?.response?.data?.message ||
        (params === "vi"
          ? "Không thể tạo đơn hàng. Vui lòng thử lại."
          : "Failed to create order. Please try again.");
      Notify({ message: msg, type: "error" });
    } finally {
      setIsLoadingButtonSubmit(false);
    }
  };

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const createPaypalOrder = async (data: CreateOrderData) => {
    setIsLoadingButtonSubmit(true);

    // Order is created on the server and the order id is returned
    try {
      const order = await createOrder(
        buildOrderPayload({
          customer_name: watch("customer_name"),
          phone_number: watch("phone_number"),
          address: watch("address"),
          city: watch("city"),
          pickup_location_id: watch("pickup_location_id"),
          pickup_date: watch("pickup_date"),
          dropoff_location_id: watch("dropoff_location_id"),
          dropoff_date: watch("dropoff_date"),
        }),
      );

      if (order.message === "Success") {
        setIsLoadingButtonSubmit(false);
        return order.data.payment_order_id;
      }
      if (order.error_id) {
        setIsLoadingButtonSubmit(false);
        Notify({ message: order.message, type: "error" });
      }
    } catch (error: any) {
      Notify({
        message:
          error?.response?.data?.message ||
          (params === "vi"
            ? "Không thể tạo đơn hàng. Vui lòng thử lại."
            : "Failed to create order. Please try again."),
        type: "error",
      });
      setIsLoadingButtonSubmit(false);
      throw error;
    }
  };

  const paymentOptions = {
    accessToken: accessToken as string | undefined,
    lang: locale === "en" ? "en" : "vi",
  };

  const onApprove = async (data: OnApproveData) => {
    try {
      const orderData = await capturePayment(data.orderID, paymentOptions);

      if (orderData.message === "Success") {
        Notify({
          message: `${dictionary.payment.paymentSuccesfully}`,
          type: "success",
        });
        router.push(`/${params}/orders`, { scroll: true });
      } else {
        Notify({
          message: `${dictionary.payment.ordersFailed}`,
          type: "error",
        });
      }
    } catch (error: any) {
      Notify({ message: error.response.data.message, type: "error" });
      throw error;
    }
  };

  const onCancel = async (data: Record<string, unknown>) => {
    await cancelPayment(data.orderID as string, paymentOptions);
  };

  const watchedPickup = watch("pickup_date");
  const watchedDropoff = watch("dropoff_date");
  const conflictingRange = bookedRanges.find((range) => {
    const startA = dayjs(watchedPickup);
    const endA = dayjs(watchedDropoff || watchedPickup);
    const startB = dayjs(range.pickup_date);
    const endB = dayjs(range.dropoff_date);
    if (
      !startA.isValid() ||
      !endA.isValid() ||
      !startB.isValid() ||
      !endB.isValid()
    ) {
      return false;
    }
    return (
      startA.format("YYYY-MM-DD") <= endB.format("YYYY-MM-DD") &&
      endA.format("YYYY-MM-DD") >= startB.format("YYYY-MM-DD")
    );
  });

  const isBillingDone = Boolean(
    watch("customer_name") &&
      watch("phone_number") &&
      watch("address") &&
      watch("city"),
  );
  const isRentalDone = Boolean(
    watch("pickup_location_id") &&
      watch("pickup_date") &&
      watch("dropoff_location_id") &&
      watch("dropoff_date"),
  );
  const steps = [
    { label: dictionary.payment.billingInfo, done: isBillingDone },
    { label: dictionary.payment.rentalInfo, done: isRentalDone },
    { label: dictionary.payment.paymentMethod, done: Boolean(paymentMethod) },
    { label: dictionary.payment.confirmation, done: false },
  ];
  const activeStepIndex = !isBillingDone
    ? 0
    : !isRentalDone
      ? 1
      : !paymentMethod
        ? 2
        : 3;

  return (
    <div className="max-w-[1312px] mx-auto py-8 px-4 sm:px-6 1xl:px-0">
      {/* 4-Step Progress Stepper */}
      <div className="mb-8 bg-white rounded-[var(--radius-card)] border border-[#F3E5D8] shadow-sm px-5 py-4">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {steps.map((step, index) => {
            const isActive = index === activeStepIndex;
            const isCompleted = step.done && index < activeStepIndex;
            return (
              <div key={step.label} className="flex items-center gap-3">
                <span
                  className={`w-7 h-7 rounded-full flex items-center justify-center text-[13px] font-bold shrink-0 transition-colors ${
                    isActive || isCompleted
                      ? "bg-[#EA6A1F] text-white"
                      : "bg-zinc-100 text-[#6B7280]"
                  }`}
                >
                  {index + 1}
                </span>
                <span
                  className={`text-[13px] font-semibold truncate ${
                    isActive
                      ? "text-[#EA6A1F]"
                      : isCompleted
                        ? "text-[#2B2D33]"
                        : "text-[#9CA3AF]"
                  }`}
                >
                  {step.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Driver License Verification Reminder */}
      {user && user.kyc_status !== "approved" && (
        <div className="mb-6 p-4 rounded-[var(--radius-card)] bg-[#FFF8F3] border border-[#FADAC1] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="text-[13px] text-[#9A3412] leading-relaxed">
            {user.kyc_status === "pending" ? (
              <span>
                {params === "vi"
                  ? "Hồ sơ xác minh GPLX & Danh tính của bạn đang chờ Admin duyệt. Bạn vẫn có thể tiếp tục đặt xe."
                  : "Your driver's license verification is pending review. You may still proceed with your booking."}
              </span>
            ) : (
              <span>
                {params === "vi"
                  ? "Gợi ý: Hãy xác minh GPLX & Danh tính trước để rút ngắn thủ tục nhận xe tự lái."
                  : "Tip: Verify your driver's license & ID in advance for faster self-drive pickup."}
              </span>
            )}
          </div>
          <Link
            href={`/${params}/profile#verify-license`}
            className="shrink-0 inline-flex items-center justify-center px-4 py-2 rounded-[var(--radius-input)] bg-[#EA6A1F] hover:bg-[#D45A14] text-white text-[12.5px] font-semibold transition-colors"
          >
            {user.kyc_status === "pending"
              ? params === "vi"
                ? "Xem hồ sơ"
                : "View Status"
              : params === "vi"
                ? "Xác minh ngay"
                : "Verify Now"}
          </Link>
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="flex mh:flex-row xs:flex-col gap-6 lg:gap-8 items-start">
          <div className="xs:order-2 mh:order-1 flex-1 min-w-0 xs:w-full h-fit">
            <BillingInfo
              dictionary={dictionary}
              control={control}
              errors={errors}
            />

            <RentalInfo
              dictionary={dictionary}
              control={control}
              errors={errors}
              watch={watch}
              pickup_location_id={pickup_location_id}
              dropoff_location_id={dropoff_location_id}
            />

            {conflictingRange && (
              <div className="mb-6 p-4 rounded-[var(--radius-card)] bg-[#FEF2F2] border border-[#FECACA] text-[13px] font-medium text-[#B91C1C]">
                {params === "vi"
                  ? `Xe đã được đặt từ ${dayjs(conflictingRange.pickup_date).format("DD/MM/YYYY")} đến ${dayjs(conflictingRange.dropoff_date).format("DD/MM/YYYY")}. Vui lòng chọn khoảng ngày khác để tránh trùng lịch.`
                  : `This car is already booked from ${dayjs(conflictingRange.pickup_date).format("DD/MM/YYYY")} to ${dayjs(conflictingRange.dropoff_date).format("DD/MM/YYYY")}. Please pick different dates.`}
              </div>
            )}

            <div className="mt-[24px] w-full bg-white rounded-[var(--radius-card)] border border-[#F3E5D8]/60 xs:p-4 sm:p-6">
              <LocationsMap
                isVi={params === "vi"}
                selectedLocationId={watch("pickup_location_id")}
                compact
              />
            </div>

            {addons.length > 0 && (
              <div className="mt-[32px] w-full h-fit bg-white rounded-[var(--radius-card)] border border-[#F3E5D8]/60">
                <div className="xs:p-4 sm:p-6">
                  <p className="xs:text-[16px] sm:text-[20px] text-[#1A202C] font-bold">
                    {params === "vi"
                      ? "Phụ kiện & Bảo hiểm thuê kèm"
                      : "Add-ons & Protection"}
                  </p>
                  <p className="mt-1 xs:text-[12px] sm:text-[14px] text-[#90A3BF] font-medium">
                    {params === "vi"
                      ? "Chọn thêm tiện ích cho chuyến đi an toàn và thoải mái hơn"
                      : "Optional extras calculated per rental day"}
                  </p>

                  <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    {addons.map((addon) => {
                      const checked = selectedAddonIds.includes(addon.id);
                      return (
                        <label
                          key={addon.id}
                          className={`flex items-start gap-3 p-3.5 rounded-[var(--radius-inner)] border cursor-pointer transition-colors ${
                            checked
                              ? "bg-[#FFF7F0] border-[#EA6A1F]"
                              : "bg-[#FAF8F5] border-[#F3EAE2] hover:border-[#EA6A1F]/60"
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleAddon(addon.id)}
                            className="mt-1 accent-[#EA6A1F] w-4 h-4 shrink-0"
                          />
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[14px] font-bold text-[#2B2D33]">
                                {addon.name}
                              </span>
                              <span className="text-[13px] font-extrabold text-[#EA6A1F] shrink-0">
                                +${addon.price_per_day}/
                                {params === "vi" ? "ngày" : "day"}
                              </span>
                            </div>
                            {addon.description && (
                              <p className="mt-0.5 text-[12px] text-[#6B7280] leading-snug">
                                {addon.description}
                              </p>
                            )}
                          </div>
                        </label>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {(user?.loyalty_points ?? 0) >= 100 && (
              <div className="mt-[24px] w-full h-fit bg-white rounded-[var(--radius-card)] border border-[#F3E5D8]/60 xs:p-4 sm:p-6">
                {(() => {
                  const availablePts = user?.loyalty_points ?? 0;
                  const maxByOrder =
                    subTotal > 0 ? Math.floor(subTotal * 0.3 * 100) : availablePts;
                  const maxUsable = Math.floor(
                    Math.min(availablePts, maxByOrder) / 100,
                  ) * 100;
                  const effectiveUsePoints = Math.min(usePoints, maxUsable);

                  return (
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <p className="xs:text-[16px] sm:text-[18px] text-[#1A202C] font-bold">
                            {params === "vi"
                              ? "Dùng điểm thưởng thành viên"
                              : "Redeem Loyalty Points"}
                          </p>
                          <p className="text-[12px] text-[#6B7280] mt-0.5">
                            {params === "vi"
                              ? `Bạn đang có ${availablePts.toLocaleString()} điểm (100 điểm = $1, tối đa 30% giá trị đơn)`
                              : `Available: ${availablePts.toLocaleString()} pts (100 pts = $1, up to 30% of order)`}
                          </p>
                        </div>
                        <span className="text-[14px] font-extrabold text-[#139BA4]">
                          -${(effectiveUsePoints / 100).toFixed(2)}
                        </span>
                      </div>

                      {maxUsable >= 100 && (
                        <div className="mt-4 space-y-2">
                          <input
                            type="range"
                            min={0}
                            max={maxUsable}
                            step={100}
                            value={effectiveUsePoints}
                            onChange={(e) => setUsePoints(Number(e.target.value))}
                            className="w-full accent-[#EA6A1F] cursor-pointer"
                          />
                          <div className="flex items-center justify-between text-[12px] text-[#596780]">
                            <span>0 {params === "vi" ? "điểm" : "pts"}</span>
                            <span className="font-bold text-[#EA6A1F]">
                              {params === "vi"
                                ? `Đang dùng: ${effectiveUsePoints.toLocaleString()} điểm`
                                : `Using: ${effectiveUsePoints.toLocaleString()} pts`}
                            </span>
                            <span>
                              {maxUsable.toLocaleString()}{" "}
                              {params === "vi" ? "điểm" : "pts"}
                            </span>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })()}
              </div>
            )}

            <PaymentMethod
              dictionary={dictionary}
              paymentMethod={paymentMethod}
              handleChangePaymentMethod={handleChangePaymentMethod}
            />

            <PaymentConfirm
              dictionary={dictionary}
              paymentMethod={paymentMethod}
              trigger={() => trigger()}
              createOrder={createPaypalOrder}
              onApprove={onApprove}
              onCancel={onCancel}
              isLoadingButtonSubmit={isLoadingButtonSubmit}
            />
          </div>

          <div className="xs:order-1 mh:order-2 mh:w-[420px] xl:w-[460px] shrink-0 w-full h-fit mh:sticky mh:top-6 bg-white rounded-[var(--radius-card)] border border-[#F3E5D8] shadow-sm">
            <RentalSummary
              dictionary={dictionary}
              cars_id={cars_id}
              watch={watch}
              addonIds={selectedAddonIds}
              usePoints={usePoints}
              handleChangeCarPrice={handleChangeCarPrice}
              handleChangeSubtotal={handleChangeSubtotal}
              handleChangeTotalPrice={handleChangeTotalPrice}
              handleChangeCoupons={handleChangeCoupons}
              handleChangeSaleCarPrice={handleChangeSaleCarPrice}
            />
          </div>
        </div>
      </form>
    </div>
  );
}


