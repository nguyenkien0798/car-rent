import type { Metadata } from "next";
import { Locale } from "@/i18n-config";

export async function generateMetadata({
  params,
}: {
  params: { lang: Locale };
}): Promise<Metadata> {
  const isVi = params.lang === "vi";
  return {
    title: isVi
      ? "Chính sách thuê xe & Bảo mật | RentGo"
      : "Rental Policy & Privacy | RentGo",
    description: isVi
      ? "Điều khoản thuê xe, chính sách hủy đơn và bảo mật thông tin khách hàng tại RentGo."
      : "Rental terms, cancellation policy, and privacy standards at RentGo.",
  };
}

export default function PolicyPage({ params }: { params: { lang: Locale } }) {
  const isVi = params.lang === "vi";

  const sections = isVi
    ? [
        {
          title: "1. Điều kiện thuê xe",
          items: [
            "Khách hàng từ 21 tuổi trở lên, có CCCD/Hộ chiếu hợp lệ và GPLX phù hợp với loại xe thuê.",
            "Kiểm tra kỹ tình trạng xe, mức nhiên liệu và ký biên bản bàn giao trước khi khởi hành.",
          ],
        },
        {
          title: "2. Chính sách thanh toán & Hủy đơn",
          items: [
            "Miễn phí hủy đơn trước 24 giờ so với thời gian nhận xe đối với đơn ở trạng thái Mới tạo / Đang chờ.",
            "Thanh toán an toàn qua cổng trực tuyến hoặc trực tiếp theo phương thức đã chọn khi đặt xe.",
            "Mã giảm giá áp dụng theo điều kiện giá trị đơn tối thiểu và thời hạn sử dụng công bố.",
          ],
        },
        {
          title: "3. Trách nhiệm trong quá trình sử dụng",
          items: [
            "Tuân thủ luật giao thông đường bộ Việt Nam, không sử dụng xe vào mục đích trái pháp luật.",
            "Trả xe đúng giờ và đúng địa điểm đã thỏa thuận; thông báo sớm nếu có nhu cầu gia hạn.",
          ],
        },
        {
          title: "4. Chính sách bảo mật thông tin",
          items: [
            "RentGo chỉ thu thập thông tin cần thiết để xác nhận đơn đặt xe và hỗ trợ khách hàng.",
            "Mọi dữ liệu cá nhân và thông tin thanh toán được mã hóa và không chia sẻ cho bên thứ ba trái phép.",
          ],
        },
      ]
    : [
        {
          title: "1. Rental Requirements",
          items: [
            "Renters must be at least 21 years old with a valid ID/Passport and driver's license.",
            "Inspect vehicle condition and fuel level together with our staff before pickup.",
          ],
        },
        {
          title: "2. Payment & Cancellation",
          items: [
            "Free cancellation up to 24 hours before pickup for Open or Pending bookings.",
            "Secure payment via online checkout or selected payment method.",
            "Promo codes apply according to minimum order value and expiration dates.",
          ],
        },
        {
          title: "3. Driver Responsibilities",
          items: [
            "Follow all local traffic laws and never use the vehicle for unlawful purposes.",
            "Return the car on time at the agreed location; notify us early for extensions.",
          ],
        },
        {
          title: "4. Privacy Policy",
          items: [
            "RentGo collects only the information needed to fulfill bookings and support customers.",
            "Personal and payment details are encrypted and never sold to unauthorized third parties.",
          ],
        },
      ];

  return (
    <div className="max-w-[960px] mx-auto py-10 px-4 sm:px-6">
      <div className="bg-white rounded-[var(--radius-card)] border border-[#F3E5D8] shadow-sm p-6 sm:p-10">
        <p className="text-[12px] font-bold uppercase tracking-[1.5px] text-[#139BA4]">
          RentGo Legal
        </p>
        <h1 className="mt-2 text-[26px] sm:text-[32px] font-extrabold text-[#2B2D33]">
          {isVi
            ? "Chính sách thuê xe & Bảo mật"
            : "Rental Policy & Privacy Terms"}
        </h1>
        <p className="mt-2 text-[14px] text-[#596780]">
          {isVi
            ? "Cập nhật gần nhất: 2026 • Áp dụng cho toàn bộ dịch vụ đặt xe trên nền tảng RentGo."
            : "Last updated: 2026 • Applies to all car rental bookings made on RentGo."}
        </p>

        <div className="mt-8 space-y-6">
          {sections.map((section) => (
            <section
              key={section.title}
              className="p-5 rounded-[var(--radius-inner)] bg-[#FAF8F5] border border-[#F3EAE2]"
            >
              <h2 className="text-[17px] font-bold text-[#2B2D33]">
                {section.title}
              </h2>
              <ul className="mt-3 list-disc pl-5 space-y-2 text-[14px] text-[#596780] leading-relaxed">
                {section.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
