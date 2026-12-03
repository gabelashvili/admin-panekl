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

// GET promocode/{id}/users (LXNET PromoCodeUsersController, Admin role); enums as strings
export interface PromoCodeUserPaymentModel {
  transactionId: string;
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

// One UserPromotion row of the code (the rows usedCount counts), newest first
export interface PromoCodeUserModel {
  userPromotionId: string;
  userId: string;
  fullName: string | null;
  phoneNumber: string;
  startDate: string;
  leftDate: string;
  expired: boolean;
  isUsable: boolean;
  // null when any payment has no known price
  totalPriceBeforeDiscount: number | null;
  totalPaid: number;
  // SUCCESS payments covered by the code; empty if nothing was paid with it yet
  payments: PromoCodeUserPaymentModel[];
}

export interface PromoCodeUsersResponseModel {
  items: PromoCodeUserModel[];
  page: number;
  pageSize: number;
  totalCount: number;
  hasNextPage: boolean;
}

// Frontend grouping of the uses above by userId (one entry per user)
export interface PromoCodeUserGroupModel {
  userId: string;
  fullName: string | null;
  phoneNumber: string;
  // Newest first
  uses: PromoCodeUserModel[];
  // All covered payments of the user, newest first
  payments: PromoCodeUserPaymentModel[];
  totalPaid: number;
  // null when any payment has no known price
  totalPriceBeforeDiscount: number | null;
}
