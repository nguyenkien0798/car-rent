"use client";

import React, { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { CircularProgress, Skeleton } from "@mui/material";
import CameraAltOutlinedIcon from "@mui/icons-material/CameraAltOutlined";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import PersonOutlineIcon from "@mui/icons-material/PersonOutline";
import BadgeOutlinedIcon from "@mui/icons-material/BadgeOutlined";
import CloudUploadOutlinedIcon from "@mui/icons-material/CloudUploadOutlined";
import WorkspacePremiumOutlinedIcon from "@mui/icons-material/WorkspacePremiumOutlined";
import Link from "next/link";
import { useParams } from "next/navigation";
import dayjs from "dayjs";
import { getDictionary } from "@/get-dictionary";
import { RootState } from "@/redux/store";
import { getCurrentUserSuccess } from "@/redux/slice/auth";
import { LoyaltySummary } from "@/types/auth";
import {
  changePassword,
  getMe,
  getMyLoyalty,
  submitKyc,
  updateProfile,
  uploadAvatar,
} from "@/services/api/authService";
import Notify from "../Notify";
import DefaultAvatar from "../../public/images/avatar-default.png";

export default function Profile({
  dictionary,
}: {
  dictionary: Awaited<ReturnType<typeof getDictionary>>["profile"];
}) {
  const dispatch = useDispatch();
  const routeParams = useParams<{ lang?: string }>();
  const lang = routeParams?.lang === "en" ? "en" : "vi";
  const isVi = lang !== "en";
  const { user, isLoadingUser } = useSelector((state: RootState) => state.auth);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const kycFileInputRef = useRef<HTMLInputElement | null>(null);

  const [fullName, setFullName] = useState<string>("");
  const [phone, setPhone] = useState<string>("");
  const [isSavingProfile, setIsSavingProfile] = useState<boolean>(false);
  const [isUploadingAvatar, setIsUploadingAvatar] = useState<boolean>(false);

  const [licenseNumber, setLicenseNumber] = useState<string>("");
  const [kycFile, setKycFile] = useState<File | null>(null);
  const [kycPreviewUrl, setKycPreviewUrl] = useState<string>("");
  const [kycConsent, setKycConsent] = useState<boolean>(false);
  const [isSubmittingKyc, setIsSubmittingKyc] = useState<boolean>(false);
  const [loyalty, setLoyalty] = useState<LoyaltySummary | null>(null);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    getMyLoyalty()
      .then((res) => {
        if (!cancelled) setLoyalty(res);
      })
      .catch(() => {
        if (!cancelled) setLoyalty(null);
      });
    return () => {
      cancelled = true;
    };
  }, [user]);

  const [currentPassword, setCurrentPassword] = useState<string>("");
  const [newPassword, setNewPassword] = useState<string>("");
  const [confirmPassword, setConfirmPassword] = useState<string>("");
  const [passwordError, setPasswordError] = useState<string>("");
  const [isChangingPassword, setIsChangingPassword] = useState<boolean>(false);

  useEffect(() => {
    if (user) {
      setFullName(user.full_name || "");
      setPhone(user.phone || "");
      setLicenseNumber(user.license_number || "");
    } else if (!isLoadingUser) {
      getMe()
        .then((me) => {
          if (me) {
            dispatch(getCurrentUserSuccess(me));
          }
        })
        .catch(() => {
          // Handled by axios interceptor
        });
    }
  }, [user, isLoadingUser, dispatch]);

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || isUploadingAvatar) return;

    setIsUploadingAvatar(true);
    try {
      const updatedUser = await uploadAvatar(file);
      if (updatedUser) {
        dispatch(getCurrentUserSuccess(updatedUser));
      }
      Notify({ message: dictionary.avatarSuccess, type: "success" });
    } catch (error: unknown) {
      const apiMsg = (error as { response?: { data?: { message?: string } } })
        ?.response?.data?.message;
      Notify({ message: apiMsg || "Upload failed", type: "error" });
    } finally {
      setIsUploadingAvatar(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || isSavingProfile) return;

    setIsSavingProfile(true);
    try {
      const updatedUser = await updateProfile({
        full_name: fullName.trim(),
        phone: phone.trim(),
      });
      if (updatedUser) {
        dispatch(getCurrentUserSuccess(updatedUser));
      }
      Notify({ message: dictionary.updateSuccess, type: "success" });
    } catch (error: unknown) {
      const apiMsg = (error as { response?: { data?: { message?: string } } })
        ?.response?.data?.message;
      Notify({ message: apiMsg || "Update failed", type: "error" });
    } finally {
      setIsSavingProfile(false);
    }
  };

  const handleKycFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setKycFile(file);
    setKycPreviewUrl(URL.createObjectURL(file));
  };

  const handleSubmitKyc = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!licenseNumber.trim()) {
      Notify({
        message: isVi
          ? "Vui lòng nhập số GPLX / CCCD"
          : "Please enter your license number",
        type: "warning",
      });
      return;
    }
    if (!kycFile) {
      Notify({
        message: isVi
          ? "Vui lòng chọn ảnh chụp GPLX / CCCD"
          : "Please select a photo of your license/ID",
        type: "warning",
      });
      return;
    }
    if (!kycConsent) {
      Notify({
        message: isVi
          ? "Vui lòng đồng ý với Chính sách bảo vệ dữ liệu cá nhân trước khi gửi hồ sơ"
          : "Please agree to the Personal Data Protection Policy before submitting",
        type: "warning",
      });
      return;
    }

    setIsSubmittingKyc(true);
    try {
      const updatedUser = await submitKyc(licenseNumber, kycFile);
      if (updatedUser) {
        dispatch(getCurrentUserSuccess(updatedUser));
      }
      setKycFile(null);
      setKycPreviewUrl("");
      setKycConsent(false);
      if (kycFileInputRef.current) kycFileInputRef.current.value = "";
      Notify({
        message: isVi
          ? "Đã gửi hồ sơ xác minh GPLX thành công! Vui lòng chờ Admin duyệt."
          : "Verification submitted successfully! Waiting for admin approval.",
        type: "success",
      });
    } catch (error: unknown) {
      const apiMsg = (error as { response?: { data?: { message?: string } } })
        ?.response?.data?.message;
      Notify({
        message:
          apiMsg ||
          (isVi ? "Gửi hồ sơ KYC thất bại" : "Failed to submit KYC"),
        type: "error",
      });
    } finally {
      setIsSubmittingKyc(false);
    }
  };

  const kycStatus = user?.kyc_status || "none";
  const kycBadgeMap = {
    none: {
      label: isVi ? "Chưa xác minh" : "Not Verified",
      cls: "bg-zinc-100 text-[#596780] border-zinc-200",
    },
    pending: {
      label: isVi ? "Đang chờ duyệt" : "Pending Review",
      cls: "bg-[#FFF3EB] text-[#C85312] border-[#FED7AA]",
    },
    approved: {
      label: isVi ? "Đã xác minh" : "Verified",
      cls: "bg-[#E8F7F8] text-[#0E7C84] border-[#A7F3D0]",
    },
    rejected: {
      label: isVi ? "Bị từ chối" : "Rejected",
      cls: "bg-[#FEF2F2] text-[#B91C1C] border-[#FECACA]",
    },
  } as const;
  const currentKycBadge = kycBadgeMap[kycStatus] ?? kycBadgeMap.none;

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError("");

    if (newPassword.length < 8) {
      setPasswordError(dictionary.passwordMinLength);
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError(dictionary.passwordMismatch);
      return;
    }

    setIsChangingPassword(true);
    try {
      await changePassword({
        current_password: currentPassword,
        new_password: newPassword,
      });
      Notify({ message: dictionary.changePasswordSuccess, type: "success" });
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (error: unknown) {
      const apiMsg = (error as { response?: { data?: { message?: string } } })
        ?.response?.data?.message;
      setPasswordError(apiMsg || "Failed to change password");
      Notify({
        message: apiMsg || "Failed to change password",
        type: "error",
      });
    } finally {
      setIsChangingPassword(false);
    }
  };

  if (!user && isLoadingUser) {
    return (
      <div className="max-w-[960px] mx-auto py-8 px-4 sm:px-6 space-y-6">
        <Skeleton variant="text" width={200} height={40} />
        <Skeleton
          variant="rounded"
          width="100%"
          height={240}
          sx={{ borderRadius: "20px" }}
        />
        <Skeleton
          variant="rounded"
          width="100%"
          height={240}
          sx={{ borderRadius: "20px" }}
        />
      </div>
    );
  }

  return (
    <div className="max-w-[960px] mx-auto py-8 px-4 sm:px-6 space-y-6">
      <h1 className="app-title font-extrabold text-[#2B2D33]">
        {dictionary.title}
      </h1>

      {/* Avatar & Personal Info Card */}
      <div className="bg-white rounded-[var(--radius-card)] border border-[#F3E5D8] shadow-sm p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-center gap-6 pb-6 border-b border-zinc-100">
          <div className="relative w-24 h-24 shrink-0">
            <img
              src={user?.avatar_url || DefaultAvatar.src}
              alt={user?.full_name || "Avatar"}
              className="w-24 h-24 rounded-full object-cover border-2 border-[#F3D1BA]"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={isUploadingAvatar}
              aria-label={dictionary.uploadAvatar}
              className="absolute bottom-0 right-0 w-8 h-8 rounded-full bg-[#EA6A1F] hover:bg-[#D45A14] text-white flex items-center justify-center shadow-md transition-colors cursor-pointer disabled:opacity-60"
            >
              {isUploadingAvatar ? (
                <CircularProgress size={14} color="inherit" />
              ) : (
                <CameraAltOutlinedIcon sx={{ fontSize: "16px" }} />
              )}
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleAvatarChange}
            />
          </div>

          <div className="min-w-0">
            <p className="text-[20px] font-bold text-[#2B2D33] truncate">
              {user?.full_name}
            </p>
            <p className="text-[14px] text-[#6B7280] truncate">{user?.email}</p>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={isUploadingAvatar}
              className="mt-2.5 text-[13px] font-semibold text-[#139BA4] hover:text-[#0E7F87] cursor-pointer disabled:opacity-60"
            >
              {dictionary.uploadAvatar}
            </button>
          </div>
        </div>

        <form onSubmit={handleUpdateProfile} className="mt-6 space-y-5">
          <div className="flex items-center gap-2 text-[#2B2D33]">
            <PersonOutlineIcon sx={{ fontSize: "20px", color: "#EA6A1F" }} />
            <h2 className="text-[16px] font-bold">{dictionary.personalInfo}</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[13px] font-semibold text-[#596780] mb-1.5">
                {dictionary.fullName}
              </label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full h-[42px] px-3.5 text-[14px] text-[#2B2D33] bg-[#FAF8F5] border border-zinc-200 rounded-[var(--radius-input)] focus:outline-none focus:border-[#EA6A1F]"
              />
            </div>

            <div>
              <label className="block text-[13px] font-semibold text-[#596780] mb-1.5">
                {dictionary.phone}
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder={dictionary.placeholderPhone}
                className="w-full h-[42px] px-3.5 text-[14px] text-[#2B2D33] bg-[#FAF8F5] border border-zinc-200 rounded-[var(--radius-input)] focus:outline-none focus:border-[#EA6A1F]"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-[13px] font-semibold text-[#596780] mb-1.5">
                {dictionary.email}
              </label>
              <input
                type="email"
                value={user?.email || ""}
                disabled
                className="w-full h-[42px] px-3.5 text-[14px] text-[#9CA3AF] bg-zinc-100 border border-zinc-200 rounded-[var(--radius-input)] cursor-not-allowed"
              />
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={isSavingProfile}
              className="app-btn-primary px-6 gap-2 cursor-pointer disabled:opacity-60"
            >
              {isSavingProfile && (
                <CircularProgress size={16} color="inherit" />
              )}
              <span>{dictionary.saveChanges}</span>
            </button>
          </div>
        </form>
      </div>

      {/* Change Password Card */}
      <div className="bg-white rounded-[var(--radius-card)] border border-[#F3E5D8] shadow-sm p-6 sm:p-8">
        <form onSubmit={handleChangePassword} className="space-y-5">
          <div className="flex items-center gap-2 text-[#2B2D33]">
            <LockOutlinedIcon sx={{ fontSize: "20px", color: "#EA6A1F" }} />
            <h2 className="text-[16px] font-bold">
              {dictionary.changePassword}
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-[13px] font-semibold text-[#596780] mb-1.5">
                {dictionary.currentPassword}
              </label>
              <input
                type="password"
                required
                value={currentPassword}
                onChange={(e) => {
                  setCurrentPassword(e.target.value);
                  setPasswordError("");
                }}
                className="w-full h-[42px] px-3.5 text-[14px] text-[#2B2D33] bg-[#FAF8F5] border border-zinc-200 rounded-[var(--radius-input)] focus:outline-none focus:border-[#EA6A1F]"
              />
            </div>

            <div>
              <label className="block text-[13px] font-semibold text-[#596780] mb-1.5">
                {dictionary.newPassword}
              </label>
              <input
                type="password"
                required
                value={newPassword}
                onChange={(e) => {
                  setNewPassword(e.target.value);
                  setPasswordError("");
                }}
                className="w-full h-[42px] px-3.5 text-[14px] text-[#2B2D33] bg-[#FAF8F5] border border-zinc-200 rounded-[var(--radius-input)] focus:outline-none focus:border-[#EA6A1F]"
              />
            </div>

            <div>
              <label className="block text-[13px] font-semibold text-[#596780] mb-1.5">
                {dictionary.confirmPassword}
              </label>
              <input
                type="password"
                required
                value={confirmPassword}
                onChange={(e) => {
                  setConfirmPassword(e.target.value);
                  setPasswordError("");
                }}
                className="w-full h-[42px] px-3.5 text-[14px] text-[#2B2D33] bg-[#FAF8F5] border border-zinc-200 rounded-[var(--radius-input)] focus:outline-none focus:border-[#EA6A1F]"
              />
            </div>
          </div>

          {passwordError && (
            <p className="text-[13px] font-medium text-red-600">
              {passwordError}
            </p>
          )}

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={isChangingPassword}
              className="app-btn-primary px-6 gap-2 cursor-pointer disabled:opacity-60"
            >
              {isChangingPassword && (
                <CircularProgress size={16} color="inherit" />
              )}
              <span>{dictionary.changePassword}</span>
            </button>
          </div>
        </form>
      </div>

      {/* Driver License & Identity Verification Card */}
      <div
        id="verify-license"
        className="app-card p-6 sm:p-8 border border-[#F3E5D8] shadow-sm"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <div className="flex items-center gap-2">
            <BadgeOutlinedIcon sx={{ color: "#139BA4", fontSize: "22px" }} />
            <h2 className="text-[18px] font-bold text-[#2B2D33]">
              {isVi
                ? "Xác minh GPLX & Danh tính"
                : "Driver's License & Identity Verification"}
            </h2>
          </div>

          <span
            className={`px-3 py-1 rounded-full text-[12px] font-bold border ${currentKycBadge.cls}`}
          >
            {currentKycBadge.label}
          </span>
        </div>

        <p className="mb-4 text-[13px] text-[#596780] leading-relaxed">
          {isVi
            ? "Thông tin GPLX/CCCD của bạn được mã hóa, chỉ sử dụng để xác minh đủ điều kiện lái xe tự lái và không chia sẻ cho bên thứ ba trái phép."
            : "Your license/ID information is encrypted, used solely to verify self-drive rental eligibility, and never shared with unauthorized third parties."}
        </p>

        {kycStatus === "rejected" && user?.kyc_note && (
          <div className="mb-4 p-3.5 rounded-[var(--radius-inner)] bg-[#FEF2F2] border border-[#FECACA] text-[13px] text-[#B91C1C]">
            <span className="font-bold">
              {isVi ? "Lý do từ chối: " : "Rejection reason: "}
            </span>
            {user.kyc_note}
          </div>
        )}

        {kycStatus === "approved" && (
          <div className="mb-4 p-3.5 rounded-[var(--radius-inner)] bg-[#E8F7F8] border border-[#A7F3D0] text-[13px] text-[#0E7C84]">
            {isVi
              ? "Tài khoản của bạn đã được xác minh GPLX thành công. Bạn có thể thuê xe tự lái nhanh chóng."
              : "Your driver's license has been verified. You're ready for seamless self-drive rentals."}
          </div>
        )}

        {(kycPreviewUrl || user?.license_image_url) && (
          <div className="mb-5">
            <p className="text-[12px] font-semibold text-[#6B7280] mb-2">
              {isVi ? "Ảnh GPLX / CCCD hiện tại:" : "Current License / ID Photo:"}
            </p>
            <img
              src={kycPreviewUrl || user?.license_image_url || ""}
              alt="License preview"
              className="w-full max-w-[320px] h-[180px] object-cover rounded-[var(--radius-inner)] border border-[#F3E5D8] bg-[#FAF8F5]"
            />
          </div>
        )}

        {kycStatus !== "approved" && (
          <form onSubmit={handleSubmitKyc} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[13px] font-semibold text-[#596780] mb-1.5">
                  {isVi ? "Số GPLX / CCCD *" : "License / ID Number *"}
                </label>
                <input
                  type="text"
                  required
                  value={licenseNumber}
                  onChange={(e) => setLicenseNumber(e.target.value)}
                  placeholder={isVi ? "VD: 790123456789" : "e.g. 790123456789"}
                  className="w-full h-[42px] px-3.5 text-[14px] text-[#2B2D33] bg-[#FAF8F5] border border-zinc-200 rounded-[var(--radius-input)] focus:outline-none focus:border-[#EA6A1F]"
                />
              </div>

              <div>
                <label className="block text-[13px] font-semibold text-[#596780] mb-1.5">
                  {isVi ? "Ảnh chụp GPLX / CCCD *" : "Upload License Photo *"}
                </label>
                <input
                  ref={kycFileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleKycFileChange}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => kycFileInputRef.current?.click()}
                  className="w-full h-[42px] px-4 inline-flex items-center justify-center gap-2 rounded-[var(--radius-input)] bg-[#FAF8F5] hover:bg-[#FFF3EB] border border-dashed border-[#EA6A1F] text-[13px] font-semibold text-[#EA6A1F] transition-colors cursor-pointer"
                >
                  <CloudUploadOutlinedIcon sx={{ fontSize: "18px" }} />
                  <span className="truncate">
                    {kycFile
                      ? kycFile.name
                      : isVi
                        ? "Chọn ảnh GPLX / CCCD"
                        : "Choose License Photo"}
                  </span>
                </button>
              </div>
            </div>

            <label className="flex items-start gap-2.5 p-3.5 rounded-[var(--radius-inner)] bg-[#FAF8F5] border border-[#F3EAE2] cursor-pointer">
              <input
                type="checkbox"
                checked={kycConsent}
                onChange={(e) => setKycConsent(e.target.checked)}
                className="mt-0.5 accent-[#EA6A1F] w-4 h-4 shrink-0"
              />
              <span className="text-[12.5px] text-[#4B5563] leading-relaxed">
                {isVi ? (
                  <>
                    Tôi xác nhận giấy tờ cung cấp là chính chủ và đồng ý cho
                    RentGo thu thập, lưu trữ, xử lý thông tin GPLX/CCCD phục vụ
                    mục đích xác minh thuê xe tự lái theo{" "}
                    <Link
                      href={`/${lang}/policy#personal-data`}
                      className="font-semibold text-[#EA6A1F] hover:underline"
                    >
                      Chính sách bảo vệ dữ liệu cá nhân
                    </Link>{" "}
                    (Nghị định 13/2023/NĐ-CP). Tôi có quyền yêu cầu chỉnh sửa
                    hoặc xóa dữ liệu bất cứ lúc nào.
                  </>
                ) : (
                  <>
                    I confirm these documents belong to me and consent to RentGo
                    collecting and processing my driver&apos;s license/ID solely
                    for rental verification under the{" "}
                    <Link
                      href={`/${lang}/policy#personal-data`}
                      className="font-semibold text-[#EA6A1F] hover:underline"
                    >
                      Personal Data Protection Policy
                    </Link>
                    . I may request modification or deletion of my data at any
                    time.
                  </>
                )}
              </span>
            </label>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={isSubmittingKyc || !kycConsent}
                className="app-btn-primary px-6 gap-2 cursor-pointer disabled:opacity-60"
              >
                {isSubmittingKyc && (
                  <CircularProgress size={16} color="inherit" />
                )}
                <span>
                  {kycStatus === "pending"
                    ? isVi
                      ? "Cập nhật hồ sơ xác minh"
                      : "Update Verification"
                    : isVi
                      ? "Gửi xác minh GPLX"
                      : "Submit Verification"}
                </span>
              </button>
            </div>
          </form>
        )}
      </div>

      {/* Loyalty Points Card */}
      <div className="app-card p-6 sm:p-8 border border-[#F3E5D8] shadow-sm">
        {(() => {
          const pts = loyalty?.points ?? user?.loyalty_points ?? 0;
          const tier =
            loyalty?.tier ??
            (pts >= 5000 ? "gold" : pts >= 1000 ? "silver" : "bronze");
          const tierMeta = {
            bronze: {
              label: isVi ? "Hạng Đồng" : "Bronze Tier",
              cls: "bg-[#FFF3EB] text-[#B45309] border-[#FDE68A]",
              nextTarget: 1000,
              nextLabel: isVi ? "Bạc" : "Silver",
            },
            silver: {
              label: isVi ? "Hạng Bạc" : "Silver Tier",
              cls: "bg-zinc-100 text-[#374151] border-zinc-300",
              nextTarget: 5000,
              nextLabel: isVi ? "Vàng" : "Gold",
            },
            gold: {
              label: isVi ? "Hạng Vàng" : "Gold Tier",
              cls: "bg-[#FEF9C3] text-[#A16207] border-[#FDE047]",
              nextTarget: 5000,
              nextLabel: isVi ? "Tối đa" : "Max",
            },
          }[tier];
          const progressPct =
            tier === "gold"
              ? 100
              : Math.min(100, Math.round((pts / tierMeta.nextTarget) * 100));

          return (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
                <div className="flex items-center gap-2">
                  <WorkspacePremiumOutlinedIcon
                    sx={{ color: "#EA6A1F", fontSize: "24px" }}
                  />
                  <h2 className="text-[18px] font-bold text-[#2B2D33]">
                    {isVi ? "Điểm thưởng thành viên" : "Loyalty Points"}
                  </h2>
                </div>
                <span
                  className={`px-3 py-1 rounded-full text-[12px] font-bold border ${tierMeta.cls}`}
                >
                  {tierMeta.label}
                </span>
              </div>

              <div className="p-4 sm:p-5 rounded-[var(--radius-inner)] bg-gradient-to-r from-[#FFF7F0] to-[#F2FAFA] border border-[#F3EAE2]">
                <div className="flex flex-wrap items-baseline justify-between gap-3">
                  <div>
                    <p className="text-[12px] font-semibold text-[#6B7280]">
                      {isVi ? "Điểm khả dụng" : "Available Points"}
                    </p>
                    <p className="text-[28px] font-extrabold text-[#EA6A1F]">
                      {pts.toLocaleString()}{" "}
                      <span className="text-[13px] font-semibold text-[#596780]">
                        {isVi ? "điểm" : "pts"} (&asymp; $
                        {(pts / 100).toFixed(2)})
                      </span>
                    </p>
                  </div>
                  <p className="text-[12px] text-[#596780]">
                    {isVi
                      ? "100 điểm = $1 giảm giá khi đặt xe"
                      : "100 pts = $1 checkout discount"}
                  </p>
                </div>

                <div className="mt-4">
                  <div className="flex justify-between text-[12px] font-medium text-[#596780] mb-1.5">
                    <span>
                      {tier === "gold"
                        ? isVi
                          ? "Bạn đã đạt hạng cao nhất!"
                          : "You reached the highest tier!"
                        : isVi
                          ? `Tiến trình lên hạng ${tierMeta.nextLabel}`
                          : `Progress to ${tierMeta.nextLabel}`}
                    </span>
                    <span className="font-bold text-[#2B2D33]">
                      {pts.toLocaleString()} /{" "}
                      {tierMeta.nextTarget.toLocaleString()}
                    </span>
                  </div>
                  <div className="h-2.5 w-full rounded-full bg-white overflow-hidden border border-[#F3EAE2]">
                    <div
                      style={{ width: `${progressPct}%` }}
                      className="h-full rounded-full bg-gradient-to-r from-[#EA6A1F] to-[#139BA4] transition-all"
                    />
                  </div>
                </div>
              </div>

              {(loyalty?.history?.length ?? 0) > 0 && (
                <div className="mt-5">
                  <p className="text-[14px] font-bold text-[#2B2D33] mb-3">
                    {isVi ? "Lịch sử điểm thưởng" : "Points History"}
                  </p>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-[#F3EAE2] text-[12px] uppercase text-[#6B7280]">
                          <th className="py-2 px-2 font-semibold">
                            {isVi ? "Mô tả" : "Description"}
                          </th>
                          <th className="py-2 px-2 font-semibold">
                            {isVi ? "Ngày" : "Date"}
                          </th>
                          <th className="py-2 px-2 font-semibold text-right">
                            {isVi ? "Điểm" : "Points"}
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {loyalty!.history.slice(0, 10).map((tx) => (
                          <tr
                            key={tx.id}
                            className="border-b border-zinc-100 last:border-none text-[13px]"
                          >
                            <td className="py-2.5 px-2 text-[#2B2D33] font-medium">
                              {tx.description}
                            </td>
                            <td className="py-2.5 px-2 text-[#6B7280] text-[12px] whitespace-nowrap">
                              {dayjs(tx.created_at).format("DD/MM/YYYY HH:mm")}
                            </td>
                            <td
                              className={`py-2.5 px-2 text-right font-bold whitespace-nowrap ${
                                tx.type === "earn"
                                  ? "text-[#139BA4]"
                                  : "text-[#EA6A1F]"
                              }`}
                            >
                              {tx.type === "earn" ? "+" : "-"}
                              {Math.abs(tx.points).toLocaleString()}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </>
          );
        })()}
      </div>
    </div>
  );
}
