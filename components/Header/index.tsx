"use client";

import React, { Suspense, useEffect, useState } from "react";
import BrandLogo from "../common/BrandLogo";
import SearchBar from "../SearchBar";
import Persional from "../Persional";
import { getDictionary } from "@/get-dictionary";
import { Locale } from "@/i18n-config";
import { getCarTags, getFavoriteCars } from "@/services/api/carService";
import { useDispatch, useSelector } from "react-redux";
import { getCurrentUser } from "@/redux/slice/auth";
import { clearFavoriteCarIds, setFavoriteCarIds } from "@/redux/slice/product";
import { RootState } from "@/redux/store";

import { getCookie, setCookie } from "cookies-next";
import { FilterTag } from "@/types/product";
import { usePathname } from "next/navigation";
import Link from "next/link";
import PhoneOutlinedIcon from "@mui/icons-material/PhoneOutlined";
import EmailOutlinedIcon from "@mui/icons-material/EmailOutlined";
import FacebookIcon from "@mui/icons-material/Facebook";
import TwitterIcon from "@mui/icons-material/Twitter";
import InstagramIcon from "@mui/icons-material/Instagram";
import LinkedInIcon from "@mui/icons-material/LinkedIn";

function Header({
  dictionary,
  lang,
}: {
  lang: Locale;
  dictionary: Awaited<ReturnType<typeof getDictionary>>;
}) {
  const pathName = usePathname();
  const dispatch = useDispatch();
  const { user, isLoadingUser } = useSelector((state: RootState) => state.auth);
  const [listFilterTag, setListFilterTag] = useState<FilterTag>();

  const accessToken = getCookie("access_token");
  useEffect(() => {
    setCookie("locale", lang);
  }, []);

  useEffect(() => {
    if (accessToken && !user && !isLoadingUser) {
      dispatch(getCurrentUser());
    }
  }, [accessToken, user, isLoadingUser, dispatch]);

  useEffect(() => {
    if (user) {
      getFavoriteCars({ page: 1, limit: 100 })
        .then((res) => {
          const ids = (res?.items || []).map((item) => item.id);
          dispatch(setFavoriteCarIds(ids));
        })
        .catch(() => {
          // Ignore silent favorite preload error
        });
    } else {
      dispatch(clearFavoriteCarIds());
    }
  }, [user, dispatch]);

  useEffect(() => {
    getFilter();
  }, [lang]);

  const getFilter = async () => {
    try {
      const listFilter = await getCarTags(lang);
      setListFilterTag(listFilter);
      return listFilter;
    } catch (error) {
      console.error("Failed to fetch car tags:", error);
    }
  };

  return (
    <Suspense>
      <div className="bg-[#FBFAF5] no-print">
        {/* Top Utility Contact Bar */}
        <div className="hidden sm:block border-b border-[#F3EAE2]/70">
          <div className="max-w-[1312px] mx-auto px-4 sm:px-6 1xl:px-0 py-2 flex items-center justify-between text-[12px] text-[#52525B]">
            <div className="flex items-center gap-6">
              <span className="inline-flex items-center gap-1.5">
                <PhoneOutlinedIcon sx={{ fontSize: "14px", color: "#EA6A1F" }} />
                <span>+84 123 456 789</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <EmailOutlinedIcon sx={{ fontSize: "14px", color: "#EA6A1F" }} />
                <span>support@rentgo.vn</span>
              </span>
            </div>
            <div className="flex items-center gap-3 text-[#2B2D33]">
              <FacebookIcon sx={{ fontSize: "15px" }} />
              <TwitterIcon sx={{ fontSize: "15px" }} />
              <InstagramIcon sx={{ fontSize: "15px" }} />
              <LinkedInIcon sx={{ fontSize: "15px" }} />
            </div>
          </div>
        </div>

        <div className="max-w-[1312px] mx-auto flex justify-between items-center py-4 px-4 sm:px-6 1xl:px-0">
          <Link href={`/${lang}/`} className="cursor-pointer">
            <BrandLogo />
          </Link>

          {/* Search Bar */}
          {pathName !== `/${lang}/payment` && (
            <div className="sm:block hd:hidden">
              <SearchBar
                dictionary={dictionary}
                filter={listFilterTag}
                params={lang}
              />
            </div>
          )}

          {/* List Icons Persional */}
          <Persional dictionary={dictionary.header} lang={lang} user={user} />
        </div>

        {pathName !== `/${lang}/payment` && (
          <div className="sm:hidden xs:flex justify-center pb-4">
            <SearchBar
              dictionary={dictionary}
              filter={listFilterTag}
              params={lang}
            />
          </div>
        )}
      </div>
    </Suspense>
  );
}

export default Header;
