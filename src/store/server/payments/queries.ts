import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import api from "../../../utils/axios-config";
import { PaymentResponseModel, TransactionsResponseModel, UserTransactionsPageModel } from "./interfaces";


export const usePaymentsQuery = (filters: { 
  Page: number | null;
  PageSize: number | null;
}) => {
  return useQuery({
    queryKey: ['payments', filters],
    queryFn: async (): Promise<PaymentResponseModel> => {
      const searchParams = new URLSearchParams()
      Object.keys(filters).forEach(key => {
        const value = filters[key as keyof typeof filters]
        if(!value && value !== 0) return 
        searchParams.set(key, typeof value === 'string' ? value : value.toString())
      })
      const { data } = await api.get(`payment/list?${searchParams.toString()}`)
      return data
    },
    refetchInterval: false,
  })
}


export const useTransactionsQuery = (userId: string, filters: { 
  Page: number | null;
  PageSize: number | null;
}) => {
  return useQuery({
    queryKey: ['user-transactions', filters],
    queryFn: async (): Promise<TransactionsResponseModel> => {
      const searchParams = new URLSearchParams()
      Object.keys(filters).forEach(key => {
        const value = filters[key as keyof typeof filters]
        if(!value && value !== 0) return 
        searchParams.set(key, typeof value === 'string' ? value : value.toString())
      })
      searchParams.set('UserId', userId)
      const { data } = await api.get(`payment/user-transactions?${searchParams.toString()}`)
      return data
    },
    refetchInterval: false,
  })
}




export const useTransactionsInfinite = (userId: string) =>
  useInfiniteQuery<TransactionsResponseModel>({
    queryKey: ["transactions", userId],
    initialPageParam: 1,
    queryFn: async ({ pageParam }) => {
      const searchParams = new URLSearchParams();
      searchParams.set("Page", String(pageParam));
      searchParams.set("PageSize", "10");
      searchParams.set("UserId", userId);
      const { data } = await api.get(
        `/payment/user-transactions?${searchParams.toString()}`
      );

      return data;
    },
    getNextPageParam: (lastPage) => {
      const { page } = lastPage;
      return page + 1;
    },
  });

const USER_PAYMENT_HISTORY_PAGE_SIZE = 10;

// Subscription info payment history: stops when a page returns fewer than pageSize items
export const useUserPaymentHistoryInfinite = (userId: string | null | undefined) =>
  useInfiniteQuery({
    queryKey: ["user-payment-history", userId],
    initialPageParam: 1,
    queryFn: async ({ pageParam }): Promise<UserTransactionsPageModel> => {
      const searchParams = new URLSearchParams();
      searchParams.set("UserId", String(userId));
      searchParams.set("Page", String(pageParam));
      searchParams.set("PageSize", String(USER_PAYMENT_HISTORY_PAGE_SIZE));
      const { data } = await api.get(`payment/user-transactions?${searchParams.toString()}`);
      return data;
    },
    getNextPageParam: (lastPage, _allPages, lastPageParam) =>
      (lastPage?.transactions?.length ?? 0) < USER_PAYMENT_HISTORY_PAGE_SIZE ? undefined : lastPageParam + 1,
    enabled: !!userId,
    // The global client polls every 8 s and retries forever; the error state would never show
    refetchInterval: false,
    refetchIntervalInBackground: false,
    refetchOnWindowFocus: false,
    retry: 1,
  });
