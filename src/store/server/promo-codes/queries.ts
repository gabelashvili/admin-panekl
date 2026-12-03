import { keepPreviousData, useQuery } from "@tanstack/react-query";
import api from "../../../utils/axios-config";
import { PromoCodesFiltersModel, PromoCodesResponseModel } from "./interfaces";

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

export { usePromoCodesQuery }
