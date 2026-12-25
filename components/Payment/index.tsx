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
import CheckIcon from "@mui/icons-material/Check";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import BadgeOutlinedIcon from "@mui/icons-material/BadgeOutlined";
import AutoAwesomeOutlinedIcon from "@mui/icons-material/AutoAwesomeOutlined";
import ShieldOutlinedIcon from "@mui/icons-material/ShieldOutlined";
import WarningAmberOutlinedIcon from "@mui/icons-material/WarningAmberOutlined";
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
    <div className="max-w-[1312px] mx-auto py-6 sm:py-10 px-4 sm:px-6 1xl:px-0">
      {/* Page Title & Security Badge */}
      <div className="mb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FFF3EB] text-[#EA6A1F] text-[11.5px] font-bold uppercase tracking-wider mb-2">
            <LockOutlinedIcon sx={{ fontSize: "14px" }} />
            <span>
              {params === "vi" ? "Thanh toán an toàn" : "Secure Checkout"}
            </span>
          </span>
          <h1 className="text-[24px] sm:text-[28px] font-extrabold text-[#1E2430] tracking-tight">
            {params === "vi" ? "Hoàn tất đặt xe" : "Complete Your Booking"}
          </h1>
          <p className="text-[13.5px] text-[#6B7280] mt-0.5">
            {params === "vi"
              ? "Kiểm tra thông tin, chọn tiện ích đi kèm và phương thức thanh toán phù hợp."
              : "Review your trip details, optional add-ons, and preferred payment method."}
          </p>
        </div>
      </div>

      {/* 4-Step Connected Progress Stepper */}
      <div className="mb-7 bg-white rounded-[20px] border border-[#F3E5D8] shadow-[0_4px_20px_-6px_rgba(30,36,48,0.06)] px-5 py-4 sm:px-7 sm:py-5">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 relative">
          {steps.map((step, index) => {
            const isActive = index === activeStepIndex;
            const isCompleted = step.done && index < activeStepIndex;
            return (
              <div
                key={step.label}
                className="flex items-center gap-3 relative z-10"
              >
                <span
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-[13px] font-bold shrink-0 transition-all ${
                    isCompleted
                      ? "bg-[#139BA4] text-white"
                      : isActive
                        ? "bg-[#EA6A1F] text-white shadow-[0_0_0_4px_rgba(234,106,31,0.16)]"
                        : "bg-[#F3F4F6] text-[#9CA3AF] border border-zinc-200"
                  }`}
                >
                  {isCompleted ? (
                    <CheckIcon sx={{ fontSize: "16px" }} />
                  ) : (
                    index + 1
                  )}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-[10.5px] font-bold uppercase tracking-wider text-[#9CA3AF]">
                    {params === "vi" ? `Bước ${index + 1}` : `Step ${index + 1}`}
                  </p>
                  <p
                    className={`text-[13px] font-bold truncate ${
                      isActive
                        ? "text-[#EA6A1F]"
                        : isCompleted
                          ? "text-[#0E7C84]"
                          : "text-[#6B7280]"
                    }`}
                  >
                    {step.label}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Driver License Verification Reminder */}
      {user && user.kyc_status !== "approved" && (
        <div className="mb-6 p-4 sm:px-5 rounded-[18px] bg-gradient-to-r from-[#FFF8F3] to-[#FFFDFB] border border-[#FADAC1] flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 shadow-xs">
          <div className="flex items-start sm:items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#FFF0E5] text-[#EA6A1F] flex items-center justify-center shrink-0">
              <BadgeOutlinedIcon sx={{ fontSize: "20px" }} />
            </div>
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
                    ? "Gợi ý: Hãy xác minh GPLX & Danh tính trước để rút ngắn thủ tục ký hợp đồng và nhận xe tự lái."
                    : "Tip: Verify your driver's license & ID in advance for faster contract signing and pickup."}
                </span>
              )}
            </div>
          </div>
          <Link
            href={`/${params}/profile#verify-license`}
            className="shrink-0 inline-flex items-center justify-center px-4 py-2 rounded-[10px] bg-[#EA6A1F] hover:bg-[#D45A14] text-white text-[12.5px] font-bold transition-colors shadow-xs"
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
          <div className="xs:order-2 mh:order-1 flex-1 min-w-0 xs:w-full h-fit space-y-6">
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
              <div className="p-4 rounded-[16px] bg-[#FEF2F2] border border-[#FECACA] flex items-start gap-3 text-[13px] font-medium text-[#B91C1C]">
                <WarningAmberOutlinedIcon
                  sx={{ fontSize: "20px", color: "#DC2626", mt: "1px" }}
                />
                <span>
                  {params === "vi"
                    ? `Xe đã được đặt từ ${dayjs(conflictingRange.pickup_date).format("DD/MM/YYYY")} đến ${dayjs(conflictingRange.dropoff_date).format("DD/MM/YYYY")}. Vui lòng chọn khoảng ngày khác để tránh trùng lịch.`
                    : `This car is already booked from ${dayjs(conflictingRange.pickup_date).format("DD/MM/YYYY")} to ${dayjs(conflictingRange.dropoff_date).format("DD/MM/YYYY")}. Please pick different dates.`}
                </span>
              </div>
            )}

            <div className="w-full bg-white rounded-[20px] border border-[#F3E5D8] shadow-[0_4px_20px_-6px_rgba(30,36,48,0.06)] xs:p-4 sm:p-6">
              <LocationsMap
                isVi={params === "vi"}
                selectedLocationId={watch("pickup_location_id")}
                compact
              />
            </div>

            {addons.length > 0 && (
              <div className="w-full h-fit bg-white rounded-[20px] border border-[#F3E5D8] shadow-[0_4px_20px_-6px_rgba(30,36,48,0.06)]">
                <div className="xs:p-4 sm:p-6">
                  <div className="flex items-start gap-3">
                    <div className="w-9 h-9 rounded-xl bg-[#E8F7F8] text-[#0E7C84] flex items-center justify-center shrink-0">
                      <ShieldOutlinedIcon sx={{ fontSize: "20px" }} />
                    </div>
                    <div>
                      <p className="xs:text-[16px] sm:text-[19px] text-[#1E2430] font-bold leading-snug">
                        {params === "vi"
                          ? "Phụ kiện & Bảo hiểm thuê kèm"
                          : "Add-ons & Protection"}
                      </p>
                      <p className="mt-0.5 text-[13px] text-[#6B7280] font-medium">
                        {params === "vi"
                          ? "Chọn thêm tiện ích cho chuyến đi an toàn và thoải mái hơn"
                          : "Optional extras calculated per rental day"}
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    {addons.map((addon) => {
                      const checked = selectedAddonIds.includes(addon.id);
                      return (
                        <label
                          key={addon.id}
                          className={`flex items-start gap-3 p-4 rounded-[14px] border-2 cursor-pointer transition-all ${
                            checked
                              ? "bg-[#FFF8F3] border-[#EA6A1F] shadow-xs"
                              : "bg-[#FAF8F5] border-transparent hover:border-[#FADAC1] hover:bg-white"
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleAddon(addon.id)}
                            className="mt-0.5 accent-[#EA6A1F] w-4 h-4 shrink-0 cursor-pointer"
                          />
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[14px] font-bold text-[#1E2430]">
                                {addon.name}
                              </span>
                              <span className="px-2 py-0.5 rounded-full bg-white border border-[#F3EAE2] text-[12px] font-extrabold text-[#EA6A1F] shrink-0">
                                +${addon.price_per_day}/
                                {params === "vi" ? "ngày" : "day"}
                              </span>
                            </div>
                            {addon.description && (
                              <p className="mt-1 text-[12px] text-[#6B7280] leading-relaxed">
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
              <div className="w-full h-fit bg-gradient-to-br from-[#F2FAFA] via-white to-[#FFF9F4] rounded-[20px] border border-[#CBECEF] shadow-[0_4px_20px_-6px_rgba(30,36,48,0.06)] xs:p-4 sm:p-6">
                {(() => {
                  const availablePts = user?.loyalty_points ?? 0;
                  const maxByOrder =
                    subTotal > 0 ? Math.floor(subTotal * 0.3 * 100) : availablePts;
                  const maxUsable =
                    Math.floor(Math.min(availablePts, maxByOrder) / 100) * 100;
                  const effectiveUsePoints = Math.min(usePoints, maxUsable);

                  return (
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-start gap-3">
                          <div className="w-9 h-9 rounded-xl bg-[#E8F7F8] text-[#0E7C84] flex items-center justify-center shrink-0">
                            <AutoAwesomeOutlinedIcon sx={{ fontSize: "20px" }} />
                          </div>
                          <div>
                            <p className="xs:text-[16px] sm:text-[18px] text-[#1E2430] font-bold">
                              {params === "vi"
                                ? "Dùng điểm thưởng thành viên"
                                : "Redeem Loyalty Points"}
                            </p>
                            <p className="text-[12.5px] text-[#596780] mt-0.5">
                              {params === "vi"
                                ? `Bạn đang có ${availablePts.toLocaleString()} điểm (100 điểm = $1, tối đa 30% giá trị đơn)`
                                : `Available: ${availablePts.toLocaleString()} pts (100 pts = $1, up to 30% of order)`}
                            </p>
                          </div>
                        </div>
                        <span className="px-3 py-1 rounded-full bg-[#E8F7F8] border border-[#B2E6E9] text-[14px] font-extrabold text-[#0E7C84]">
                          -${(effectiveUsePoints / 100).toFixed(2)}
                        </span>
                      </div>

                      {maxUsable >= 100 && (
                        <div className="mt-4 pt-3 border-t border-[#E6F2F3] space-y-2">
                          <input
                            type="range"
                            min={0}
                            max={maxUsable}
                            step={100}
                            value={effectiveUsePoints}
                            onChange={(e) => setUsePoints(Number(e.target.value))}
                            className="w-full accent-[#139BA4] cursor-pointer"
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

          <div className="xs:order-1 mh:order-2 mh:w-[410px] xl:w-[440px] shrink-0 w-full h-fit mh:sticky mh:top-6 bg-white rounded-[20px] border border-[#F3E5D8] shadow-[0_12px_32px_-12px_rgba(30,36,48,0.12)] overflow-hidden">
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


