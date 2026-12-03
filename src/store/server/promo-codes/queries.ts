import { keepPreviousData, useQuery } from "@tanstack/react-query";
import api from "../../../utils/axios-config";
import {
  PromoCodesFiltersModel,
  PromoCodesResponseModel,
  PromoCodeUserGroupModel,
  PromoCodeUserModel,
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

const USES_PAGE_SIZE = 100

// Every use (UserPromotion row) of a code, grouped by user. The API pages by use and usedCount counts uses,
// so a user who applied the code several times is one entry here. Pages are read until hasNextPage is false.
const usePromoCodeUsersQuery = (promoCodeId: number | null) => {
  return useQuery({
    queryKey: ["promo-codes", promoCodeId, "users"],
    queryFn: async (): Promise<PromoCodeUserGroupModel[]> => {
      const uses: PromoCodeUserModel[] = []
      for (let page = 1; ; page++) {
        const searchParams = new URLSearchParams({
          Page: page.toString(),
          PageSize: USES_PAGE_SIZE.toString(),
        })
        const { data } = await api.get(`promocode/${promoCodeId}/users?${searchParams.toString()}`)
        const response: PromoCodeUsersResponseModel = data
        uses.push(...(response.items ?? []))
        if (!response.hasNextPage || !response.items?.length) break
      }
      return groupUsesByUser(uses)
    },
    enabled: promoCodeId != null,
    refetchInterval: false,
    refetchIntervalInBackground: false,
    refetchOnWindowFocus: false,
    retry: 1,
  })
}

// Uses come newest first, so users keep the order of their latest use
const groupUsesByUser = (uses: PromoCodeUserModel[]): PromoCodeUserGroupModel[] => {
  const groups = new Map<string, PromoCodeUserGroupModel>()
  for (const use of uses) {
    let group = groups.get(use.userId)
    if (!group) {
      group = {
        userId: use.userId,
        fullName: use.fullName,
        phoneNumber: use.phoneNumber,
        uses: [],
        payments: [],
        totalPaid: 0,
        totalPriceBeforeDiscount: 0,
      }
      groups.set(use.userId, group)
    }
    group.uses.push(use)
    group.payments.push(...(use.payments ?? []))
    group.totalPaid += use.totalPaid ?? 0
    group.totalPriceBeforeDiscount =
      group.totalPriceBeforeDiscount === null || use.totalPriceBeforeDiscount === null
        ? null
        : group.totalPriceBeforeDiscount + use.totalPriceBeforeDiscount
  }
  for (const group of groups.values()) {
    group.payments.sort((a, b) => new Date(b.paidAt).getTime() - new Date(a.paidAt).getTime())
  }
  return [...groups.values()]
}

export { usePromoCodesQuery, usePromoCodeUsersQuery }
