import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import axiosInstance from '../../axios';
import { API } from '../../endpoints';

// ─── USERS ───────────────────────────────────────

export const useAdminUsers = (params?: {
  user_type?: string; is_active?: boolean;
  role_id?: number; search?: string; page?: number;
}) => useQuery({
  queryKey: ['admin-users', params],
  queryFn: async () => {
    const res = await axiosInstance.get(`/api/v1/auth/admin/users/`, { params });
    return res.data.data || res.data;
  },
});

export const useAdminUser = (id: number) => useQuery({
  queryKey: ['admin-user', id],
  queryFn: async () => {
    const res = await axiosInstance.get(`/api/v1/auth/admin/users/${id}/`);
    return res.data.data || res.data;
  },
  enabled: !!id,
});

export const useCreateAdminUser = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: unknown) => {
      const res = await axiosInstance.post(`/api/v1/auth/admin/users/create/`, data);
      return res.data.data || res.data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin-users'] }),
  });
};

export const useUpdateAdminUser = (id: number) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: unknown) => {
      const res = await axiosInstance.patch(`/api/v1/auth/admin/users/${id}/update/`, data);
      return res.data.data || res.data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-users'] });
      qc.invalidateQueries({ queryKey: ['admin-user', id] });
    },
  });
};

export const useDeleteAdminUser = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      await axiosInstance.delete(`/api/v1/auth/admin/users/${id}/delete/`);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin-users'] }),
  });
};

export const useActivateUser = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      const res = await axiosInstance.post(`/api/v1/auth/admin/users/${id}/activate/`);
      return res.data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin-users'] }),
  });
};

export const useDeactivateUser = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      const res = await axiosInstance.post(`/api/v1/auth/admin/users/${id}/deactivate/`);
      return res.data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin-users'] }),
  });
};

export const useUpdateUserRoles = (userId: number) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: { role_ids: number[]; action: 'add' | 'remove' | 'set' }) => {
      const res = await axiosInstance.patch(
        `/api/v1/auth/admin/users/${userId}/roles/`, data
      );
      return res.data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-user', userId] });
    },
  });
};

// ─── ROLES ───────────────────────────────────────

export const useRoles = (params?: {
  role_type?: string; is_active?: boolean; search?: string;
}) => useQuery({
  queryKey: ['roles', params],
  queryFn: async () => {
    const res = await axiosInstance.get(`/api/v1/auth/admin/roles/`, { params });
    return res.data.data || res.data;
  },
});

export const useRole = (id: number) => useQuery({
  queryKey: ['role', id],
  queryFn: async () => {
    const res = await axiosInstance.get(`/api/v1/auth/admin/roles/${id}/`);
    return res.data.data || res.data;
  },
  enabled: !!id,
});

export const useCreateRole = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: unknown) => {
      const res = await axiosInstance.post(`/api/v1/auth/admin/roles/create/`, data);
      return res.data.data || res.data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['roles'] }),
  });
};

export const useUpdateRole = (id: number) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: unknown) => {
      const res = await axiosInstance.patch(`/api/v1/auth/admin/roles/${id}/update/`, data);
      return res.data.data || res.data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['roles'] });
      qc.invalidateQueries({ queryKey: ['role', id] });
    },
  });
};

export const useDeleteRole = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      await axiosInstance.delete(`/api/v1/auth/admin/roles/${id}/delete/`);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['roles'] }),
  });
};

export const useUpdateRolePermissions = (roleId: number) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: {
      permission_ids: number[];
      action: 'add' | 'remove' | 'set';
    }) => {
      const res = await axiosInstance.patch(
        `/api/v1/auth/admin/roles/${roleId}/permissions/`, data
      );
      return res.data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['role', roleId] });
      qc.invalidateQueries({ queryKey: ['roles'] });
    },
  });
};

// ─── PERMISSIONS ─────────────────────────────────

export const usePermissions = (params?: { module?: string; search?: string }) =>
  useQuery({
    queryKey: ['permissions', params],
    queryFn: async () => {
      const res = await axiosInstance.get(`/api/v1/auth/admin/permissions/`, { params });
      return res.data.data || res.data;
    },
    staleTime: 10 * 60 * 1000,
  });

export const usePermissionTree = () => useQuery({
  queryKey: ['permissions-tree'],
  queryFn: async () => {
    const res = await axiosInstance.get(`/api/v1/auth/admin/permissions/tree/`);
    return res.data.data || res.data;
  },
  staleTime: 10 * 60 * 1000,
});

// ─── ORGANIZATIONS ───────────────────────────────

export const useOrganizations = (params?: {
  org_type?: string; is_active?: boolean; search?: string;
}) => useQuery({
  queryKey: ['organizations', params],
  queryFn: async () => {
    const res = await axiosInstance.get(API.ORGANIZATIONS.LIST, { params });
    return res.data.data || res.data;
  },
});

export const useCreateOrganization = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: unknown) => {
      const res = await axiosInstance.post(API.ORGANIZATIONS.CREATE, data);
      return res.data.data || res.data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['organizations'] }),
  });
};

export const useUpdateOrganization = (id: number) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: unknown) => {
      const res = await axiosInstance.patch(API.ORGANIZATIONS.UPDATE(id), data);
      return res.data.data || res.data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['organizations'] });
    },
  });
};

export const useActivateOrganization = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      const res = await axiosInstance.post(API.ORGANIZATIONS.ACTIVATE(id));
      return res.data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['organizations'] }),
  });
};

export const useDeactivateOrganization = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      const res = await axiosInstance.post(API.ORGANIZATIONS.DEACTIVATE(id));
      return res.data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['organizations'] }),
  });
};
