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

// Body of POST promocode and PUT promocode/{id}
export interface PromoCodeRequestModel {
  code: string;
  discountPercent: number;
  monthToUse: number;
  skipFreeTrial: boolean;
  freeTrialLength: number | null;
  // "None" removes a stored trial on update
  freeTrialUnit: PromoFreeTrialUnit;
}

// ExceptionHandlingMiddleware body; ValidationExceptionHandlingMiddleware sends { errors }
export interface PromoCodeErrorModel {
  error?: string;
  statusCode?: string;
  httpStatusCode?: number;
  traceId?: string;
  errors?: Record<string, string[]>;
}
