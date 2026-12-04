export interface PaymentModel  {
    "userId": string;
    "name": string;
    "subscription": {
        "subscriptionId": string;
        "status": "Active" | "Inactive";
        "startDate": Date;
        "endDate": Date;
        "plan": {
            "subscriptionPlanId": number;
            "name": string;
            "type": "Monthly" | "Yearly";
        },
        "card": {
            "cardId": string;
            "cardType": "VISA" | "Mastercard" | "American Express" | "Discover";
        }
    },
    "lastPayment": {
        "transactionId": string;
        "amount": number;
        "status": "SUCCESS" | "FAILED" | "PENDING";
        "timestamp": Date;
        "description": string;
        "card": {
            "cardId": string;
            "cardType": "VISA" | "Mastercard" | "American Express" | "Discover";
        } | null;
    },
    "hasPaymentRequired": false,
    "paymentRequiredTransactions": Array<{
        "transactionId": string;
        "amount": number;
        "status": "SUCCESS" | "FAILED" | "PENDING";
        "timestamp": Date;
        "description": string;
        "card": {
            "cardId": string;
            "cardType": "VISA" | "Mastercard" | "American Express" | "Discover";
        } | null;
    }>,
    "totalOwed": number;
}

export interface PaymentResponseModel {
    "users": Array<PaymentModel>;
    "page": number;
    "pageSize": number;
    "totalPages": number;
}

export interface TransactionsResponseModel {
    "transactions": Array<{
        "transactionId": string,
        "amount": number,
        "status": "string",
        "timestamp": Date,
        "description": "string",
        gracePeriodEndDate: Date,
        "card": {
          "cardId": string,
          "cardType": "string"
        }
    }>;
    "page": number;
    "pageSize": number;
    "totalPages": number;
}


export type UserTransactionStatus = "PENDING" | "FAILED" | "SUCCESS" | "PAYMENT_REQUIRED";

export type UserTransactionType =
    | "Subscription"
    | "SubscriptionRenewal"
    | "SubscriptionPlanChange"
    | "AddChildUser"
    | "VerifyCard"
    | "HelpRequest";

// One row of GET payment/user-transactions (enums as strings)
export interface UserTransactionModel {
    transactionId: string;
    amount: number;
    status: UserTransactionStatus;
    type: UserTransactionType;
    timestamp: string;
    description: string;
    // Set only for SUCCESS transactions covered by a promo code
    promoCode: string | null;
    promoDiscountPercent: number | null;
}

// The endpoint returns no total count: a page shorter than pageSize is the last one
export interface UserTransactionsPageModel {
    transactions: UserTransactionModel[];
    page: number;
    pageSize: number;
}
