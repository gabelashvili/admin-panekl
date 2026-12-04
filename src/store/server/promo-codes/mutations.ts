import { useMutation, useQueryClient } from "@tanstack/react-query";
import api from "../../../utils/axios-config";
import { PromoCodeModel, PromoCodeRequestModel } from "./interfaces";

const useCreatePromoCode = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (values: PromoCodeRequestModel): Promise<PromoCodeModel> => {
      const { data } = await api.post("promocode", values);
      return data;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["promo-codes"] }),
  });
};

const useUpdatePromoCode = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, values }: { id: number; values: PromoCodeRequestModel }): Promise<PromoCodeModel> => {
      const { data } = await api.put(`promocode/${id}`, values);
      return data;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["promo-codes"] }),
  });
};

const useDeletePromoCode = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number): Promise<void> => {
      await api.delete(`promocode/${id}`);
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["promo-codes"] }),
  });
};

export { useCreatePromoCode, useUpdatePromoCode, useDeletePromoCode };
