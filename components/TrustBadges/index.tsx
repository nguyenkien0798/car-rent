import React from "react";
import VerifiedUserOutlinedIcon from "@mui/icons-material/VerifiedUserOutlined";
import SupportAgentOutlinedIcon from "@mui/icons-material/SupportAgentOutlined";
import BoltOutlinedIcon from "@mui/icons-material/BoltOutlined";
import WorkspacePremiumOutlinedIcon from "@mui/icons-material/WorkspacePremiumOutlined";
import { Locale } from "@/i18n-config";

export default function TrustBadges({ lang }: { lang: Locale }) {
  const isVi = lang === "vi";

  const items = [
    {
      title: isVi ? "An toàn tuyệt đối" : "Safe & Insured",
      desc: isVi ? "Bảo hiểm đầy đủ mọi chuyến đi" : "Full coverage every trip",
      icon: (
        <VerifiedUserOutlinedIcon sx={{ fontSize: "24px", color: "#EA6A1F" }} />
      ),
    },
    {
      title: isVi ? "Hỗ trợ 24/7" : "24/7 Support",
      desc: isVi ? "Luôn bên bạn mọi lúc, mọi nơi" : "Always here when you need",
      icon: (
        <SupportAgentOutlinedIcon sx={{ fontSize: "24px", color: "#EA6A1F" }} />
      ),
    },
    {
      title: isVi ? "Thủ tục nhanh gọn" : "Fast Booking",
      desc: isVi ? "Đặt xe chỉ trong vài phút" : "Reserve in just minutes",
      icon: <BoltOutlinedIcon sx={{ fontSize: "24px", color: "#EA6A1F" }} />,
    },
    {
      title: isVi ? "Giá tốt nhất" : "Best Price",
      desc: isVi ? "Cam kết minh bạch, nhiều ưu đãi" : "Transparent rates & deals",
      icon: (
        <WorkspacePremiumOutlinedIcon
          sx={{ fontSize: "24px", color: "#EA6A1F" }}
        />
      ),
    },
  ];

  return (
    <section className="max-w-[1312px] mx-auto pt-8 sm:pt-10 px-4 sm:px-6 1xl:px-0">
      <div className="bg-white rounded-[var(--radius-card)] border border-[#F3E5D8] shadow-sm p-5 sm:p-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {items.map((item) => (
            <div key={item.title} className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-2xl bg-[#FFF3EB] flex items-center justify-center shrink-0">
                {item.icon}
              </div>
              <div className="min-w-0">
                <p className="text-[15px] font-bold text-[#2B2D33]">
                  {item.title}
                </p>
                <p className="text-[13px] text-[#6B7280] leading-snug">
                  {item.desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
