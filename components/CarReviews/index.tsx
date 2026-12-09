"use client";

import { Rating, Skeleton } from "@mui/material";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import { getDictionary } from "@/get-dictionary";
import React, { useCallback, useEffect, useState } from "react";
import { CarReview, ListCarReview, ReviewEligibility } from "@/types/product";
import { Locale } from "@/i18n-config";
import { useSelector } from "react-redux";
import { RootState } from "@/redux/store";
import { useRouter } from "next/navigation";
import { getCookie } from "cookies-next";
import {
  createReview,
  deleteReview,
  fetchCarReviews,
  getMyReviews,
  getReviewEligibility,
  updateReview,
} from "@/services/api/reviewService";
import Notify from "../Notify";
import DefaultAvatar from "../../public/images/avatar-default.png";

const PAGE_LIMIT = 4;

export default function CarReviews({
  dictionary,
  params,
  car_id,
  listCarReview,
}: {
  dictionary: Awaited<ReturnType<typeof getDictionary>>["common"];
  params: Locale;
  car_id: string;
  listCarReview: ListCarReview;
}) {
  const router = useRouter();
  const { user } = useSelector((state: RootState) => state.auth);

  const [listDataCarReview, setListDataCarReview] = useState<CarReview[]>(
    listCarReview?.items ?? [],
  );
  const [totalCarReview, setTotalCarReview] = useState<number>(
    listCarReview?.total_review ?? listCarReview?.pagination?.total ?? 0,
  );
  const [page, setPage] = useState<number>(1);
  const [isLoadingMore, setIsLoadingMore] = useState<boolean>(false);

  // Eligibility state
  const [eligibility, setEligibility] = useState<ReviewEligibility | null>(null);
  const [isCheckingEligibility, setIsCheckingEligibility] =
    useState<boolean>(false);

  // Create form state
  const [rating, setRating] = useState<number>(5);
  const [userJob, setUserJob] = useState<string>("");
  const [content, setContent] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  // Edit state
  const [editingReviewId, setEditingReviewId] = useState<number | null>(null);
  const [editRating, setEditRating] = useState<number>(5);
  const [editUserJob, setEditUserJob] = useState<string>("");
  const [editContent, setEditContent] = useState<string>("");
  const [isUpdating, setIsUpdating] = useState<boolean>(false);

  // Delete confirm state
  const [deletingReviewId, setDeletingReviewId] = useState<number | null>(null);
  const [isDeleting, setIsDeleting] = useState<boolean>(false);

  const loadEligibilityAndMyReviews = useCallback(async () => {
    const accessToken = getCookie("access_token");
    if (!user || !accessToken) {
      setEligibility(null);
      return;
    }

    setIsCheckingEligibility(true);
    try {
      const [eligibilityRes, myReviewsRes] = await Promise.all([
        getReviewEligibility(car_id),
        getMyReviews({ car_id, limit: 10, offset: 1 }).catch(() => null),
      ]);
      setEligibility(eligibilityRes);

      // Ensure user's own reviews for this car are visible even if beyond first page
      if (myReviewsRes?.items?.length) {
        setListDataCarReview((prev) => {
          const existingIds = new Set(
            prev.map((r) => r.id).filter((id): id is number => id !== undefined),
          );
          const missingMine = myReviewsRes.items.filter(
            (r) => r.id !== undefined && !existingIds.has(r.id),
          );
          return missingMine.length > 0 ? [...missingMine, ...prev] : prev;
        });
      }
    } catch {
      setEligibility(null);
    } finally {
      setIsCheckingEligibility(false);
    }
  }, [car_id, user]);

  useEffect(() => {
    loadEligibilityAndMyReviews();
  }, [loadEligibilityAndMyReviews]);

  const reloadFirstPage = useCallback(async () => {
    try {
      const res = await fetchCarReviews({
        car_id,
        limit: PAGE_LIMIT,
        offset: 1,
      });
      if (res) {
        setListDataCarReview(res.items ?? []);
        setTotalCarReview(res.total_review ?? res.pagination?.total ?? 0);
        setPage(1);
      }
    } catch {
      // Keep existing state on silent refresh error
    }
  }, [car_id]);

  const handleShowMore = async () => {
    if (isLoadingMore) return;
    const nextPage = page + 1;
    setIsLoadingMore(true);
    try {
      const res = await fetchCarReviews({
        car_id,
        limit: PAGE_LIMIT,
        offset: nextPage,
      });
      if (res?.items) {
        setListDataCarReview((prev) => {
          const existingIds = new Set(
            prev.map((r) => r.id).filter((id): id is number => id !== undefined),
          );
          const uniqueNext = res.items.filter(
            (r) => r.id === undefined || !existingIds.has(r.id),
          );
          return [...prev, ...uniqueNext];
        });
        setTotalCarReview(
          res.total_review ?? res.pagination?.total ?? totalCarReview,
        );
        setPage(nextPage);
      }
    } finally {
      setIsLoadingMore(false);
    }
  };

  const canModifyReview = (review: CarReview) => {
    if (!user || !review.id) return false;
    return (
      String(review.user_id) === String(user.id) ||
      user.role?.toLowerCase() === "admin"
    );
  };

  const handleCreateReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rating || !content.trim()) {
      Notify({ message: dictionary.reviewRequired, type: "warning" });
      return;
    }

    setIsSubmitting(true);
    try {
      await createReview({
        car_id: Number(car_id),
        rating,
        content: content.trim(),
        ...(userJob.trim() ? { user_job: userJob.trim() } : {}),
      });
      Notify({ message: dictionary.createReviewSuccess, type: "success" });
      setRating(5);
      setUserJob("");
      setContent("");
      await Promise.all([reloadFirstPage(), loadEligibilityAndMyReviews()]);
      router.refresh();
    } catch (error: unknown) {
      const apiMessage = (
        error as { response?: { data?: { message?: string } } }
      )?.response?.data?.message;
      Notify({
        message: apiMessage || dictionary.reviewError,
        type: "error",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const startEditReview = (review: CarReview) => {
    if (!review.id) return;
    setEditingReviewId(review.id);
    setEditRating(review.rating);
    setEditUserJob(review.user_job || "");
    setEditContent(review.content || "");
    setDeletingReviewId(null);
  };

  const cancelEditReview = () => {
    setEditingReviewId(null);
  };

  const handleUpdateReview = async (reviewId: number) => {
    if (!editRating || !editContent.trim()) {
      Notify({ message: dictionary.reviewRequired, type: "warning" });
      return;
    }

    setIsUpdating(true);
    try {
      const updated = await updateReview(reviewId, {
        rating: editRating,
        content: editContent.trim(),
        user_job: editUserJob.trim(),
      });
      setListDataCarReview((prev) =>
        prev.map((item) =>
          item.id === reviewId
            ? {
                ...item,
                rating: updated?.rating ?? editRating,
                content: updated?.content ?? editContent.trim(),
                user_job: updated?.user_job ?? editUserJob.trim(),
              }
            : item,
        ),
      );
      setEditingReviewId(null);
      Notify({ message: dictionary.updateReviewSuccess, type: "success" });
      router.refresh();
    } catch (error: unknown) {
      const apiMessage = (
        error as { response?: { data?: { message?: string } } }
      )?.response?.data?.message;
      Notify({
        message: apiMessage || dictionary.reviewError,
        type: "error",
      });
    } finally {
      setIsUpdating(false);
    }
  };

  const handleDeleteReview = async (reviewId: number) => {
    setIsDeleting(true);
    try {
      await deleteReview(reviewId);
      setListDataCarReview((prev) => prev.filter((item) => item.id !== reviewId));
      setTotalCarReview((prev) => Math.max(0, prev - 1));
      setDeletingReviewId(null);
      Notify({ message: dictionary.deleteReviewSuccess, type: "success" });
      await loadEligibilityAndMyReviews();
      router.refresh();
    } catch (error: unknown) {
      const apiMessage = (
        error as { response?: { data?: { message?: string } } }
      )?.response?.data?.message;
      Notify({
        message: apiMessage || dictionary.reviewError,
        type: "error",
      });
    } finally {
      setIsDeleting(false);
    }
  };

  const handleRedirectLogin = () => {
    const callbackUrl = encodeURIComponent(
      window.location.pathname + window.location.search,
    );
    router.push(`/${params}/login?callbackUrl=${callbackUrl}`);
  };

  return (
    <div className="pb-[32px] xs:px-[16px] sm:px-[24px] 1xl:px-0">
      <div className="p-[24px] bg-[#FFFFFF] rounded-[var(--radius-card)]">
        <div className="flex items-center gap-[12px]">
          <p className="text-[20px] text-[#1A202C] font-semibold leading-[25px]">
            {dictionary.reviews}
          </p>
          <p className="text-[14px] text-white font-bold bg-[var(--color-primary)] leading-[17.64px] rounded-[var(--radius-btn)] px-[20px] py-[6px]">
            {totalCarReview}
          </p>
        </div>

        {/* Review Eligibility & Create Form */}
        <div className="mt-6">
          {!user ? (
            <div className="p-4 bg-[#F6F7F9] rounded-[var(--radius-inner)] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <p className="text-[14px] text-[#596780]">
                {dictionary.signInToReview}
              </p>
              <button
                type="button"
                onClick={handleRedirectLogin}
                className="w-fit app-btn-primary px-4 py-2 text-[13px]"
              >
                {dictionary.writeReview}
              </button>
            </div>
          ) : isCheckingEligibility ? (
            <Skeleton
              variant="rounded"
              width="100%"
              height={72}
              sx={{ borderRadius: "var(--radius-inner)" }}
            />
          ) : eligibility?.can_review ? (
            <form
              onSubmit={handleCreateReview}
              className="p-5 bg-[#F6F7F9] rounded-[var(--radius-inner)] space-y-4"
            >
              <p className="text-[16px] font-semibold text-[#1A202C]">
                {dictionary.writeReview}
              </p>

              <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                <div>
                  <label className="block text-[13px] font-medium text-[#596780] mb-1">
                    {dictionary.yourRating}
                  </label>
                  <Rating
                    name="create-review-rating"
                    value={rating}
                    onChange={(_, newValue) => setRating(newValue || 1)}
                    sx={{ fontSize: "28px" }}
                  />
                </div>
                <div className="flex-1">
                  <label className="block text-[13px] font-medium text-[#596780] mb-1">
                    {dictionary.yourJob}
                  </label>
                  <input
                    type="text"
                    value={userJob}
                    onChange={(e) => setUserJob(e.target.value)}
                    placeholder={dictionary.placeholderJob}
                    className="w-full px-3.5 py-2 text-[14px] bg-white border border-[var(--color-border-accent)] rounded-[var(--radius-input)] focus:outline-none focus:border-[var(--color-primary)]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[13px] font-medium text-[#596780] mb-1">
                  {dictionary.reviewContent}
                </label>
                <textarea
                  rows={3}
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder={dictionary.placeholderReview}
                  className="w-full px-3.5 py-2.5 text-[14px] bg-white border border-[var(--color-border-accent)] rounded-[var(--radius-input)] focus:outline-none focus:border-[var(--color-primary)] resize-none"
                />
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="app-btn-primary px-5 py-2.5 text-[14px] disabled:opacity-50"
                >
                  {dictionary.submitReview}
                </button>
              </div>
            </form>
          ) : eligibility ? (
            <div className="p-4 bg-[#F6F7F9] rounded-[var(--radius-inner)]">
              <p className="text-[14px] text-[#596780]">
                {eligibility.has_rented
                  ? dictionary.alreadyReviewed
                  : dictionary.rentToReview}
              </p>
            </div>
          ) : null}
        </div>

        {/* Reviewers */}
        <div className="mt-[28px] mb-[24px] space-y-6">
          {listDataCarReview?.length === 0 ? (
            <p className="text-center text-[14px] text-[#90A3BF] py-4">
              {dictionary.noReviewsYet}
            </p>
          ) : (
            listDataCarReview.map((review, index) => {
              const isEditing =
                review.id !== undefined && editingReviewId === review.id;
              const isConfirmingDelete =
                review.id !== undefined && deletingReviewId === review.id;
              const modifiable = canModifyReview(review);

              return (
                <div
                  key={`${review.id ?? review.user_id}-${index}`}
                  className="pb-6 border-b border-zinc-100 last:border-b-0 last:pb-0"
                >
                  <div className="flex justify-between items-start gap-4">
                    <div className="flex xs:gap-2 sm:gap-4">
                      <img
                        src={review.avatar_url || DefaultAvatar.src}
                        alt={review.user_name || "avatar"}
                        className="xs:w-[44px] sm:w-[52px] xs:h-[44px] sm:h-[52px] rounded-full object-cover shrink-0"
                      />
                      <div>
                        <p className="mb-1 xs:text-[15px] sm:text-[18px] text-[#1A202C] font-bold">
                          {review.user_name}
                        </p>
                        {review.user_job && (
                          <p className="xs:text-[12px] sm:text-[14px] text-[#90A3BF] font-medium">
                            {review.user_job}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-col items-end shrink-0">
                      <p className="text-right xs:text-[12px] sm:text-[13px] text-[#90A3BF] font-medium">
                        {review.created_at}
                      </p>
                      <Rating
                        name="read-only"
                        value={review.rating}
                        readOnly
                        sx={{
                          "&.MuiRating-root": {
                            paddingTop: "4px",
                            fontSize: { sm: "22px", xs: "16px" },
                          },
                        }}
                      />

                      {modifiable && !isEditing && (
                        <div className="mt-2 flex items-center gap-2">
                          {isConfirmingDelete ? (
                            <>
                              <button
                                type="button"
                                disabled={isDeleting}
                                onClick={() =>
                                  review.id && handleDeleteReview(review.id)
                                }
                                className="px-2.5 py-1 text-[12px] font-semibold text-white bg-red-600 hover:bg-red-700 rounded-[var(--radius-btn)] disabled:opacity-50"
                              >
                                {dictionary.confirmDelete}
                              </button>
                              <button
                                type="button"
                                onClick={() => setDeletingReviewId(null)}
                                className="px-2.5 py-1 text-[12px] font-semibold text-[#596780] bg-zinc-100 hover:bg-zinc-200 rounded-[var(--radius-btn)]"
                              >
                                {dictionary.cancel}
                              </button>
                            </>
                          ) : (
                            <>
                              <button
                                type="button"
                                onClick={() => startEditReview(review)}
                                className="inline-flex items-center gap-1 text-[12px] font-medium text-[#596780] hover:text-[var(--color-primary)] transition-colors"
                              >
                                <EditOutlinedIcon sx={{ fontSize: "15px" }} />
                                {dictionary.edit}
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  review.id && setDeletingReviewId(review.id)
                                }
                                className="inline-flex items-center gap-1 text-[12px] font-medium text-red-500 hover:text-red-700 transition-colors"
                              >
                                <DeleteOutlineIcon sx={{ fontSize: "15px" }} />
                                {dictionary.delete}
                              </button>
                            </>
                          )}
                        </div>
                      )}
                    </div>
                  </div>

                  {isEditing ? (
                    <div className="xs:ml-[52px] sm:ml-[68px] mt-4 p-4 bg-[#F6F7F9] rounded-[var(--radius-inner)] space-y-3">
                      <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                        <Rating
                          name="edit-review-rating"
                          value={editRating}
                          onChange={(_, newValue) =>
                            setEditRating(newValue || 1)
                          }
                        />
                        <input
                          type="text"
                          value={editUserJob}
                          onChange={(e) => setEditUserJob(e.target.value)}
                          placeholder={dictionary.placeholderJob}
                          className="flex-1 px-3 py-1.5 text-[13px] bg-white border border-[var(--color-border-accent)] rounded-[var(--radius-input)] focus:outline-none focus:border-[var(--color-primary)]"
                        />
                      </div>
                      <textarea
                        rows={3}
                        value={editContent}
                        onChange={(e) => setEditContent(e.target.value)}
                        className="w-full px-3 py-2 text-[14px] bg-white border border-[var(--color-border-accent)] rounded-[var(--radius-input)] focus:outline-none focus:border-[var(--color-primary)] resize-none"
                      />
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={cancelEditReview}
                          className="px-4 py-1.5 text-[13px] font-semibold text-[#596780] bg-zinc-200 hover:bg-zinc-300 rounded-[var(--radius-btn)]"
                        >
                          {dictionary.cancel}
                        </button>
                        <button
                          type="button"
                          disabled={isUpdating}
                          onClick={() =>
                            review.id && handleUpdateReview(review.id)
                          }
                          className="app-btn-primary px-4 py-1.5 text-[13px] disabled:opacity-50"
                        >
                          {dictionary.save}
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="xs:ml-[52px] sm:ml-[68px] mt-3">
                      <p className="text-[14px] text-[#596780] font-normal leading-[26px]">
                        {review.content}
                      </p>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* Button Show All */}
        {listDataCarReview?.length >= totalCarReview ? null : (
          <div className="flex justify-center">
            <button
              type="button"
              onClick={handleShowMore}
              disabled={isLoadingMore}
              className="flex items-center gap-2 cursor-pointer disabled:opacity-50"
            >
              <span className="text-[15px] text-[#90A3BF] font-semibold">
                {dictionary.showAll}
              </span>
              <KeyboardArrowDownIcon className="text-[#90A3BF]" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
