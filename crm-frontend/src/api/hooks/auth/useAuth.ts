import { useMutation, useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import axiosInstance from '../../axios';
import { API } from '../../endpoints';
import { useAuthStore } from '../../../store/authStore';
import type {
  SendCodeRequest,
  SendCodeResponse,
  VerifyCodeRequest,
  VerifyCodeResponse,
  MePermissionsResponse,
  User,
} from '../../../types/auth.types';

// ─── Navigatsiya yordamchisi ──────────────────────────────────────────────────
const navigateByUserType = (userType: string, orgType: string | undefined, navigate: ReturnType<typeof useNavigate>) => {
  if (userType === 'super_admin' || userType === 'admin') {
    navigate('/admin/dashboard');
  } else if (orgType === 'education' || ['teacher', 'student'].includes(userType)) {
    navigate('/education/dashboard');
  } else if (orgType === 'clinic' || ['doctor', 'doctor_assistant', 'patient'].includes(userType)) {
    navigate('/clinic/dashboard');
  } else {
    navigate('/admin/dashboard');
  }
};

// ─── Identifier turi ──────────────────────────────────────────────────────────
const buildLoginPayload = (identifier: string, password: string) => {
  if (identifier.includes('@')) {
    return { email: identifier, password };
  }
  if (/^[+\d]/.test(identifier)) {
    return { phone_number: identifier, password };
  }
  return { username: identifier, password };
};

// ─── Device ID generatsiya ────────────────────────────────────────────────────
const getDeviceId = (): string => {
  let deviceId = localStorage.getItem('device_id');
  if (!deviceId) {
    deviceId = 'web-' + Math.random().toString(36).substring(2, 15);
    localStorage.setItem('device_id', deviceId);
  }
  return deviceId;
};

// ─── Parol bilan kirish (email / username / phone + password) ─────────────────
// Backend response: { success: true, data: { tokens: { access, refresh }, user: {...} } }
export const usePasswordLogin = () => {
  const { setAuth, setPermissions } = useAuthStore();
  const navigate = useNavigate();

  return useMutation<void, Error, { identifier: string; password: string }>({
    mutationFn: async ({ identifier, password }) => {
      // email / phone_number / username ni avtomatik aniqlash
      const payload = buildLoginPayload(identifier.trim(), password);
      const response = await axiosInstance.post(API.AUTH.LOGIN, payload);
      return response.data;
    },
    onSuccess: async (raw: any) => {
      // raw = { id, success, data: { tokens: { access, refresh }, user } }
      const payload = raw?.data ?? raw;
      const tokens = payload?.tokens;
      const user = payload?.user;

      if (!user || !tokens?.access) return;

      setAuth(user, tokens.access, tokens.refresh || '');

      // Permissionlarni yuklash (500 xato bo'lsa ham login ishlaydi)
      try {
        const permRes = await axiosInstance.get(`${API.AUTH.ME}permissions/`);
        setPermissions(permRes.data?.data?.permissions || permRes.data?.permissions || []);
      } catch {
        // Permission yuklanmasa ham davom et
      }

      navigateByUserType(user.user_type || 'admin', user.org_type, navigate);
    },
  });
};

// ─── Ro'yxatdan o'tish (email + phone + parol) ───────────────────────────────
// Backend response: { success: true, data: { tokens: { access, refresh }, user: {...} } }
export interface SignupPayload {
  name: string;
  email: string;
  phone: string;
  password: string;
  orgName?: string;
  orgType?: string;
}

export const usePasswordSignup = () => {
  const { setAuth } = useAuthStore();
  const navigate = useNavigate();

  return useMutation<void, Error, SignupPayload>({
    mutationFn: async (payload) => {
      const response = await axiosInstance.post(API.AUTH.SIGNUP, payload);
      return response.data;
    },
    onSuccess: async (raw: any) => {
      // raw = { id, success, data: { tokens: { access, refresh }, user } }
      const payload = raw?.data ?? raw;
      const tokens = payload?.tokens;
      const user = payload?.user;

      if (user && tokens?.access) {
        setAuth(user, tokens.access, tokens.refresh || '');
        navigateByUserType(user.user_type || 'admin', user.org_type, navigate);
      } else {
        navigate('/login');
      }
    },
  });
};

// ─── SMS kod yuborish ─────────────────────────────────────────────────────────
export const useSendCode = () => {
  return useMutation<SendCodeResponse, Error, SendCodeRequest>({
    mutationFn: async (data) => {
      const response = await axiosInstance.post(API.AUTH.SEND_CODE, data);
      // Backend: { data: { message, expires_in } }
      return response.data?.data || response.data;
    },
  });
};

// ─── Kodni tasdiqlash + login (SMS OTP) ───────────────────────────────────────
export const useVerifyCode = () => {
  const { setAuth, setPermissions } = useAuthStore();
  const navigate = useNavigate();

  return useMutation<VerifyCodeResponse, Error, { phone_number: string; code: string }>({
    mutationFn: async ({ phone_number, code }) => {
      let ipAddress = '127.0.0.1';
      try {
        const ipRes = await fetch('https://api.ipify.org?format=json');
        const ipData = await ipRes.json();
        ipAddress = ipData.ip;
      } catch {
        // default IP
      }

      const payload: VerifyCodeRequest = {
        phone_number,
        code,
        device_model: navigator.userAgent.substring(0, 100),
        device_type: 'web',
        device_id: getDeviceId(),
        ip_address: ipAddress,
        app_version: '1.0.0',
      };

      const response = await axiosInstance.post(API.AUTH.VERIFY_CODE, payload);
      return response.data;
    },
    onSuccess: async (data) => {
      const inner = data?.data;
      const { access, refresh, user } = inner;
      setAuth(user, access, refresh);

      try {
        const permRes = await axiosInstance.get(`${API.AUTH.ME}permissions/`, {
          headers: { Authorization: `Bearer ${access}` },
        });
        setPermissions(permRes.data?.data?.permissions || permRes.data?.permissions || []);
      } catch {
        // davom et
      }

      navigateByUserType(user.user_type, user.org_type, navigate);
    },
  });
};

// ─── Logout ───────────────────────────────────────────────────────────────────
export const useLogout = () => {
  const { logout } = useAuthStore();
  const navigate = useNavigate();

  return useMutation({
    mutationFn: async () => {
      const deviceId = localStorage.getItem('device_id') || 'web-device';
      await axiosInstance.post(API.AUTH.LOGOUT, { device_id: deviceId });
    },
    onSuccess: () => {
      logout();
      navigate('/login');
    },
    onError: () => {
      logout();
      navigate('/login');
    },
  });
};

// ─── O'z profili ──────────────────────────────────────────────────────────────
export const useMe = () => {
  const { isAuthenticated } = useAuthStore();

  return useQuery<User>({
    queryKey: ['me'],
    queryFn: async () => {
      const response = await axiosInstance.get(API.AUTH.ME);
      return response.data?.data || response.data;
    },
    enabled: isAuthenticated,
    staleTime: 5 * 60 * 1000,
  });
};

// ─── Profilni yangilash ───────────────────────────────────────────────────────
export const useUpdateProfile = () => {
  const { updateUser } = useAuthStore();

  return useMutation<User, Error, Partial<User>>({
    mutationFn: async (data) => {
      const response = await axiosInstance.patch(API.AUTH.ME, data);
      return response.data?.data || response.data;
    },
    onSuccess: (data) => {
      updateUser(data);
    },
  });
};

// ─── Permissionlar ────────────────────────────────────────────────────────────
export const useMePermissions = () => {
  const { isAuthenticated, setPermissions } = useAuthStore();

  return useQuery<MePermissionsResponse>({
    queryKey: ['me-permissions'],
    queryFn: async () => {
      const response = await axiosInstance.get(`${API.AUTH.ME}permissions/`);
      const data = response.data?.data || response.data;
      setPermissions(data.permissions || []);
      return data;
    },
    enabled: isAuthenticated,
    staleTime: 10 * 60 * 1000,
  });
};
