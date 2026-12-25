import React from "react";
import { getDictionary } from "@/get-dictionary";
import PaypalImage from "../../public/images/PayPal.png";
import CODImage from "../../public/images/cod.png";
import Image from "next/image";
import QrCode2OutlinedIcon from "@mui/icons-material/QrCode2Outlined";
import CreditCardOutlinedIcon from "@mui/icons-material/CreditCardOutlined";

export default function PaymentMethod({
  dictionary,
  paymentMethod,
  handleChangePaymentMethod,
}: {
  dictionary: Awaited<ReturnType<typeof getDictionary>>;
  paymentMethod: number;
  handleChangePaymentMethod: (value: number) => void;
}) {
  const isVi = dictionary?.common?.statusPaid !== "Paid";

  const methods = [
    {
      id: 3,
      title: isVi ? "Chuyển khoản VietQR" : "VietQR Bank Transfer",
      subtitle: isVi
        ? "Quét mã QR ngân hàng 24/7 — nhanh chóng, không mất phí"
        : "Scan bank QR 24/7 — instant & zero processing fee",
      badge: isVi ? "Phổ biến" : "Popular",
      icon: (
        <div className="w-11 h-11 rounded-xl bg-[#FFF3EB] border border-[#FADAC1] flex items-center justify-center shrink-0">
          <QrCode2OutlinedIcon sx={{ fontSize: "24px", color: "#EA6A1F" }} />
        </div>
      ),
    },
    {
      id: 2,
      title: dictionary.payment.cod,
      subtitle: isVi
        ? "Thanh toán tiền mặt hoặc quẹt thẻ khi nhận xe"
        : "Pay directly in cash or card upon vehicle pickup",
      icon: (
        <div className="w-14 h-11 rounded-xl bg-white border border-zinc-200 flex items-center justify-center shrink-0 p-1">
          <Image
            src={CODImage}
            alt="COD"
            className="w-[42px] h-[38px] object-contain"
          />
        </div>
      ),
    },
    {
      id: 1,
      title: "PayPal",
      subtitle: isVi
        ? "Thanh toán quốc tế bảo mật qua tài khoản PayPal hoặc thẻ Visa/Mastercard"
        : "Secure international payment via PayPal or credit/debit card",
      icon: (
        <div className="px-2.5 h-11 rounded-xl bg-white border border-zinc-200 flex items-center justify-center shrink-0">
          <Image
            src={PaypalImage}
            alt="PayPal"
            className="w-[78px] h-[20px] object-contain"
          />
        </div>
      ),
    },
  ];

  return (
    <div className="w-full h-fit bg-white rounded-[20px] border border-[#F3E5D8] shadow-[0_4px_20px_-6px_rgba(30,36,48,0.06)]">
      <div className="xs:p-4 sm:p-6">
        <div className="flex items-start justify-between gap-3 pb-4 border-b border-[#F3EAE2]">
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#FFF3EB] text-[#EA6A1F] flex items-center justify-center shrink-0">
              <CreditCardOutlinedIcon sx={{ fontSize: "20px" }} />
            </div>
            <div>
              <p className="xs:text-[16px] sm:text-[19px] text-[#1E2430] font-bold leading-snug">
                {dictionary.payment.paymentMethod}
              </p>
              <p className="mt-0.5 text-[13px] text-[#6B7280] font-medium">
                {dictionary.payment.pleaseEnterYourPaymentMethod}
              </p>
            </div>
          </div>
          <span className="px-2.5 py-1 rounded-full bg-[#FAF8F5] border border-[#F3EAE2] text-[11.5px] font-bold text-[#6B7280] shrink-0">
            {dictionary.payment.step3Of4}
          </span>
        </div>

        <div className="mt-5 space-y-3">
          {methods.map((method) => {
            const isSelected = paymentMethod === method.id;
            return (
              <button
                key={method.id}
                type="button"
                onClick={() => handleChangePaymentMethod(method.id)}
                className={`w-full text-left px-4 sm:px-5 py-4 rounded-[14px] border-2 flex items-center justify-between gap-4 transition-all cursor-pointer ${
                  isSelected
                    ? "bg-[#FFF8F3] border-[#EA6A1F] shadow-xs"
                    : "bg-[#FAF8F5] border-transparent hover:border-[#FADAC1] hover:bg-white"
                }`}
              >
                <div className="flex items-start sm:items-center gap-3.5 min-w-0">
                  <span
                    className={`mt-0.5 sm:mt-0 w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors ${
                      isSelected
                        ? "border-[#EA6A1F] bg-white"
                        : "border-[#9CA3AF] bg-white"
                    }`}
                  >
                    {isSelected && (
                      <span className="w-2.5 h-2.5 rounded-full bg-[#EA6A1F]" />
                    )}
                  </span>

                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-[14.5px] font-bold text-[#1E2430]">
                        {method.title}
                      </span>
                      {method.badge && (
                        <span className="px-2 py-0.5 rounded-full bg-[#E8F7F8] text-[#0E7C84] text-[10.5px] font-bold">
                          {method.badge}
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 text-[12px] text-[#6B7280] leading-snug">
                      {method.subtitle}
                    </p>
                  </div>
                </div>

                {method.icon}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
