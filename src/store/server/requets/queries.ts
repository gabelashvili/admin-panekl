import { useQuery } from "@tanstack/react-query";
import api from "../../../utils/axios-config";
import { RequestResponseModel, RequestsFiltersModel, UsersListFiltersModel, UsersListResponseModel } from "./interfaces";
import requestsTags from "./tags";
import useAuthedUserStore from "../../client/useAuthedUserStore";

const useRequestsQuery = (filters: RequestsFiltersModel) => {
    return useQuery({
      queryKey: [requestsTags.requests, filters],
      queryFn: async (): Promise<RequestResponseModel> => {
        const searchParams = new URLSearchParams()
        Object.keys(filters).forEach(key => {
          const value = filters[key as keyof typeof filters]
          if(!value && value !== 0) return 
          searchParams.set(key, typeof value === 'string' ? value : value.toString())
        })

        const { data } = await api.get(`help?${searchParams.toString()}`)
        return data
      },
      refetchInterval: false
    })
}


const useNewRequestsQuery = () => {
  const isAdmin = useAuthedUserStore((state) => state.user?.userType === 'Admin')
  return useQuery({
    queryKey: ['new-requests', isAdmin],
    queryFn: async (): Promise<RequestResponseModel> => {
      const { data } = await api.get<RequestResponseModel>(`help/active`, {params: {pageSize: 1000}})
      const helpRequests = (data.helpRequests || []).filter((request) => {
        if (request.status === "PendingConfirmation") return false
        // Dispatchers don't see active requests that can't get a security team;
        // admins still do. Once finished they leave the active list and show in history for both.
        if (!isAdmin && request.canRequestSecurityTeam === false) return false
        return true
      })
      return { ...data, helpRequests, totalCount: helpRequests.length }
    },
    refetchInterval: 2000,
    refetchIntervalInBackground: true
  })
}


const useUsersListQuery = (filters: UsersListFiltersModel) => {
  return useQuery({
    queryKey: ['users-list', filters],
    queryFn: async (): Promise<UsersListResponseModel> => {
      const searchParams = new URLSearchParams()
      Object.keys(filters).forEach(key => {
        const value = filters[key as keyof typeof filters]
        if(!value && value !== 0) return 
        searchParams.set(key, typeof value === 'string' ? value : value.toString())
      })
      const { data } = await api.get(`user/list?${searchParams.toString()}`)
      return data
    },
    refetchInterval: false,
    refetchIntervalInBackground: false,
    refetchOnMount: false,
    refetchOnReconnect: false,
    refetchOnWindowFocus: false,
  })
}


export { useRequestsQuery, useNewRequestsQuery, useUsersListQuery }


export function useDownloadCSV() {
  return useQuery({
    queryKey: ["help", "csv", "last-month"],
    queryFn: async (): Promise<void> => {
      const { data } = await api.get(`help/download/last-month`)
      return data
    },
    enabled: false, // ⚠️ We’ll trigger it manually
  });
}