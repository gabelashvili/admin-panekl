import { keepPreviousData, useQuery } from "@tanstack/react-query";
import api from "../../../utils/axios-config";
import {
  PromoCodesFiltersModel,
  PromoCodesResponseModel,
  PromoCodeUsersResponseModel,
} from "./interfaces";

const usePromoCodesQuery = (filters: PromoCodesFiltersModel) => {
  return useQuery({
    queryKey: ["promo-codes", filters],
    queryFn: async (): Promise<PromoCodesResponseModel> => {
      const searchParams = new URLSearchParams()
      Object.keys(filters).forEach(key => {
        const value = filters[key as keyof typeof filters]
        if(!value && value !== 0) return
        searchParams.set(key, typeof value === 'string' ? value : value.toString())
      })
      const { data } = await api.get(`promocode?${searchParams.toString()}`)
      return data
    },
    placeholderData: keepPreviousData,
    // The global client polls every 8 s and retries forever; the error state would never show
    refetchInterval: false,
    refetchIntervalInBackground: false,
    refetchOnWindowFocus: false,
    retry: 1,
  })
}

// Users who applied the code; page is 1-based on the API
const usePromoCodeUsersQuery = (promoCodeId: number | null, page: number, pageSize: number) => {
  return useQuery({
    queryKey: ["promo-codes", promoCodeId, "users", page, pageSize],
    queryFn: async (): Promise<PromoCodeUsersResponseModel> => {
      const searchParams = new URLSearchParams({
        Page: page.toString(),
        PageSize: pageSize.toString(),
      })
      const { data } = await api.get(`promocode/${promoCodeId}/users?${searchParams.toString()}`)
      return data
    },
    enabled: promoCodeId != null,
    // Keep the previous page while paging, but never show another code's users
    placeholderData: (previous, previousQuery) =>
      previousQuery?.queryKey[1] === promoCodeId ? previous : undefined,
    refetchInterval: false,
    refetchIntervalInBackground: false,
    refetchOnWindowFocus: false,
    retry: 1,
  })
}

export { usePromoCodesQuery, usePromoCodeUsersQuery }
