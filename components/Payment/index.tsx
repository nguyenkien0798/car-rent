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
import { yupResolver } from "@hookform/resolvers/yup";
import { useForm } from "react-hook-form";
import * as Yup from "yup";
import { getCookie } from "cookies-next";
import Notify from "../Notify";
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
} from "@/services/api/payment";
import { PaymentInfo } from "@/types/payment";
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

  const accessToken = getCookie("access_token");
  const locale = getCookie("locale");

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
    setIsLoadingButtonSubmit(true);
    const response = await createOrder(buildOrderPayload(data));

    if (response.error_id) {
      setIsLoadingButtonSubmit(false);
      Notify({ message: response.message, type: "error" });
    }

    if (response.message === "Success") {
      setIsLoadingButtonSubmit(false);
      Notify({
        message: `${dictionary.payment.ordersSuccessfully}`,
        type: "success",
      });
      router.push(`/${params}/orders`, { scroll: true });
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
      Notify({ message: error.response.data.message, type: "error" });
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


