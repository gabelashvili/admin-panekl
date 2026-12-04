import { useQuery } from "@tanstack/react-query";
import api from "../../../utils/axios-config";
import { PromoHistoryModel, SubscriptionInfoModel } from "./interfaces";

const useSubscriptionInfoQuery = (userId: string | null | undefined, enabled = true) => {
  return useQuery({
    queryKey: ["subscription-info", userId],
    queryFn: async (): Promise<SubscriptionInfoModel> => {
      const { data } = await api.get(`user-management/${userId}/subscription/info`)
      return data
    },
    enabled: !!userId && enabled,
    // The global client polls every 8 s and retries forever; the error state would never show
    refetchInterval: false,
    refetchIntervalInBackground: false,
    refetchOnWindowFocus: false,
    retry: 1,
  })
}

// Every promo code the user has had, newest first
const usePromoHistoryQuery = (userId: string | null | undefined, enabled = true) => {
  return useQuery({
    queryKey: ["user-promo-history", userId],
    queryFn: async (): Promise<PromoHistoryModel> => {
      const { data } = await api.get(`user-management/${userId}/promo-codes`)
      return data
    },
    enabled: !!userId && enabled,
    refetchInterval: false,
    refetchIntervalInBackground: false,
    refetchOnWindowFocus: false,
    retry: 1,
  })
}

export { useSubscriptionInfoQuery, usePromoHistoryQuery }
