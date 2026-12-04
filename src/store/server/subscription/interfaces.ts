import { PromoCodeModel } from "../promo-codes/interfaces";

export type SubscriptionStatus =
  | "FreeTrial"
  | "PendingPayment"
  | "Active"
  | "ActiveCancelled"
  | "Expired"
  | "Cancelled"
  | "Suspended";

export type SubscriptionSource = "Paid" | "AdminGrant";

export type SubscriptionRole = "None" | "Owner" | "Coverage";

export interface SubscriptionInfoSubscriptionModel {
  subscriptionId: string;
  isCurrent: boolean;
  status: SubscriptionStatus;
  subscriptionPlanId: number;
  planName: string | null;
  capacity: number | null;
  startDate: string;
  endDate: string | null;
  gracePeriodEndDate: string | null;
  source: SubscriptionSource;
}

export interface SubscriptionInfoPayerModel {
  userId: string;
  name: string | null;
  phoneNumber: string;
}

export interface SubscriptionInfoCoveredPhoneModel {
  phoneNumber: string;
  userId: string | null;
  name: string | null;
  coveredSince: string;
}

export interface SubscriptionInfoRoleModel {
  role: SubscriptionRole;
  payer: SubscriptionInfoPayerModel | null;
  coveringSubscription: SubscriptionInfoSubscriptionModel | null;
  coveredPhones: SubscriptionInfoCoveredPhoneModel[];
}

export interface SubscriptionInfoFreeTrialModel {
  onTrialNow: boolean;
  durationInDays: number;
  startedAt: string | null;
  endsAt: string | null;
  canceled: boolean;
}

export interface SubscriptionInfoModel {
  userId: string;
  hasAccess: boolean;
  subscription: SubscriptionInfoSubscriptionModel | null;
  role: SubscriptionInfoRoleModel;
  freeTrial: SubscriptionInfoFreeTrialModel;
}

export type PromoHistorySource = "SelfActivated" | "AdminAssigned";

// One item of GET user-management/{userId}/promo-codes
export interface PromoHistoryItemModel {
  userPromotionId: string;
  promoCode: PromoCodeModel;
  source: PromoHistorySource;
  activatedAt: string | null;
  startDate: string;
  leftDate: string;
  expired: boolean;
  isUsable: boolean;
  monthsLeft: number;
}

export interface PromoHistoryModel {
  userId: string;
  // Newest first, expired ones included
  promotions: PromoHistoryItemModel[];
}
