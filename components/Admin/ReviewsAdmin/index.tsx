"use client";

import React, { useCallback, useEffect, useState } from "react";
import { IconButton, Pagination, Rating } from "@mui/material";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import SearchIcon from "@mui/icons-material/Search";
import dayjs from "dayjs";
import { useSelector } from "react-redux";
import { Locale } from "@/i18n-config";
import { RootState } from "@/redux/store";
import AdminShell from "../AdminShell";
import Notify from "@/components/Notify";
import {
  AdminReviewItem,
  deleteAdminReview,
  getAdminReviews,
} from "@/services/api/adminService";

const PAGE_SIZE = 20;

const getErrorMessage = (err: unknown, fallback: string): string => {
  const axiosErr = err as { response?: { data?: { message?: string } } };
  return axiosErr?.response?.data?.message || fallback;
};

export default function ReviewsAdmin({ lang }: { lang: Locale }) {
  const isVi = lang === "vi";
  const { user, isLoadingUser } = useSelector((state: RootState) => state.auth);
  const isAdmin = user?.role === "admin";

  const [reviews, setReviews] = useState<AdminReviewItem[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [ratingFilter, setRatingFilter] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);

  const loadReviews = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getAdminReviews({
        page,
        limit: PAGE_SIZE,
        rating: ratingFilter || undefined,
        search: searchQuery,
      });
      setReviews(res?.items ?? []);
      setTotal(res?.pagination?.total ?? 0);
    } catch (err: unknown) {
      Notify({
        message: getErrorMessage(
          err,
          isVi ? "Không thể tải danh sách đánh giá" : "Failed to load reviews",
        ),
        type: "error",
      });
    } finally {
      setLoading(false);
    }
  }, [page, ratingFilter, searchQuery, isVi]);

  useEffect(() => {
    if (isLoadingUser || !isAdmin) return;
    loadReviews();
  }, [isLoadingUser, isAdmin, loadReviews]);

  const handleDelete = async (review: AdminReviewItem) => {
    const ok = window.confirm(
      isVi
        ? `Xóa đánh giá của "${review.user_name}" cho xe "${review.car_name}"?`
        : `Delete review by "${review.user_name}" for "${review.car_name}"?`,
    );
    if (!ok) return;

    try {
      await deleteAdminReview(review.id);
      Notify({
        message: isVi ? "Đã xóa đánh giá" : "Review deleted",
        type: "success",
      });
      loadReviews();
    } catch (err: unknown) {
      Notify({
        message: getErrorMessage(
          err,
          isVi ? "Không thể xóa đánh giá" : "Failed to delete review",
        ),
        type: "error",
      });
    }
  };

  const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <AdminShell lang={lang} active="reviews">
      <div className="bg-white rounded-[var(--radius-card)] border border-[#F3E5D8] shadow-sm p-5 sm:p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-5">
          <div>
            <h1 className="text-[20px] sm:text-[22px] font-bold text-[#2B2D33]">
              {isVi ? "Quản lý đánh giá" : "Review Moderation"}
            </h1>
            <p className="text-[13px] text-[#6B7280] mt-0.5">
              {isVi ? `Tổng cộng ${total} đánh giá` : `Total ${total} reviews`}
            </p>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              setPage(1);
              setSearchQuery(searchInput);
            }}
            className="flex flex-wrap items-center gap-2"
          >
            <select
              value={ratingFilter}
              onChange={(e) => {
                setRatingFilter(e.target.value);
                setPage(1);
              }}
              className="h-[38px] px-3 text-[13px] bg-[#FAF8F5] border border-zinc-200 rounded-[var(--radius-input)] focus:outline-none focus:border-[#EA6A1F]"
            >
              <option value="">{isVi ? "Tất cả số sao" : "All Ratings"}</option>
              {[5, 4, 3, 2, 1].map((star) => (
                <option key={star} value={String(star)}>
                  {star} ★
                </option>
              ))}
            </select>

            <div className="relative flex-1 sm:w-[220px]">
              <SearchIcon
                sx={{
                  fontSize: "18px",
                  color: "#9CA3AF",
                  position: "absolute",
                  left: "12px",
                  top: "50%",
                  transform: "translateY(-50%)",
                }}
              />
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder={
                  isVi ? "Tìm nội dung, xe, user..." : "Search review, car..."
                }
                className="w-full h-[38px] pl-9 pr-3 text-[13px] bg-[#FAF8F5] border border-zinc-200 rounded-[var(--radius-input)] focus:outline-none focus:border-[#EA6A1F]"
              />
            </div>

            <button
              type="submit"
              className="h-[38px] px-4 rounded-[var(--radius-input)] bg-[#EA6A1F] hover:bg-[#D45A14] text-white text-[13px] font-semibold transition-colors"
            >
              {isVi ? "Tìm" : "Search"}
            </button>
          </form>
        </div>

        {loading ? (
          <div className="space-y-3 animate-pulse">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-16 rounded-xl bg-[#FAF8F5]" />
            ))}
          </div>
        ) : reviews.length === 0 ? (
          <div className="py-12 text-center text-[14px] text-[#6B7280]">
            {isVi ? "Không có đánh giá nào" : "No reviews found"}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[760px]">
              <thead>
                <tr className="border-b border-[#F3EAE2] text-[12px] uppercase text-[#6B7280]">
                  <th className="py-2.5 px-3 font-semibold">
                    {isVi ? "Xe" : "Car"}
                  </th>
                  <th className="py-2.5 px-3 font-semibold">
                    {isVi ? "Người đánh giá" : "Reviewer"}
                  </th>
                  <th className="py-2.5 px-3 font-semibold">
                    {isVi ? "Đánh giá" : "Rating"}
                  </th>
                  <th className="py-2.5 px-3 font-semibold">
                    {isVi ? "Nội dung" : "Content"}
                  </th>
                  <th className="py-2.5 px-3 font-semibold">
                    {isVi ? "Ngày" : "Date"}
                  </th>
                  <th className="py-2.5 px-3 font-semibold text-right">
                    {isVi ? "Xóa" : "Delete"}
                  </th>
                </tr>
              </thead>
              <tbody>
                {reviews.map((r) => (
                  <tr
                    key={r.id}
                    className="border-b border-zinc-100 last:border-none hover:bg-[#FAF8F5]/60 transition-colors"
                  >
                    <td className="py-3 px-3 align-top text-[13px] font-bold text-[#2B2D33]">
                      {r.car_name}
                    </td>
                    <td className="py-3 px-3 align-top">
                      <p className="text-[13px] font-semibold text-[#2B2D33]">
                        {r.user_name}
                      </p>
                      {r.user_email && (
                        <p className="text-[11px] text-[#6B7280]">
                          {r.user_email}
                        </p>
                      )}
                    </td>
                    <td className="py-3 px-3 align-top">
                      <Rating value={r.rating} readOnly size="small" />
                    </td>
                    <td className="py-3 px-3 align-top text-[13px] text-[#4B5563] max-w-[320px]">
                      {r.content}
                    </td>
                    <td className="py-3 px-3 align-top text-[12px] text-[#6B7280] whitespace-nowrap">
                      {dayjs(r.created_at).format("DD/MM/YYYY")}
                    </td>
                    <td className="py-3 px-3 align-top text-right">
                      <IconButton
                        size="small"
                        color="error"
                        onClick={() => handleDelete(r)}
                      >
                        <DeleteOutlineIcon fontSize="small" />
                      </IconButton>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {pageCount > 1 && (
          <div className="mt-5 flex justify-center">
            <Pagination
              count={pageCount}
              page={page}
              onChange={(_, val) => setPage(val)}
              color="primary"
            />
          </div>
        )}
      </div>
    </AdminShell>
  );
}
