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
import { usePathname, useRouter } from "next/navigation";

function Header({
  dictionary,
  lang,
}: {
  lang: Locale;
  dictionary: Awaited<ReturnType<typeof getDictionary>>;
}) {
  const router = useRouter();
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
      <div className="flex justify-between items-center 2xl:w-[1425px] xs:py-[24px] sm:py-[42px] xs:px-[24px] 2xl:pl-[60px] 2xl:pr-[60px] mx-auto">
        <div
          onClick={() => router.push(`/${lang}/`)}
          className="cursor-pointer"
        >
          <BrandLogo />
        </div>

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
        <div className="sm:hidden xs:flex justify-center mb-4">
          <SearchBar
            dictionary={dictionary}
            filter={listFilterTag}
            params={lang}
          />
        </div>
      )}
    </Suspense>
  );
}

export default Header;
