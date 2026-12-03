export type PromoFreeTrialUnit = "None" | "Days" | "Months";

export interface PromoCodeModel {
  id: number;
  code: string;
  discountPercent: number;
  monthToUse: number;
  // No free trial: the discounted paid subscription starts at once
  skipFreeTrial: boolean;
  // null = no promo free trial
  freeTrialLength: number | null;
  freeTrialUnit: PromoFreeTrialUnit | null;
  createdAt: string;
  usedCount: number;
}

export interface PromoCodesFiltersModel {
  SearchTerm: string | null;
  // 1-based on the API
  Page: number;
  PageSize: number;
}

export interface PromoCodesResponseModel {
  items: PromoCodeModel[];
  page: number;
  pageSize: number;
  totalCount: number;
  hasNextPage: boolean;
}
