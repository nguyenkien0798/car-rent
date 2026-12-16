import type { Metadata } from "next";
import Link from "next/link";
import { Locale } from "@/i18n-config";

export async function generateMetadata({
  params,
}: {
  params: { lang: Locale };
}): Promise<Metadata> {
  const isVi = params.lang === "vi";
  return {
    title: isVi ? "Câu hỏi thường gặp | RentGo" : "FAQ | RentGo",
    description: isVi
      ? "Giải đáp các câu hỏi thường gặp khi thuê xe tự lái trên RentGo."
      : "Frequently asked questions about renting cars on RentGo.",
  };
}

export default function FaqPage({ params }: { params: { lang: Locale } }) {
  const isVi = params.lang === "vi";

  const faqs = isVi
    ? [
        {
          q: "Tôi cần chuẩn bị giấy tờ gì khi thuê xe tự lái?",
          a: "Bạn cần mang theo CCCD/Hộ chiếu bản gốc và Giấy phép lái xe hạng B1 trở lên còn hiệu lực khi nhận xe.",
        },
        {
          q: "Chính sách hủy đơn và hoàn tiền như thế nào?",
          a: "Bạn có thể hủy miễn phí trực tiếp tại trang Đơn hàng khi đơn đang ở trạng thái Mới tạo hoặc Đang chờ trước 24 giờ so với thời điểm nhận xe.",
        },
        {
          q: "Giá thuê xe đã bao gồm xăng dầu và phí cầu đường chưa?",
          a: "Giá niêm yết là giá thuê xe theo ngày, chưa bao gồm nhiên liệu, phí cao tốc và phí gửi xe phát sinh trong quá trình di chuyển.",
        },
        {
          q: "Tôi có thể áp dụng mã giảm giá ở bước nào?",
          a: "Bạn có thể nhập mã giảm giá ở mục Tóm tắt đơn hàng trong trang Thanh toán. Hệ thống sẽ tự động kiểm tra điều kiện và trừ trực tiếp vào tổng tiền.",
        },
        {
          q: "Làm sao để xem và in hóa đơn thuê xe?",
          a: "Truy cập mục Đơn hàng của tôi, chọn chi tiết đơn hàng và bấm nút Tải xuống / In hóa đơn để in hoặc lưu file PDF.",
        },
      ]
    : [
        {
          q: "What documents do I need to rent a car?",
          a: "Please bring your original ID/Passport and a valid driver's license when picking up the vehicle.",
        },
        {
          q: "What is the cancellation policy?",
          a: "You can cancel for free directly from your Orders page while the booking is Open or Pending, up to 24 hours before pickup.",
        },
        {
          q: "Does the daily rate include fuel and tolls?",
          a: "Listed rates cover the vehicle rental only. Fuel, highway tolls, and parking fees during your trip are not included.",
        },
        {
          q: "Where do I apply a promo code?",
          a: "Enter your coupon code inside the Rental Summary box on the Checkout page. Eligible discounts are applied immediately.",
        },
        {
          q: "How can I download or print my invoice?",
          a: "Open My Orders, select any order detail, and click the Download / Print Invoice button to print or save as PDF.",
        },
      ];

  return (
    <div className="max-w-[960px] mx-auto py-10 px-4 sm:px-6">
      <div className="bg-white rounded-[var(--radius-card)] border border-[#F3E5D8] shadow-sm p-6 sm:p-10">
        <p className="text-[12px] font-bold uppercase tracking-[1.5px] text-[#EA6A1F]">
          {isVi ? "Hỗ trợ khách hàng" : "Customer Support"}
        </p>
        <h1 className="mt-2 text-[26px] sm:text-[32px] font-extrabold text-[#2B2D33]">
          {isVi ? "Câu hỏi thường gặp (FAQ)" : "Frequently Asked Questions"}
        </h1>
        <p className="mt-2 text-[14px] text-[#596780]">
          {isVi
            ? "Tổng hợp những thắc mắc phổ biến nhất khi đặt xe trên RentGo."
            : "Quick answers to the most common questions about booking with RentGo."}
        </p>

        <div className="mt-8 space-y-4">
          {faqs.map((item, idx) => (
            <details
              key={idx}
              open={idx === 0}
              className="group rounded-[var(--radius-inner)] border border-[#F3EAE2] bg-[#FAF8F5] p-4 sm:p-5"
            >
              <summary className="cursor-pointer list-none flex items-center justify-between gap-4 text-[15px] sm:text-[16px] font-bold text-[#2B2D33]">
                <span>{item.q}</span>
                <span className="text-[#EA6A1F] text-[18px] font-bold group-open:rotate-45 transition-transform">
                  +
                </span>
              </summary>
              <p className="mt-3 text-[14px] text-[#596780] leading-relaxed">
                {item.a}
              </p>
            </details>
          ))}
        </div>

        <div className="mt-8 pt-6 border-t border-zinc-100 flex flex-wrap items-center justify-between gap-4">
          <p className="text-[14px] text-[#596780]">
            {isVi
              ? "Vẫn còn thắc mắc? Đội ngũ RentGo luôn sẵn sàng hỗ trợ 24/7."
              : "Still have questions? Our RentGo support team is available 24/7."}
          </p>
          <Link
            href={`/${params.lang}/contact`}
            className="app-btn-primary px-5"
          >
            {isVi ? "Liên hệ hỗ trợ" : "Contact Us"}
          </Link>
        </div>
      </div>
    </div>
  );
}
