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
          className="flex relative overflow-hidden flex-col mx-auto justify-start items-start rounded-[var(--radius-banner)] p-6 min-w-[312px] min-h-[232px] sm:w-[640px] sm:h-[360px] xs:w-full last:hidden last:md:flex bg-gradient-to-br from-[#27272A] via-[var(--color-primary)] to-[#09090B]"
        >
          <div className="pointer-events-none absolute -right-12 -top-12 h-56 w-56 rounded-full bg-white/10 blur-2xl" />
          <div className="pointer-events-none absolute -bottom-16 left-1/3 h-48 w-48 rounded-full bg-zinc-400/20 blur-2xl" />
          <div className="relative z-10 xs:w-62 sm:w-60 sm:w-72 text-white mb-4">
            <p className="text-base sm:text-3xl tracking-[-0.32px] sm:tracking-[-0.96px] font-semibold leading-6 sm:leading-[48px] mb-3 sm:mb-4">
              {dictionary.titleRentalCarLeft}
            </p>
            <p className="text-xs sm:text-base font-medium leading-5 sm:leading-6 text-zinc-200">
              {dictionary.contentRentalCarLeft}
            </p>
          </div>

          {/* Button rent now */}
          <button className="relative z-10 w-[140px] text-[var(--color-primary)] font-semibold bg-white px-[20px] py-[10px] rounded-[var(--radius-btn)] shadow-sm hover:bg-zinc-100 transition-colors">
            {dictionary.rentalCar}
          </button>

          {/* Image car */}
          <div className="absolute z-10 xs:bottom-0 md:bottom-[5%] left-1/2 translate-x-[-40%] object-contain w-[196px] h-[56px] sm:w-auto sm:h-auto">
            <Image src={CarLeft} width={406} height={116} alt="image car" />
          </div>
        </div>

        {/* Banner Right */}
        <div
          className="flex relative overflow-hidden flex-col mx-auto justify-start items-start rounded-[var(--radius-banner)] p-6 min-w-[312px] min-h-[232px] sm:w-[640px] sm:h-[360px] last:hidden last:md:flex bg-gradient-to-br from-[#3F3F46] via-[#27272A] to-[var(--color-primary)]"
        >
          <div className="pointer-events-none absolute -right-10 -top-10 h-52 w-52 rounded-full bg-zinc-300/15 blur-2xl" />
          <div className="pointer-events-none absolute -bottom-14 left-1/4 h-44 w-44 rounded-full bg-zinc-400/15 blur-2xl" />
          <div className="relative z-10 w-60 sm:w-72 text-white mb-5">
            <p className="text-base sm:text-3xl tracking-[-0.32px] sm:tracking-[-0.96px] font-semibold leading-6 sm:leading-[48px] mb-3 sm:mb-4">
              {dictionary.titleRentalCarRight}
            </p>
            <p className="text-xs sm:text-base font-medium leading-5 sm:leading-6 text-zinc-200">
              {dictionary.contentRentalCarRight}
            </p>
          </div>

          {/* Button rent now */}
          <button className="relative z-10 w-[140px] text-white font-semibold bg-[var(--color-primary-hover)] px-[20px] py-[10px] rounded-[var(--radius-btn)] shadow-sm hover:bg-[var(--color-primary-accent)] transition-colors">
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
