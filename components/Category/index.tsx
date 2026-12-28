/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import React, { useEffect, useRef, useState } from "react";
import SidebarFilter from "@/components/SidebarFilter";
import CardCar from "@/components/CardCar";
import { getDictionary } from "@/get-dictionary";
import SliderPrice from "../SliderPrice";
import FilterPickAndDrop from "../FilterPickAndDrop";
import { RootState } from "@/redux/store";
import { useDispatch, useSelector } from "react-redux";
import { saveDataPickUpAndDropOff } from "@/redux/slice/product";
import { Locale } from "@/i18n-config";
import { useRouter } from "next/navigation";
import { DataCardCar, FilterTag, ListCar } from "@/types/product";
import { Drawer } from "@mui/material";
import TuneIcon from "@mui/icons-material/Tune";
import GridViewOutlinedIcon from "@mui/icons-material/GridViewOutlined";
import ViewListOutlinedIcon from "@mui/icons-material/ViewListOutlined";
import CloseIcon from "@mui/icons-material/Close";
import LocalGasStationIcon from "@mui/icons-material/LocalGasStation";
import PeopleAltIcon from "@mui/icons-material/PeopleAlt";
import SettingsOutlinedIcon from "@mui/icons-material/SettingsOutlined";
import DirectionsCarOutlinedIcon from "@mui/icons-material/DirectionsCarOutlined";
import SearchIcon from "@mui/icons-material/Search";
import RestartAltIcon from "@mui/icons-material/RestartAlt";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import LocalFireDepartmentIcon from "@mui/icons-material/LocalFireDepartment";
import Link from "next/link";
import dayjs from "dayjs";
import { useForm } from "react-hook-form";
import NoData from "../../public/images/no-data.png";
import { appendQueryString } from "@/utils/helpers";
import { getCarTags, getCars } from "@/services/api/carService";

interface PickUpAndDropOff {
  pickup_location_id: string;
  pickup_date: string;
  dropoff_location_id: string;
  dropoff_date: string;
}

export default function Category({
  dictionary,
  params,
  list,
  filterTag,
  type_ids,
  capacities,
  brands,
  max_price,
  search,
  pickup_location_id,
  pickup_date,
  dropoff_location_id,
  dropoff_date,
  campaign_id,
  on_campaign,
}: {
  dictionary: Awaited<ReturnType<typeof getDictionary>>["common"];
  params: { lang: Locale };
  list: ListCar;
  filterTag?: FilterTag;
  type_ids: string;
  capacities: string;
  brands?: string;
  max_price: string;
  search: string;
  pickup_location_id: string;
  pickup_date: string;
  dropoff_location_id: string;
  dropoff_date: string;
  campaign_id?: string;
  on_campaign?: string;
}) {
  const dispatch = useDispatch();
  const router = useRouter();
  const { dataPickUpAndDropOff } = useSelector(
    (state: RootState) => state.product,
  );
  const [page, setPage] = useState<number>(1);
  const [valueCheckBoxType, setValueCheckBoxType] = useState<string[]>([]);
  const [valueCheckBoxBrand, setValueCheckBoxBrand] = useState<string[]>([]);
  const [valueCheckBoxCapacity, setValueCheckBoxCapacity] = useState<string[]>(
    [],
  );
  const [totalListCar, setTotalListCar] = useState<number>(
    list?.pagination?.total,
  );
  const [listCarCategory, setListCarCategory] = useState<DataCardCar[]>(
    list?.items,
  );
  const [isLoadingCars, setIsLoadingCars] = useState<boolean>(false);
  const [sortBy, setSortBy] = useState<"default" | "price_asc" | "price_desc">(
    "default",
  );
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [priceMax, setPriceMax] = useState<number>(
    filterTag?.price_range.max ?? 0,
  );
  const [listFilterTag, setListFilterTag] = useState<FilterTag | undefined>(
    filterTag,
  );
  // The first list/tags come from the server (SSR): only refetch on later changes.
  const isFirstRender = useRef(true);

  const [openDrawer, setOpenDrawer] = useState<boolean>(false);

  const toggleDrawer = (newOpen: boolean) => () => {
    setOpenDrawer(newOpen);
  };

  const todayNow = new Date();
  const { control, watch, setValue } = useForm<PickUpAndDropOff>({
    defaultValues: {
      pickup_location_id:
        pickup_location_id || dataPickUpAndDropOff?.pickup_location_id || "",
      pickup_date: pickup_date
        ? dayjs(pickup_date).toString()
        : dataPickUpAndDropOff?.pickup_date || "",
      dropoff_location_id:
        dropoff_location_id || dataPickUpAndDropOff?.dropoff_location_id || "",
      dropoff_date: dropoff_date
        ? dayjs(dropoff_date).toString()
        : dataPickUpAndDropOff?.dropoff_date || dayjs(todayNow).toString(),
    },
    mode: "all",
  });
  const buildCategoryRoute = (nextValues?: {
    type_ids?: string;
    capacities?: string;
    brands?: string;
    max_price?: string;
    search?: string;
    pickup_location_id?: string;
    pickup_date?: string;
    dropoff_location_id?: string;
    dropoff_date?: string;
    campaign_id?: string;
    on_campaign?: string;
  }) =>
    appendQueryString(`/${params.lang}/category`, {
      type_ids: nextValues && "type_ids" in nextValues ? nextValues.type_ids : (type_ids || undefined),
      capacities: nextValues && "capacities" in nextValues ? nextValues.capacities : (capacities || undefined),
      brands: nextValues && "brands" in nextValues ? nextValues.brands : (brands || undefined),
      max_price: nextValues?.max_price ?? (max_price || undefined),
      search: nextValues?.search ?? (search || undefined),
      pickup_location_id:
        nextValues?.pickup_location_id ?? (pickup_location_id || undefined),
      pickup_date:
        nextValues?.pickup_date ??
        (pickup_date ? dayjs(pickup_date).toISOString() : undefined),
      dropoff_location_id:
        nextValues?.dropoff_location_id ?? (dropoff_location_id || undefined),
      dropoff_date:
        nextValues?.dropoff_date ??
        (dropoff_date ? dayjs(dropoff_date).toISOString() : undefined),
      campaign_id:
        nextValues && "campaign_id" in nextValues
          ? nextValues.campaign_id
          : campaign_id || undefined,
      on_campaign:
        nextValues && "on_campaign" in nextValues
          ? nextValues.on_campaign
          : on_campaign || undefined,
    });

  const paramsUrl = appendQueryString("", {
    pickup_location_id: pickup_location_id || undefined,
    pickup_date: pickup_date ? dayjs(pickup_date).toISOString() : undefined,
    dropoff_location_id: dropoff_location_id || undefined,
    dropoff_date: dropoff_date ? dayjs(dropoff_date).toISOString() : undefined,
  });
  const paramsUrlPickUpAndDropOff = appendQueryString("", {
    pickup_location_id: pickup_location_id || undefined,
    pickup_date: pickup_date
      ? dayjs(pickup_date).format("MM/DD/YYYY")
      : undefined,
    dropoff_location_id: dropoff_location_id || undefined,
    dropoff_date: dropoff_date
      ? dayjs(dropoff_date).format("MM/DD/YYYY")
      : undefined,
  });

  useEffect(() => {
    if (pickup_location_id) {
      setValue("pickup_location_id", pickup_location_id);
    }
    if (pickup_date) {
      setValue("pickup_date", dayjs(pickup_date).toString());
    }
    if (dropoff_location_id) {
      setValue("dropoff_location_id", dropoff_location_id);
    }
    if (dropoff_date) {
      setValue("dropoff_date", dayjs(dropoff_date).toString());
    } else {
      setValue("dropoff_date", dayjs(todayNow).toString());
    }
  }, [pickup_date, pickup_location_id, dropoff_date, dropoff_location_id]);

  useEffect(() => {
    if (
      pickup_location_id ||
      pickup_date ||
      dropoff_location_id ||
      dropoff_date
    ) {
      dispatch(
        saveDataPickUpAndDropOff({
          pickup_location_id: pickup_location_id ? pickup_location_id : "",
          pickup_date: pickup_date ? pickup_date : "",
          dropoff_location_id: dropoff_location_id ? dropoff_location_id : "",
          dropoff_date: dropoff_date ? dropoff_date : "",
        }),
      );
    }
  }, [pickup_location_id, pickup_date, dropoff_location_id, dropoff_date]);

  useEffect(() => {
    if (!filterTag) {
      getFilter();
    }
  }, [params.lang]);

  useEffect(() => {
    setValueCheckBoxType(type_ids ? type_ids.split(",") : []);
    setValueCheckBoxCapacity(capacities ? capacities.split(",") : []);
    setValueCheckBoxBrand(brands ? brands.split(",") : []);
  }, [capacities, type_ids, brands]);

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    setListCarCategory([]);
    setTotalListCar(0);
    getData();
  }, [
    type_ids,
    capacities,
    brands,
    search,
    max_price,
    pickup_date,
    pickup_location_id,
    dropoff_date,
    dropoff_location_id,
    campaign_id,
    on_campaign,
  ]);

  useEffect(() => {
    if (page > 1) {
      fetchData();
    }
  }, [page]);

  const getFilter = async () => {
    const listFilter = await getCarTags(params.lang);

    setListFilterTag(listFilter);
    setPriceMax(listFilter.price_range.max);

    return listFilter;
  };

  const getData = async (isLoadMore = false) => {
    if (!isLoadMore) {
      setIsLoadingCars(true);
    }
    try {
      const list = await getCars(
        {
          limit: 9,
          offset: page,
          type_ids,
          capacities,
          brands,
          max_price,
          search,
          pickup_location_id,
          pickup_date,
          dropoff_location_id,
          dropoff_date,
          campaign_id,
          on_campaign,
        },
        params.lang,
      );
      setListCarCategory(list.items);
      setTotalListCar(list.pagination.total);

      return list;
    } finally {
      if (!isLoadMore) {
        setIsLoadingCars(false);
      }
    }
  };

  const fetchData = async () => {
    const res = await getData(true);
    if (res) {
      setListCarCategory([...listCarCategory, ...res.items]);
    }
  };

  const handleShowMore = () => {
    setPage(page + 1);
  };

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const handleChangeValueCheckBoxCapacity = (
    checked: boolean,
    name: string,
  ) => {
    const nextCapacityValues = checked
      ? [...valueCheckBoxCapacity, name]
      : valueCheckBoxCapacity.filter((item) => !item.includes(name));

    setPage(1);
    setValueCheckBoxCapacity(nextCapacityValues);
    router.push(
      buildCategoryRoute({
        capacities: nextCapacityValues.join(",") || undefined,
      }),
      { scroll: false },
    );
  };

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const handleChangeValueCheckBoxType = (checked: boolean, name: string) => {
    const nextTypeValues = checked
      ? [...valueCheckBoxType, name]
      : valueCheckBoxType.filter((item) => !item.includes(name));

    setPage(1);
    setValueCheckBoxType(nextTypeValues);
    router.push(
      buildCategoryRoute({
        type_ids: nextTypeValues.join(",") || undefined,
      }),
      { scroll: false },
    );
  };

  const handleChangeValueCheckBoxBrand = (checked: boolean, name: string) => {
    const nextBrandValues = checked
      ? [...valueCheckBoxBrand, name]
      : valueCheckBoxBrand.filter((item) => item !== name);

    setPage(1);
    setValueCheckBoxBrand(nextBrandValues);
    router.push(
      buildCategoryRoute({
        brands: nextBrandValues.join(",") || undefined,
      }),
      { scroll: false },
    );
  };

  const handleChangeCommited = (
    event: React.SyntheticEvent | Event,
    newValue: string,
  ) => {
    router.push(
      appendQueryString(`/${params.lang}/category`, {
        capacities: capacities || undefined,
        type_ids: type_ids || undefined,
        brands: brands || undefined,
        max_price: newValue,
        search: search || undefined,
        pickup_location_id: pickup_location_id || undefined,
        pickup_date: pickup_date
          ? dayjs(pickup_date).format("MM/DD/YYYY")
          : undefined,
        dropoff_location_id: dropoff_location_id || undefined,
        dropoff_date: dropoff_date
          ? dayjs(dropoff_date).format("MM/DD/YYYY")
          : undefined,
      }),
      { scroll: false },
    );
  };

  const handleFindCar = () => {
    const pickupLocationId = watch("pickup_location_id") || undefined;
    const pickupDate = dayjs(watch("pickup_date") || todayNow).toISOString();
    const dropoffLocationId = watch("dropoff_location_id") || undefined;
    const dropoffDate = dayjs(watch("dropoff_date") || todayNow).toISOString();

    if (
      watch("pickup_location_id") ||
      watch("pickup_date") ||
      watch("dropoff_location_id") ||
      watch("dropoff_date")
    ) {
      dispatch(
        saveDataPickUpAndDropOff({
          pickup_location_id: pickupLocationId || "",
          pickup_date: watch("pickup_date")
            ? dayjs(watch("pickup_date")).toString()
            : "",
          dropoff_location_id: dropoffLocationId || "",
          dropoff_date: watch("dropoff_date")
            ? dayjs(watch("dropoff_date")).toString()
            : "",
        }),
      );
    }

    router.push(
      buildCategoryRoute({
        pickup_location_id: pickupLocationId,
        pickup_date: pickupDate,
        dropoff_location_id: dropoffLocationId,
        dropoff_date: dropoffDate,
      }),
      { scroll: true },
    );
  };

  const renderSidebarMobile = () => {
    return (
      <div className="w-[280px] h-full bg-white p-6 overflow-y-auto">
        <p className="mb-4 text-[12px] font-semibold text-[#90A3BF] uppercase tracking-[1.5px]">
          {dictionary.type}
        </p>
        <SidebarFilter
          list={listFilterTag?.types}
          onChangeValue={handleChangeValueCheckBoxType}
          typeFilter="type"
          checked={valueCheckBoxType}
          isSearchFilter={true}
        />

        {listFilterTag?.brands && listFilterTag.brands.length > 0 && (
          <>
            <div className="my-6 h-[1px] bg-zinc-100" />
            <p className="mb-4 text-[12px] font-semibold text-[#90A3BF] uppercase tracking-[1.5px]">
              {dictionary.brand}
            </p>
            <SidebarFilter
              list={listFilterTag.brands}
              onChangeValue={handleChangeValueCheckBoxBrand}
              typeFilter="brand"
              checked={valueCheckBoxBrand}
              isSearchFilter={true}
            />
          </>
        )}

        <div className="my-6 h-[1px] bg-zinc-100" />

        <p className="mb-4 text-[12px] font-semibold text-[#90A3BF] uppercase tracking-[1.5px]">
          {dictionary.capacity}
        </p>
        <SidebarFilter
          list={listFilterTag?.capacities}
          dictionary={dictionary}
          onChangeValue={handleChangeValueCheckBoxCapacity}
          checked={valueCheckBoxCapacity}
          typeFilter="capacity"
          isSearchFilter={true}
        />

        <div className="my-6 h-[1px] bg-zinc-100" />

        <div className="pb-6">
          <p className="mb-3 text-[12px] font-semibold text-[#90A3BF] uppercase tracking-[1.5px]">
            {dictionary.price}
          </p>
          <SliderPrice
            min={listFilterTag?.price_range.min}
            max={listFilterTag?.price_range.max}
            handleChangeCommited={handleChangeCommited}
            defaultValue={priceMax && priceMax}
          />
          <p className="mt-1 text-[15px] text-[#596780] font-semibold">
            {dictionary.max} ${priceMax}
          </p>
        </div>
      </div>
    );
  };

  const isVi = params.lang === "vi";

  const displayedCars = React.useMemo(() => {
    const items = [...(listCarCategory || [])];
    if (sortBy === "price_asc") {
      items.sort((a, b) => {
        const pa = a.sale_price > 0 ? a.sale_price : a.price;
        const pb = b.sale_price > 0 ? b.sale_price : b.price;
        return pa - pb;
      });
    } else if (sortBy === "price_desc") {
      items.sort((a, b) => {
        const pa = a.sale_price > 0 ? a.sale_price : a.price;
        const pb = b.sale_price > 0 ? b.sale_price : b.price;
        return pb - pa;
      });
    }
    return items;
  }, [listCarCategory, sortBy]);

  const activeChips: { key: string; label: string; onRemove: () => void }[] =
    [];

  valueCheckBoxType.forEach((id) => {
    const found = listFilterTag?.types?.find((t) => String(t.id) === id);
    activeChips.push({
      key: `type-${id}`,
      label: found ? found.name : `${dictionary.type}: ${id}`,
      onRemove: () => handleChangeValueCheckBoxType(false, id),
    });
  });

  valueCheckBoxBrand.forEach((brandName) => {
    activeChips.push({
      key: `brand-${brandName}`,
      label: brandName,
      onRemove: () => handleChangeValueCheckBoxBrand(false, brandName),
    });
  });

  valueCheckBoxCapacity.forEach((cap) => {
    activeChips.push({
      key: `cap-${cap}`,
      label: `${cap} ${dictionary.person}`,
      onRemove: () => handleChangeValueCheckBoxCapacity(false, cap),
    });
  });

  if (max_price) {
    activeChips.push({
      key: "max-price",
      label: `${dictionary.max} $${max_price}`,
      onRemove: () =>
        router.push(buildCategoryRoute({ max_price: undefined }), {
          scroll: false,
        }),
    });
  }

  if (search) {
    activeChips.push({
      key: "search",
      label: `"${search}"`,
      onRemove: () =>
        router.push(buildCategoryRoute({ search: undefined }), {
          scroll: false,
        }),
    });
  }

  if (campaign_id) {
    const matchedCampaignName = displayedCars.find(
      (c) => String(c.active_campaign?.id) === String(campaign_id),
    )?.active_campaign?.name;
    activeChips.push({
      key: "campaign-id",
      label: matchedCampaignName
        ? `🔥 ${matchedCampaignName}`
        : isVi
          ? `🔥 Chiến dịch #${campaign_id}`
          : `🔥 Campaign #${campaign_id}`,
      onRemove: () =>
        router.push(buildCategoryRoute({ campaign_id: undefined }), {
          scroll: false,
        }),
    });
  }

  const isOnCampaignOnly = on_campaign === "true";

  if (isOnCampaignOnly) {
    activeChips.push({
      key: "on-campaign",
      label: isVi ? "🔥 Chỉ xe đang ưu đãi" : "🔥 On Sale Only",
      onRemove: () =>
        router.push(buildCategoryRoute({ on_campaign: undefined }), {
          scroll: false,
        }),
    });
  }

  const handleClearAllFilters = () => {
    setPage(1);
    setValueCheckBoxType([]);
    setValueCheckBoxBrand([]);
    setValueCheckBoxCapacity([]);
    router.push(`/${params.lang}/category`, { scroll: false });
  };

  return (
    <div className="max-w-[1312px] mx-auto px-4 sm:px-6 1xl:px-0 py-6 sm:py-9">
      {/* Page Hero Header */}
      <div className="mb-6 p-5 sm:p-6 rounded-[22px] bg-gradient-to-r from-[#1E2430] via-[#262E3E] to-[#1E2430] text-white shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-4 relative overflow-hidden">
        <div className="relative z-10">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-[#FBBF24] text-[11px] font-bold uppercase tracking-wider mb-2">
            <DirectionsCarOutlinedIcon sx={{ fontSize: "14px" }} />
            <span>{isVi ? "Đội xe tự lái RentGo" : "RentGo Fleet Catalog"}</span>
          </div>
          <h1 className="text-[22px] sm:text-[28px] font-extrabold tracking-tight leading-tight">
            {isVi ? "Khám phá & Chọn xe phù hợp" : "Explore & Book Your Ideal Car"}
          </h1>
          <p className="text-[13px] text-zinc-300 mt-1">
            {isVi
              ? "Lọc nhanh theo dòng xe, hãng xe, số chỗ ngồi, mức giá và lịch trống thực tế."
              : "Filter by body type, brand, seats, budget, and real-time availability."}
          </p>
        </div>

        <div className="relative z-10 flex items-center gap-3 shrink-0">
          <div className="px-4 py-2.5 rounded-2xl bg-white/10 border border-white/15 backdrop-blur-xs text-center">
            <p className="text-[22px] font-extrabold text-[#EA6A1F] leading-none">
              {totalListCar}
            </p>
            <p className="text-[11px] text-zinc-300 font-semibold mt-1 uppercase tracking-wider">
              {dictionary.car}
            </p>
          </div>
        </div>
      </div>

      {/* Mobile Filter Trigger & Count */}
      <div className="flex mh:hidden items-center justify-between mb-4">
        <button
          type="button"
          onClick={toggleDrawer(true)}
          className="inline-flex items-center gap-2 h-[40px] px-4 bg-white text-[#1E2430] text-[13.5px] font-bold rounded-[12px] border border-[#F3E5D8] shadow-xs hover:border-[#EA6A1F] transition-colors cursor-pointer"
        >
          <TuneIcon sx={{ fontSize: "18px", color: "#EA6A1F" }} />
          <span>{params.lang === "vi" ? "Bộ lọc" : "Filters"}</span>
          {activeChips.length > 0 && (
            <span className="px-1.5 py-0.5 rounded-full bg-[#EA6A1F] text-white text-[10.5px] font-extrabold">
              {activeChips.length}
            </span>
          )}
        </button>
        <p className="text-[13px] text-[#596780] font-bold">
          {totalListCar} {dictionary.car}
        </p>
      </div>

      <Drawer open={openDrawer} onClose={toggleDrawer(false)}>
        {renderSidebarMobile()}
      </Drawer>

      <div className="flex items-start gap-6 lg:gap-7">
        {/* Sidebar PC */}
        <aside className="hidden mh:block w-[270px] xl:w-[290px] shrink-0 bg-white rounded-[20px] border border-[#F3E5D8] shadow-[0_6px_24px_-8px_rgba(30,36,48,0.08)] p-5 sticky top-6">
          <div className="flex items-center justify-between pb-4 mb-4 border-b border-[#F3EAE2]">
            <div className="flex items-center gap-2">
              <span className="w-8 h-8 rounded-xl bg-[#FFF3EB] text-[#EA6A1F] flex items-center justify-center">
                <TuneIcon sx={{ fontSize: "18px" }} />
              </span>
              <span className="text-[15px] font-extrabold text-[#1E2430]">
                {isVi ? "Bộ lọc xe" : "Filters"}
              </span>
            </div>
            {activeChips.length > 0 && (
              <button
                type="button"
                onClick={handleClearAllFilters}
                className="inline-flex items-center gap-1 text-[12px] font-bold text-[#139BA4] hover:text-[#0E7C84] cursor-pointer"
              >
                <RestartAltIcon sx={{ fontSize: "15px" }} />
                <span>{isVi ? "Đặt lại" : "Reset"}</span>
              </button>
            )}
          </div>

          <p className="mb-2.5 text-[11px] font-extrabold text-[#90A3BF] uppercase tracking-[1.4px]">
            {dictionary.type}
          </p>
          <SidebarFilter
            list={listFilterTag?.types}
            onChangeValue={handleChangeValueCheckBoxType}
            typeFilter="type"
            checked={valueCheckBoxType}
          />

          {listFilterTag?.brands && listFilterTag.brands.length > 0 && (
            <>
              <div className="my-5 h-[1px] bg-[#F3EAE2]" />
              <p className="mb-2.5 text-[11px] font-extrabold text-[#90A3BF] uppercase tracking-[1.4px]">
                {dictionary.brand}
              </p>
              <SidebarFilter
                list={listFilterTag.brands}
                onChangeValue={handleChangeValueCheckBoxBrand}
                typeFilter="brand"
                checked={valueCheckBoxBrand}
              />
            </>
          )}

          <div className="my-5 h-[1px] bg-[#F3EAE2]" />

          <p className="mb-2.5 text-[11px] font-extrabold text-[#90A3BF] uppercase tracking-[1.4px]">
            {dictionary.capacity}
          </p>
          <SidebarFilter
            list={listFilterTag?.capacities}
            dictionary={dictionary}
            onChangeValue={handleChangeValueCheckBoxCapacity}
            typeFilter="capacity"
            checked={valueCheckBoxCapacity}
          />

          <div className="my-5 h-[1px] bg-[#F3EAE2]" />

          <div>
            <div className="flex items-center justify-between mb-2">
              <p className="text-[11px] font-extrabold text-[#90A3BF] uppercase tracking-[1.4px]">
                {dictionary.price}
              </p>
              <span className="px-2.5 py-0.5 rounded-full bg-[#FFF3EB] text-[#EA6A1F] text-[12px] font-extrabold">
                {dictionary.max} ${priceMax}
              </span>
            </div>
            <SliderPrice
              min={listFilterTag?.price_range.min}
              max={listFilterTag?.price_range.max}
              handleChangeCommited={handleChangeCommited}
              defaultValue={priceMax && priceMax}
            />
          </div>
        </aside>

        {/* Main Content */}
        <div className="flex-1 min-w-0 flex flex-col">
          {/* ---------------- Pick-up and Drop-off ---------------- */}
          <div className="w-full bg-white rounded-[20px] border border-[#F3E5D8] shadow-[0_6px_24px_-8px_rgba(30,36,48,0.08)] p-4 sm:p-5 mb-6">
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
              <div className="w-full min-w-0">
                <FilterPickAndDrop
                  title={dictionary.pickUp}
                  dictionary={dictionary}
                  control={control}
                  watch={watch}
                />
              </div>
              <div className="w-full min-w-0">
                <FilterPickAndDrop
                  title={dictionary.dropOff}
                  dictionary={dictionary}
                  control={control}
                  watch={watch}
                />
              </div>
            </div>
            <div className="mt-4 flex justify-end">
              <button
                type="button"
                onClick={handleFindCar}
                className="w-full sm:w-auto sm:min-w-[200px] h-[42px] px-6 inline-flex items-center justify-center gap-2 rounded-[12px] bg-gradient-to-r from-[#EA6A1F] to-[#D45A14] hover:from-[#D45A14] hover:to-[#BC4E0F] text-[14px] text-white font-bold shadow-[0_6px_16px_-6px_rgba(234,106,31,0.5)] transition-all cursor-pointer"
              >
                <SearchIcon sx={{ fontSize: "18px" }} />
                <span>{dictionary.findCar}</span>
              </button>
            </div>
          </div>

          {/* Result summary + Sort + View Mode Toolbar */}
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3 bg-white rounded-[14px] border border-[#F3E5D8] px-4 py-3 shadow-xs">
            <p className="text-[13.5px] text-[#4B5563] font-semibold">
              {isVi ? "Hiển thị" : "Showing"}{" "}
              <strong className="text-[#1E2430] font-extrabold">
                {displayedCars.length}
              </strong>{" "}
              / {totalListCar} {dictionary.car}
            </p>

            <div className="flex items-center gap-3 flex-wrap">
              <button
                type="button"
                onClick={() => {
                  setPage(1);
                  router.push(
                    buildCategoryRoute({
                      on_campaign: isOnCampaignOnly ? undefined : "true",
                    }),
                    { scroll: false },
                  );
                }}
                className={`inline-flex items-center gap-1.5 h-[36px] px-3.5 rounded-full text-[12.5px] font-bold border transition-all cursor-pointer ${
                  isOnCampaignOnly
                    ? "bg-gradient-to-r from-[#EA6A1F] to-[#F59E0B] text-white border-transparent shadow-xs"
                    : "bg-[#FFF8F3] text-[#C85312] border-[#FADAC1] hover:border-[#EA6A1F]"
                }`}
              >
                <LocalFireDepartmentIcon sx={{ fontSize: "16px" }} />
                <span>
                  {isVi ? "Chỉ xe đang ưu đãi" : "Promo Cars Only"}
                </span>
              </button>

              <div className="flex items-center gap-2">
                <span className="hidden sm:inline text-[12px] text-[#6B7280] font-semibold">
                  {isVi ? "Sắp xếp:" : "Sort:"}
                </span>
                <select
                  value={sortBy}
                  onChange={(e) =>
                    setSortBy(
                      e.target.value as "default" | "price_asc" | "price_desc",
                    )
                  }
                  className="h-[36px] px-3 text-[13px] font-semibold text-[#1E2430] bg-[#FAF8F5] border border-[#E5E7EB] rounded-[10px] focus:outline-none focus:border-[#EA6A1F] cursor-pointer"
                >
                  <option value="default">
                    {isVi ? "Mặc định" : "Default"}
                  </option>
                  <option value="price_asc">
                    {isVi ? "Giá: Thấp → Cao" : "Price: Low → High"}
                  </option>
                  <option value="price_desc">
                    {isVi ? "Giá: Cao → Thấp" : "Price: High → Low"}
                  </option>
                </select>
              </div>

              <div className="hidden sm:flex items-center p-1 bg-[#FAF8F5] border border-[#EFE3D7] rounded-[10px] gap-1">
                <button
                  type="button"
                  onClick={() => setViewMode("grid")}
                  aria-label="Grid view"
                  className={`p-1.5 rounded-[7px] transition-all cursor-pointer ${
                    viewMode === "grid"
                      ? "bg-[#EA6A1F] text-white shadow-xs"
                      : "text-[#6B7280] hover:text-[#1E2430]"
                  }`}
                >
                  <GridViewOutlinedIcon sx={{ fontSize: "18px" }} />
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("list")}
                  aria-label="List view"
                  className={`p-1.5 rounded-[7px] transition-all cursor-pointer ${
                    viewMode === "list"
                      ? "bg-[#EA6A1F] text-white shadow-xs"
                      : "text-[#6B7280] hover:text-[#1E2430]"
                  }`}
                >
                  <ViewListOutlinedIcon sx={{ fontSize: "18px" }} />
                </button>
              </div>
            </div>
          </div>

          {/* Active Filter Chips */}
          {activeChips.length > 0 && (
            <div className="mb-5 flex flex-wrap items-center gap-2">
              {activeChips.map((chip) => (
                <span
                  key={chip.key}
                  className="inline-flex items-center gap-1.5 px-3 py-1 text-[12px] font-bold text-[#C85312] bg-[#FFF3EB] border border-[#FADAC1] rounded-full"
                >
                  <span>{chip.label}</span>
                  <button
                    type="button"
                    onClick={chip.onRemove}
                    aria-label={`Remove ${chip.label}`}
                    className="hover:text-[#9A3412] cursor-pointer flex items-center"
                  >
                    <CloseIcon sx={{ fontSize: "14px" }} />
                  </button>
                </span>
              ))}
              <button
                type="button"
                onClick={handleClearAllFilters}
                className="text-[12px] font-bold text-[#139BA4] hover:text-[#0E7C84] underline ml-1 cursor-pointer"
              >
                {isVi ? "Xóa tất cả" : "Clear all"}
              </button>
            </div>
          )}

          {/* -------------- List Car -------------- */}
          {isLoadingCars ? (
            <div className="w-full grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5 sm:gap-6 animate-pulse">
              {[...Array(6)].map((_, index) => (
                <div
                  key={index}
                  className="bg-white rounded-[20px] border border-[#F3E5D8] overflow-hidden shadow-xs"
                >
                  <div className="h-[180px] w-full bg-[#FAF8F5]" />
                  <div className="p-5 space-y-3">
                    <div className="h-4 w-1/3 rounded-full bg-orange-100" />
                    <div className="h-5 w-2/3 rounded bg-slate-200" />
                    <div className="grid grid-cols-3 gap-2 pt-1">
                      <div className="h-7 rounded-lg bg-slate-100" />
                      <div className="h-7 rounded-lg bg-slate-100" />
                      <div className="h-7 rounded-lg bg-slate-100" />
                    </div>
                    <div className="flex justify-between items-center pt-3 border-t border-zinc-100">
                      <div className="h-6 w-20 rounded bg-slate-200" />
                      <div className="h-9 w-24 rounded-lg bg-orange-200/70" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            displayedCars.length > 0 &&
            (viewMode === "grid" ? (
              <div className="w-full grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5 sm:gap-6">
                {displayedCars.map((car, index) => (
                  <CardCar
                    list={car}
                    key={`${car.id}-${index}`}
                    dictionary={dictionary}
                    params={params}
                    isListCategory={true}
                  />
                ))}
              </div>
            ) : (
              <div className="w-full flex flex-col gap-4">
                {displayedCars.map((car, index) => {
                  const effectivePrice =
                    car.sale_price > 0 ? car.sale_price : car.price;
                  const paymentHref = appendQueryString(
                    `/${params.lang}/payment`,
                    {
                      cars_id: car.id,
                      pickup_location_id:
                        dataPickUpAndDropOff?.pickup_location_id || undefined,
                      pickup_date:
                        dataPickUpAndDropOff?.pickup_date || undefined,
                      dropoff_location_id:
                        dataPickUpAndDropOff?.dropoff_location_id || undefined,
                      dropoff_date:
                        dataPickUpAndDropOff?.dropoff_date || undefined,
                    },
                  );
                  return (
                    <div
                      key={`${car.id}-${index}`}
                      className="group flex flex-col sm:flex-row items-center gap-5 p-4 sm:p-5 bg-white rounded-[20px] border border-[#F3E5D8] hover:border-[#EA6A1F]/60 shadow-[0_4px_20px_-8px_rgba(30,36,48,0.08)] hover:shadow-[0_14px_30px_-12px_rgba(234,106,31,0.16)] transition-all"
                    >
                      <Link
                        href={`/${params.lang}/cars/${car.id}`}
                        className="w-full sm:w-[230px] h-[145px] shrink-0 rounded-[14px] bg-gradient-to-b from-[#FAF8F5] to-white border border-[#F3EAE2] flex items-center justify-center overflow-hidden p-3"
                      >
                        <img
                          src={car.thumbnail_url}
                          alt={car.name}
                          className="w-full h-full object-contain group-hover:scale-105 transition-transform drop-shadow"
                        />
                      </Link>
                      <div className="flex-1 min-w-0 w-full">
                        <div className="flex items-center gap-2 mb-1.5">
                          {car.brand && (
                            <span className="px-2.5 py-0.5 text-[11px] font-bold text-[#0E7C84] bg-[#E8F7F8] rounded-full">
                              {car.brand}
                            </span>
                          )}
                          <span className="px-2.5 py-0.5 text-[11px] font-bold text-[#C85312] bg-[#FFF3EB] rounded-full">
                            {car.type}
                          </span>
                        </div>
                        <Link
                          href={`/${params.lang}/cars/${car.id}`}
                          className="text-[19px] font-extrabold text-[#1E2430] group-hover:text-[#EA6A1F] transition-colors block truncate"
                        >
                          {car.name}
                        </Link>
                        <div className="mt-3 flex flex-wrap items-center gap-2 text-[12.5px] text-[#4B5563] font-semibold">
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#FAF8F5] border border-[#F3EAE2]">
                            <LocalGasStationIcon
                              sx={{ fontSize: "15px", color: "#EA6A1F" }}
                            />
                            {car.gasoline}L
                          </span>
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#FAF8F5] border border-[#F3EAE2]">
                            <SettingsOutlinedIcon
                              sx={{ fontSize: "15px", color: "#6B7280" }}
                            />
                            {car.steering}
                          </span>
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#FAF8F5] border border-[#F3EAE2]">
                            <PeopleAltIcon
                              sx={{ fontSize: "15px", color: "#139BA4" }}
                            />
                            {car.capacity} {dictionary.person}
                          </span>
                        </div>
                      </div>
                      <div className="flex sm:flex-col items-center sm:items-end justify-between w-full sm:w-auto gap-3 shrink-0 pt-3 sm:pt-0 sm:pl-5 border-t sm:border-t-0 sm:border-l border-dashed border-[#EFE3D7]">
                        <div className="sm:text-right">
                          <p className="text-[22px] font-extrabold text-[#1E2430] leading-none">
                            ${effectivePrice}
                            <span className="text-[12px] font-semibold text-[#9CA3AF]">
                              /{dictionary.day}
                            </span>
                          </p>
                          {car.sale_price > 0 && car.sale_price < car.price && (
                            <p className="mt-1 text-[12px] text-[#9CA3AF] line-through">
                              ${car.price}/{dictionary.day}
                            </p>
                          )}
                        </div>
                        <Link
                          href={paymentHref}
                          className="h-[40px] inline-flex items-center justify-center gap-1.5 px-5 text-[13.5px] font-bold text-white bg-[#EA6A1F] hover:bg-[#D45A14] rounded-[11px] shadow-xs transition-colors whitespace-nowrap"
                        >
                          <span>{dictionary.rentalNow}</span>
                          <ArrowForwardIcon sx={{ fontSize: "16px" }} />
                        </Link>
                      </div>
                    </div>
                  );
                })}
              </div>
            ))
          )}

          {/* -------------- Show more button -------------- */}
          {!isLoadingCars &&
            listCarCategory?.length > 0 &&
            listCarCategory.length < totalListCar && (
              <div className="w-full mt-8 flex justify-center">
                <button
                  type="button"
                  className="h-[44px] inline-flex items-center justify-center px-7 text-[14px] text-white font-bold bg-[#1E2430] hover:bg-[#EA6A1F] rounded-[12px] shadow-sm transition-colors cursor-pointer"
                  onClick={handleShowMore}
                >
                  {dictionary.btnShowMore}
                </button>
              </div>
            )}

          {!isLoadingCars && listCarCategory?.length === 0 && (
            <div className="my-12 p-8 bg-white rounded-[20px] border border-[#F3E5D8] flex flex-col items-center">
              <img src={NoData.src} alt="no-data" className="max-w-[220px]" />
              <p className="mt-5 text-center text-[16px] font-bold text-[#2B2D33]">
                {dictionary.noData}
              </p>
              {activeChips.length > 0 && (
                <button
                  type="button"
                  onClick={handleClearAllFilters}
                  className="mt-3 px-4 py-2 rounded-[10px] bg-[#FFF3EB] text-[#EA6A1F] text-[13px] font-bold hover:bg-[#EA6A1F] hover:text-white transition-colors cursor-pointer"
                >
                  {isVi ? "Xóa toàn bộ bộ lọc" : "Clear all filters"}
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

