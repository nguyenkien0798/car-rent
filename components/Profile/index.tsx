"use client";

import React, { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { CircularProgress, Skeleton } from "@mui/material";
import CameraAltOutlinedIcon from "@mui/icons-material/CameraAltOutlined";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import PersonOutlineIcon from "@mui/icons-material/PersonOutline";
import { getDictionary } from "@/get-dictionary";
import { RootState } from "@/redux/store";
import { getCurrentUserSuccess } from "@/redux/slice/auth";
import {
  changePassword,
  getMe,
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
  const { user, isLoadingUser } = useSelector((state: RootState) => state.auth);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [fullName, setFullName] = useState<string>("");
  const [phone, setPhone] = useState<string>("");
  const [isSavingProfile, setIsSavingProfile] = useState<boolean>(false);
  const [isUploadingAvatar, setIsUploadingAvatar] = useState<boolean>(false);

  const [currentPassword, setCurrentPassword] = useState<string>("");
  const [newPassword, setNewPassword] = useState<string>("");
  const [confirmPassword, setConfirmPassword] = useState<string>("");
  const [passwordError, setPasswordError] = useState<string>("");
  const [isChangingPassword, setIsChangingPassword] = useState<boolean>(false);

  useEffect(() => {
    if (user) {
      setFullName(user.full_name || "");
      setPhone(user.phone || "");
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
    </div>
  );
}
