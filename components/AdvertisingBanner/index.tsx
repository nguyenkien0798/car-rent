import React from "react";
import Image from "next/image";
import CarLeft from "../../public/images/rental_car_1.png";
import CarRight from "../../public/images/rental_car_2.png";
import { getDictionary } from "@/get-dictionary";

const AdvertisingBanner = ({
  dictionary,
}: {
  dictionary: Awaited<ReturnType<typeof getDictionary>>["banner"];
}) => {
  return (
    <div className="2xl:max-w-[1312px] 1xl:max-w:[1312px] mx-auto">
      <div className="flex gap-8 1xl:w-full xs:px-[24px] 1xl:px-0">
        <div
          className="flex relative overflow-hidden flex-col mx-auto justify-start items-start rounded-xl p-6 min-w-[312px] min-h-[232px] sm:w-[640px] sm:h-[360px] xs:w-full last:hidden last:md:flex bg-gradient-to-br from-[#6366F1] via-[#4F46E5] to-[#7C3AED]"
        >
          <div className="pointer-events-none absolute -right-12 -top-12 h-56 w-56 rounded-full bg-white/10 blur-2xl" />
          <div className="pointer-events-none absolute -bottom-16 left-1/3 h-48 w-48 rounded-full bg-[#A78BFA]/25 blur-2xl" />
          <div className="relative z-10 xs:w-62 sm:w-60 sm:w-72 text-white mb-4">
            <p className="text-base sm:text-3xl tracking-[-0.32px] sm:tracking-[-0.96px] font-semibold leading-6 sm:leading-[48px] mb-3 sm:mb-4">
              {dictionary.titleRentalCarLeft}
            </p>
            <p className="text-xs sm:text-base font-medium leading-5 sm:leading-6 text-indigo-50">
              {dictionary.contentRentalCarLeft}
            </p>
          </div>

          {/* Button rent now */}
          <button className="relative z-10 w-[140px] text-[#4F46E5] font-semibold bg-white px-[20px] py-[10px] rounded-[6px] shadow-sm hover:bg-indigo-50 transition-colors">
            {dictionary.rentalCar}
          </button>

          {/* Image car */}
          <div className="absolute z-10 xs:bottom-0 md:bottom-[5%] left-1/2 translate-x-[-40%] object-contain w-[196px] h-[56px] sm:w-auto sm:h-auto">
            <Image src={CarLeft} width={406} height={116} alt="image car" />
          </div>
        </div>

        {/* Banner Right */}
        <div
          className="flex relative overflow-hidden flex-col mx-auto justify-start items-start rounded-xl p-6 min-w-[312px] min-h-[232px] sm:w-[640px] sm:h-[360px] last:hidden last:md:flex bg-gradient-to-br from-[#312E81] via-[#4338CA] to-[#6D28D9]"
        >
          <div className="pointer-events-none absolute -right-10 -top-10 h-52 w-52 rounded-full bg-[#C4B5FD]/15 blur-2xl" />
          <div className="pointer-events-none absolute -bottom-14 left-1/4 h-44 w-44 rounded-full bg-[#818CF8]/20 blur-2xl" />
          <div className="relative z-10 w-60 sm:w-72 text-white mb-5">
            <p className="text-base sm:text-3xl tracking-[-0.32px] sm:tracking-[-0.96px] font-semibold leading-6 sm:leading-[48px] mb-3 sm:mb-4">
              {dictionary.titleRentalCarRight}
            </p>
            <p className="text-xs sm:text-base font-medium leading-5 sm:leading-6 text-indigo-100">
              {dictionary.contentRentalCarRight}
            </p>
          </div>

          {/* Button rent now */}
          <button className="relative z-10 w-[140px] text-white font-semibold bg-[#7C3AED] px-[20px] py-[10px] rounded-[6px] shadow-sm hover:bg-[#6D28D9] transition-colors">
            {dictionary.rentalCar}
          </button>

          {/* Image car */}
          <div className="absolute z-10 bottom-[5%] left-1/2 translate-x-[-40%] object-contain w-[196px] h-[56px] sm:w-auto sm:h-auto">
            <Image src={CarRight} width={406} height={116} alt="image car" />
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdvertisingBanner;
