import { instance } from "../axios";

export interface SupportMessage {
  id: number;
  conversation_id: number;
  sender_id: string | number;
  sender_role: "user" | "admin";
  sender_name: string;
  sender_avatar?: string | null;
  content?: string | null;
  attachment_url?: string | null;
  order_id?: number | null;
  order_code?: string | null;
  is_read?: boolean;
  created_at: string;
}

export interface SupportConversationUser {
  id: string | number;
  full_name: string;
  email?: string;
  phone?: string | null;
  avatar_url?: string | null;
}

export interface SupportConversation {
  id: number;
  user_id: string | number;
  status: "open" | "closed";
  last_message?: string | null;
  last_message_at?: string | null;
  unread_by_admin: number;
  unread_by_user: number;
  user?: SupportConversationUser;
  created_at?: string;
  updated_at?: string;
}

export interface SupportConversationResponse {
  conversation: SupportConversation;
  messages: {
    items: SupportMessage[];
    pagination: {
      total: number;
      limit: number;
      offset: number;
    };
  };
}

export interface AdminSupportConversationsResponse {
  items: SupportConversation[];
  total_unread_conversations: number;
  pagination: {
    total: number;
    limit: number;
    offset: number;
  };
}

export interface SupportSsePayload {
  conversation_id: number;
  user_id: string | number;
  message: SupportMessage;
  unread_by_admin: number;
  unread_by_user: number;
}

/* ---------------- User Support Chat ---------------- */

export const getMySupportConversation = async (params?: {
  limit?: number;
  offset?: number;
}): Promise<SupportConversationResponse> => {
  const response = await instance.get("/v1/support/conversation", {
    params: {
      limit: params?.limit ?? 50,
      offset: params?.offset ?? 0,
    },
  });
  return response.data.data;
};

export const sendSupportMessage = async (payload: {
  content?: string;
  order_id?: number | string | null;
  file?: File | null;
}): Promise<SupportMessage> => {
  if (payload.file) {
    const formData = new FormData();
    if (payload.content?.trim()) {
      formData.append("content", payload.content.trim());
    }
    if (payload.order_id) {
      formData.append("order_id", String(payload.order_id));
    }
    formData.append("file", payload.file);
    const response = await instance.post("/v1/support/messages", formData);
    return response.data.data;
  }

  const response = await instance.post("/v1/support/messages", {
    content: payload.content?.trim() || "",
    ...(payload.order_id ? { order_id: Number(payload.order_id) } : {}),
  });
  return response.data.data;
};

export const markSupportConversationRead = async (): Promise<void> => {
  await instance.patch("/v1/support/conversation/read");
};

/* ---------------- Admin Support Inbox ---------------- */

export const getAdminSupportConversations = async (params?: {
  page?: number;
  limit?: number;
  search?: string;
  unread_only?: boolean;
}): Promise<AdminSupportConversationsResponse> => {
  const response = await instance.get("/v1/admin/support/conversations", {
    params: {
      page: params?.page ?? 1,
      limit: params?.limit ?? 30,
      search: params?.search?.trim() || undefined,
      unread_only: params?.unread_only ? "true" : undefined,
    },
  });
  return response.data.data;
};

export const getAdminSupportMessages = async (
  conversationId: number | string,
  params?: { limit?: number; offset?: number },
): Promise<{
  conversation?: SupportConversation;
  items: SupportMessage[];
  pagination: { total: number; limit: number; offset: number };
}> => {
  const response = await instance.get(
    `/v1/admin/support/conversations/${conversationId}/messages`,
    {
      params: {
        limit: params?.limit ?? 50,
        offset: params?.offset ?? 0,
      },
    },
  );
  return response.data.data;
};

export const sendAdminSupportMessage = async (
  conversationId: number | string,
  payload: {
    content?: string;
    order_id?: number | string | null;
    file?: File | null;
  },
): Promise<SupportMessage> => {
  if (payload.file) {
    const formData = new FormData();
    if (payload.content?.trim()) {
      formData.append("content", payload.content.trim());
    }
    if (payload.order_id) {
      formData.append("order_id", String(payload.order_id));
    }
    formData.append("file", payload.file);
    const response = await instance.post(
      `/v1/admin/support/conversations/${conversationId}/messages`,
      formData,
    );
    return response.data.data;
  }

  const response = await instance.post(
    `/v1/admin/support/conversations/${conversationId}/messages`,
    {
      content: payload.content?.trim() || "",
      ...(payload.order_id ? { order_id: Number(payload.order_id) } : {}),
    },
  );
  return response.data.data;
};

export const markAdminSupportRead = async (
  conversationId: number | string,
): Promise<void> => {
  await instance.patch(
    `/v1/admin/support/conversations/${conversationId}/read`,
  );
};
