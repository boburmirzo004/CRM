import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import axiosInstance from '../../axios';
import { API } from '../../endpoints';

// ─── PAYMENTS ────────────────────────────────────

export const usePayments = (params?: {
  payment_type: 'clinic' | 'education';
  status?: string; provider?: string;
  date_from?: string; date_to?: string;
  search?: string; page?: number;
}) => useQuery({
  queryKey: ['payments', params],
  queryFn: async () => {
    const res = await axiosInstance.get(API.SHARED.PAYMENTS, { params });
    return res.data.data || res.data;
  },
  enabled: !!params?.payment_type,
});

export const usePaymentStats = (params?: {
  payment_type?: string; date_from?: string; date_to?: string;
}) => useQuery({
  queryKey: ['payment-stats', params],
  queryFn: async () => {
    const res = await axiosInstance.get(API.SHARED.PAYMENT_STATS, { params });
    return res.data.data || res.data;
  },
  staleTime: 10 * 60 * 1000,
});

export const useCreatePayment = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: unknown) => {
      const res = await axiosInstance.post(API.SHARED.PAYMENT_CREATE, data);
      return res.data.data || res.data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['payments'] });
      qc.invalidateQueries({ queryKey: ['payment-stats'] });
    },
  });
};

export const useOverduePayments = (params?: { group_id?: number; page?: number }) =>
  useQuery({
    queryKey: ['payments-overdue', params],
    queryFn: async () => {
      const res = await axiosInstance.get(API.SHARED.PAYMENT_OVERDUE, { params });
      return res.data.data || res.data;
    },
    staleTime: 5 * 60 * 1000,
  });

// ─── NOTIFICATIONS ───────────────────────────────

export const useNotifications = () => useQuery({
  queryKey: ['notifications'],
  queryFn: async () => {
    const res = await axiosInstance.get(API.SHARED.NOTIFICATIONS);
    return res.data.data || res.data;
  },
  refetchInterval: 30 * 1000,
});

export const useUnreadCount = () => useQuery({
  queryKey: ['notifications-unread-count'],
  queryFn: async () => {
    const res = await axiosInstance.get(API.SHARED.NOTIFICATION_UNREAD_COUNT);
    return res.data.data || res.data;
  },
  refetchInterval: 30 * 1000,
});

export const useMarkNotificationRead = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const res = await axiosInstance.patch(API.SHARED.NOTIFICATION_READ(id));
      return res.data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['notifications'] });
      qc.invalidateQueries({ queryKey: ['notifications-unread-count'] });
    },
  });
};

export const useMarkAllRead = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      const res = await axiosInstance.post(API.SHARED.NOTIFICATION_READ_ALL);
      return res.data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['notifications'] });
      qc.invalidateQueries({ queryKey: ['notifications-unread-count'] });
    },
  });
};

// ─── CHAT ────────────────────────────────────────

export const useChatRooms = () => useQuery({
  queryKey: ['chat-rooms'],
  queryFn: async () => {
    const res = await axiosInstance.get(API.SHARED.CHAT_ROOMS);
    return res.data.data || res.data;
  },
});

export const useCreateChatRoom = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: unknown) => {
      const res = await axiosInstance.post(API.SHARED.CHAT_ROOM_CREATE, data);
      return res.data.data || res.data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['chat-rooms'] }),
  });
};

export const useChatMessages = (roomId: number, params?: { page?: number }) =>
  useQuery({
    queryKey: ['chat-messages', roomId, params],
    queryFn: async () => {
      const res = await axiosInstance.get(API.SHARED.CHAT_MESSAGES(roomId), { params });
      return res.data.data || res.data;
    },
    enabled: !!roomId,
  });
