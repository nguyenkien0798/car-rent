import React from "react";
import { getDictionary } from "../../get-dictionary";
import BrandLogo from "../common/BrandLogo";
import Link from "next/link";
import { Locale } from "@/i18n-config";

function Footer({
  dictionary,
  lang = "vi",
}: {
  dictionary: Awaited<ReturnType<typeof getDictionary>>["footer"];
  lang?: Locale;
}) {
  const isVi = lang === "vi";
  return (
    <footer className="bg-gradient-to-br from-[#FFF7F0] via-[#FFFFFF] to-[#F2FAFA] border-t border-[#F3E5D8] no-print">
      <div className="2xl:max-w-[1440px] m-auto">
      {/* Content top */}
      <div className="flex justify-between xs:flex-col lg:flex-row gap-12  py-[42px] xs:px-[24px] 2xl:px-0 2xl:mx-[64px] sm:border-b-[1px] sm:border-solid sm:border-[#13131329]">
        <div className="xl:w-[30%] sm:w-[40%] xs:w-[80%] ">
          <BrandLogo />
          <p className="mt-[16px] text-[16px] font-medium leading-6 text-[#13131399]">
            {dictionary["ourVision"]}
          </p>
        </div>

        <div className="lg:w-[50%] xs:[80%] grid xl:grid-cols-3 lg:grid-cols-2 sm:grid-cols-2 md:grid-cols-3 xs:grid-cols-2 gap-[60px]">
          <div className="flex flex-col">
            <p className="text-[#1A202C] text-[20px] leading-[30px] font-bold">
              {dictionary["about"]}
            </p>
            <Link
              href={`/${lang}/category`}
              className="mt-[16px] text-[15px] font-medium leading-6 text-[#13131399] hover:text-[#EA6A1F] transition-colors"
            >
              {isVi ? "Danh sách xe" : "Browse Cars"}
            </Link>
            <Link
              href={`/${lang}/faq`}
              className="mt-[12px] text-[15px] font-medium leading-6 text-[#13131399] hover:text-[#EA6A1F] transition-colors"
            >
              {isVi ? "Câu hỏi thường gặp" : "FAQ"}
            </Link>
            <Link
              href={`/${lang}/policy`}
              className="mt-[12px] text-[15px] font-medium leading-6 text-[#13131399] hover:text-[#EA6A1F] transition-colors"
            >
              {isVi ? "Chính sách thuê xe" : "Rental Policy"}
            </Link>
            <Link
              href={`/${lang}/contact`}
              className="mt-[12px] text-[15px] font-medium leading-6 text-[#13131399] hover:text-[#EA6A1F] transition-colors"
            >
              {isVi ? "Liên hệ & Hỗ trợ" : "Contact & Support"}
            </Link>
          </div>

          <div className="flex flex-col">
            <p className="text-[#1A202C] text-[20px] leading-[30px] font-bold">
              {dictionary["community"]}
            </p>
            <Link
              href={`/${lang}/favorites`}
              className="mt-[16px] text-[15px] font-medium leading-6 text-[#13131399] hover:text-[#EA6A1F] transition-colors"
            >
              {isVi ? "Xe yêu thích" : "Favorite Cars"}
            </Link>
            <Link
              href={`/${lang}/orders`}
              className="mt-[12px] text-[15px] font-medium leading-6 text-[#13131399] hover:text-[#EA6A1F] transition-colors"
            >
              {isVi ? "Đơn thuê của tôi" : "My Orders"}
            </Link>
            <Link
              href={`/${lang}/profile`}
              className="mt-[12px] text-[15px] font-medium leading-6 text-[#13131399] hover:text-[#EA6A1F] transition-colors"
            >
              {isVi ? "Hồ sơ cá nhân" : "My Profile"}
            </Link>
          </div>

          <div>
            <p className="text-[#1A202C] text-[20px] leading-[30px] font-bold">
              {dictionary["socials"]}
            </p>
            <p className="mt-[16px] text-[15px] font-medium leading-6 text-[#13131399]">
              Facebook
            </p>
            <p className="mt-[12px] text-[15px] font-medium leading-6 text-[#13131399]">
              Instagram
            </p>
            <p className="mt-[12px] text-[15px] font-medium leading-6 text-[#13131399]">
              Twitter
            </p>
            <p className="mt-[12px] text-[15px] font-medium leading-6 text-[#13131399]">
              Discord
            </p>
          </div>
        </div>
      </div>
      {/* Content bottom */}
      <div className="flex justify-between ml:flex-row xs:flex-col gap-8 py-[24px] xs:px-[24px] 2xl:px-[64px] m-auto">
        <div>
          <p className="ml:text-[16px] xs:text-[12px] font-semibold leading-6 text-[#1A202C]">
            {dictionary["copyright"]}
          </p>
        </div>

        <div className="flex xs:justify-between ml:justify-start gap-12">
          <Link
            href={`/${lang}/policy`}
            className="ml:text-[16px] xs:text-[12px] font-semibold leading-6 text-[#1A202C] hover:text-[#EA6A1F] transition-colors"
          >
            {dictionary["privacyPolicy"]}
          </Link>
          <Link
            href={`/${lang}/policy`}
            className="ml:text-[16px] xs:text-[12px] font-semibold leading-6 text-[#1A202C] hover:text-[#EA6A1F] transition-colors"
          >
            {dictionary["termsCondition"]}
          </Link>
        </div>
      </div>
      </div>
    </footer>
  );
}

export default Footer;
