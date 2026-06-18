import { QueryClient, QueryCache, MutationCache } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { AxiosError } from 'axios';

export const queryClient = new QueryClient({
  queryCache: new QueryCache({
    onError: (error) => {
      // Axios interceptorda standart xatolar ushlanganligi sababli,
      // faqat kutilmagan, Axios dan tashqari xatoliklarni bu yerda ushlaymiz.
      if (!(error instanceof AxiosError)) {
        toast.error(`Kutilmagan xatolik: ${error.message}`);
      }
    },
  }),
  mutationCache: new MutationCache({
    onError: (error) => {
      if (!(error instanceof AxiosError)) {
        toast.error(`Xatolik yuz berdi: ${error.message}`);
      }
    },
  }),
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // 5 daqiqa
      retry: (failureCount, error) => {
        // 401 xatolikda qayta urinmaymiz (axios interceptor refresh logic bajaradi)
        if (error instanceof AxiosError && error.response?.status === 401) {
          return false;
        }
        return failureCount < 2; // Qolgan xatoliklarda 2 marta qayta urinish
      },
    },
  },
});
