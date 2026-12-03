import { UserTransactionType } from "../payments/interfaces";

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
  // Uses (UserPromotion rows); one user can have several. The server's delete/edit rules follow this.
  usedCount: number;
  // Distinct users who applied the code; what the counter shows
  usedUsersCount: number;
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

// GET promocode/{id}/users (LXNET PromoCodeUsersController, Admin role): one item per user; enums as strings
export interface PromoCodeUserPaymentModel {
  transactionId: string;
  // The use (promotions[].userPromotionId) this payment counts under; null if none matches
  userPromotionId: string | null;
  paidAt: string;
  type: UserTransactionType;
  subscriptionId: string | null;
  subscriptionPlanId: number | null;
  planName: string | null;
  capacity: number | null;
  circleOnly: boolean;
  discountPercent: number;
  // Worked back from paidAmount and the code's current percent; null = unknown
  priceBeforeDiscount: number | null;
  // 100% discount: today's plan price for the subscription's people count
  priceBeforeDiscountIsEstimate: boolean;
  discountAmount: number | null;
  paidAmount: number;
}

// One use of the code by the user (a UserPromotion row)
export interface PromoCodeUserPromotionModel {
  userPromotionId: string;
  startDate: string;
  leftDate: string;
  expired: boolean;
  isUsable: boolean;
}

// One user who applied the code; the list is ordered by lastUsedAt, newest first
export interface PromoCodeUserModel {
  userId: string;
  fullName: string | null;
  phoneNumber: string;
  // Soft-deleted account; still counted in usedUsersCount (a re-registered person has several accounts)
  isDeleted?: boolean;
  // = promotions.length
  usesCount: number;
  lastUsedAt: string;
  // True when any of the user's uses is usable now
  isUsable: boolean;
  // null when any payment has no known price
  totalPriceBeforeDiscount: number | null;
  totalPaid: number;
  // Newest first
  promotions: PromoCodeUserPromotionModel[];
  // SUCCESS payments covered by the code, each once, newest first; empty if nothing was paid with it yet
  payments: PromoCodeUserPaymentModel[];
}

export interface PromoCodeUsersFiltersModel {
  // 1-based on the API
  Page: number;
  PageSize: number;
}

// totalCount = distinct users; paging is by user
export interface PromoCodeUsersResponseModel {
  items: PromoCodeUserModel[];
  page: number;
  pageSize: number;
  totalCount: number;
  hasNextPage: boolean;
}
