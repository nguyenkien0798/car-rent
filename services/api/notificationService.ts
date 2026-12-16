import { instance } from "../axios";
import { NotificationListData } from "@/types/notification";

export const getNotifications = async (params?: {
  page?: number;
  limit?: number;
}): Promise<NotificationListData> => {
  const response = await instance.get("/v1/notifications", {
    params: {
      page: params?.page ?? 1,
      limit: params?.limit ?? 15,
    },
  });
  return response.data.data;
};

export const markNotificationRead = async (
  notificationId: number,
): Promise<void> => {
  await instance.patch(`/v1/notifications/${notificationId}/read`);
};

export const markAllNotificationsRead = async (): Promise<void> => {
  await instance.patch("/v1/notifications/read-all");
};
