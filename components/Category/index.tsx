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

  return (
    <div className="max-w-[1312px] mx-auto px-4 sm:px-6 1xl:px-0 py-6 sm:py-8">
      {/* Mobile Filter Trigger & Count */}
      <div className="flex mh:hidden items-center justify-between mb-4">
        <button
          type="button"
          onClick={toggleDrawer(true)}
          className="inline-flex items-center gap-2 h-[var(--btn-height)] px-4 bg-white text-[#1A202C] text-[length:var(--font-size-btn)] font-semibold rounded-[var(--radius-btn)] border border-zinc-200 shadow-sm hover:border-[var(--color-primary)] transition-colors"
        >
          <TuneIcon sx={{ fontSize: "18px", color: "var(--color-primary)" }} />
          <span>{params.lang === "vi" ? "Bộ lọc" : "Filters"}</span>
        </button>
        <p className="text-[14px] text-[#90A3BF] font-medium">
          {totalListCar} {dictionary.car}
        </p>
      </div>

      <Drawer open={openDrawer} onClose={toggleDrawer(false)}>
        {renderSidebarMobile()}
      </Drawer>

      <div className="flex items-start gap-6 lg:gap-7">
        {/* Sidebar PC */}
        <aside className="hidden mh:block w-[260px] xl:w-[280px] shrink-0 bg-white rounded-[var(--radius-card)] shadow-sm p-6 sticky top-6">
          <p className="mb-4 text-[12px] font-semibold text-[#90A3BF] uppercase tracking-[1.5px]">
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
              <div className="my-6 h-[1px] bg-zinc-100" />
              <p className="mb-4 text-[12px] font-semibold text-[#90A3BF] uppercase tracking-[1.5px]">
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

          <div className="my-6 h-[1px] bg-zinc-100" />

          <p className="mb-4 text-[12px] font-semibold text-[#90A3BF] uppercase tracking-[1.5px]">
            {dictionary.capacity}
          </p>
          <SidebarFilter
            list={listFilterTag?.capacities}
            dictionary={dictionary}
            onChangeValue={handleChangeValueCheckBoxCapacity}
            typeFilter="capacity"
            checked={valueCheckBoxCapacity}
          />

          <div className="my-6 h-[1px] bg-zinc-100" />

          <div>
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
        </aside>

        {/* Main Content */}
        <div className="flex-1 min-w-0 flex flex-col">
          {/* ---------------- Pick-up and Drop-off ---------------- */}
          <div className="w-full bg-white/80 rounded-[var(--radius-card)] p-4 shadow-sm mb-6">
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
            <div className="mt-4 flex justify-center">
              <button
                type="button"
                onClick={handleFindCar}
                className="w-full sm:w-[240px] h-[var(--btn-height)] inline-flex items-center justify-center rounded-[var(--radius-btn)] bg-[var(--color-primary)] text-[length:var(--font-size-btn)] text-white font-semibold hover:bg-[var(--color-primary-hover)] transition-colors normal-case"
              >
                {dictionary.findCar}
              </button>
            </div>
          </div>

          {/* Result summary bar (Desktop) */}
          <div className="hidden mh:flex items-center justify-end mb-4">
            <p className="text-[14px] text-[#90A3BF] font-medium">
              {totalListCar} {dictionary.car}
            </p>
          </div>

          {/* -------------- List Car -------------- */}
          {isLoadingCars ? (
            <div className="w-full grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5 sm:gap-6 animate-pulse">
              {[...Array(6)].map((_, index) => (
                <div
                  key={index}
                  className="p-5 bg-white rounded-[var(--radius-card)] space-y-4 shadow-sm"
                >
                  <div className="flex justify-between">
                    <div className="space-y-2 flex-1">
                      <div className="h-5 w-2/3 rounded bg-slate-200" />
                      <div className="h-4 w-1/3 rounded-full bg-indigo-100" />
                    </div>
                    <div className="w-7 h-7 rounded-full bg-slate-100" />
                  </div>
                  <div className="h-[135px] w-full rounded-[var(--radius-inner)] bg-slate-100" />
                  <div className="flex justify-between gap-2">
                    <div className="h-4 w-12 rounded bg-slate-200" />
                    <div className="h-4 w-16 rounded bg-slate-200" />
                    <div className="h-4 w-16 rounded bg-slate-200" />
                  </div>
                  <div className="flex justify-between items-center pt-2">
                    <div className="h-6 w-20 rounded bg-slate-200" />
                    <div className="h-8 w-24 rounded-[var(--radius-btn)] bg-indigo-200/70" />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            listCarCategory &&
            listCarCategory.length > 0 && (
              <div className="w-full grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5 sm:gap-6">
                {listCarCategory.map((car, index) => (
                  <CardCar
                    list={car}
                    key={`${car.id}-${index}`}
                    dictionary={dictionary}
                    params={params}
                    isListCategory={true}
                  />
                ))}
              </div>
            )
          )}

          {/* -------------- Show more button -------------- */}
          {!isLoadingCars &&
            listCarCategory?.length > 0 &&
            listCarCategory.length < totalListCar && (
              <div className="w-full mt-8 flex justify-center">
                <button
                  type="button"
                  className="h-[var(--btn-height)] inline-flex items-center justify-center px-5 text-[length:var(--font-size-btn)] text-white font-semibold bg-[var(--color-primary)] rounded-[var(--radius-btn)] hover:bg-[var(--color-primary-hover)] transition-colors normal-case"
                  onClick={handleShowMore}
                >
                  {dictionary.btnShowMore}
                </button>
              </div>
            )}

          {!isLoadingCars && listCarCategory?.length === 0 && (
            <div className="my-12 flex flex-col items-center">
              <img src={NoData.src} alt="no-data" />
              <p className="mt-6 text-center text-[16px] font-semibold text-[#596780]">
                {dictionary.noData}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

