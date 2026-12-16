import { Pagination } from "./common";

export interface NotificationItem {
  id: number;
  type: string;
  title: string;
  message: string;
  link?: string;
  is_read: boolean;
  created_at: string;
}

export interface NotificationListData {
  items: NotificationItem[];
  unread_count: number;
  pagination: Pagination;
}
