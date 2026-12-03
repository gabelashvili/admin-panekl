import dayjs from "dayjs";
import Badge from "../ui/badge/Badge";
import Button from "../ui/button";
import { GroupTitle, MessageRow, Rows } from "./SubscriptionInfoUi";
import { useUserPaymentHistoryInfinite } from "../../store/server/payments/queries";
import { usePromoHistoryQuery } from "../../store/server/subscription/queries";
import {
  UserTransactionModel,
  UserTransactionStatus,
  UserTransactionType,
} from "../../store/server/payments/interfaces";

const transactionTypeLabels: Record<UserTransactionType, string> = {
  Subscription: "გამოწერა",
  SubscriptionRenewal: "გამოწერის განახლება",
  SubscriptionPlanChange: "გეგმის შეცვლა",
  AddChildUser: "ბავშვის დამატება",
  VerifyCard: "ბარათის ვერიფიკაცია",
  HelpRequest: "დახმარების მოთხოვნა",
};

const transactionStatusLabels: Record<UserTransactionStatus, string> = {
  SUCCESS: "წარმატებული",
  PENDING: "მიმდინარე",
  FAILED: "შეცდომა",
  PAYMENT_REQUIRED: "საჭიროებს გადახდას",
};

const transactionStatusColors: Record<UserTransactionStatus, "success" | "warning" | "error"> = {
  SUCCESS: "success",
  PENDING: "warning",
  FAILED: "error",
  PAYMENT_REQUIRED: "warning",
};

const formatDate = (value?: string | null) =>
  value ? dayjs(value).format("MM/DD/YYYY HH:mm") : "—";

const formatDay = (value?: string | null) => (value ? dayjs(value).format("MM/DD/YYYY") : "—");

const newestFirst = (a: UserTransactionModel, b: UserTransactionModel) =>
  dayjs(b.timestamp).valueOf() - dayjs(a.timestamp).valueOf();

const TransactionItem = ({ transaction }: { transaction: UserTransactionModel }) => (
  <div className="px-4 py-3 bg-gray-50 dark:bg-gray-800/40 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
    <div className="flex justify-between gap-4">
      <span className="text-sm text-gray-600 dark:text-gray-300">{formatDate(transaction.timestamp)}</span>
      <span className="font-medium text-gray-900 dark:text-white text-right">{transaction.amount}₾</span>
    </div>
    <div className="mt-1 flex flex-wrap items-center justify-between gap-2">
      <span className="text-sm text-gray-800 dark:text-white/90">
        {transactionTypeLabels[transaction.type] ?? transaction.type}
        {transaction.description ? (
          <span className="text-gray-500 dark:text-gray-400"> · {transaction.description}</span>
        ) : null}
      </span>
      <span className="flex flex-wrap items-center gap-2">
        {transaction.promoCode && (
          <Badge size="sm" color="info">
            პრომო კოდი: {transaction.promoCode}
            {transaction.promoDiscountPercent != null ? ` (-${transaction.promoDiscountPercent}%)` : ""}
          </Badge>
        )}
        <Badge size="sm" color={transactionStatusColors[transaction.status] ?? "light"}>
          {transactionStatusLabels[transaction.status] ?? transaction.status}
        </Badge>
      </span>
    </div>
  </div>
);

export const PaymentHistoryBlock = ({ userId }: { userId: string }) => {
  const { data, isLoading, isError, isFetchNextPageError, fetchNextPage, hasNextPage, isFetchingNextPage } =
    useUserPaymentHistoryInfinite(userId);

  const transactions = (data?.pages.flatMap((page) => page?.transactions ?? []) ?? []).sort(newestFirst);

  let content;
  if (isLoading) content = <MessageRow text="იტვირთება..." />;
  else if (isError && !transactions.length)
    content = <MessageRow text="გადახდების ისტორიის ჩატვირთვა ვერ მოხერხდა" error />;
  else if (!transactions.length) content = <MessageRow text="გადახდები არ მოიძებნა" />;
  else
    content = (
      <>
        <div className="rounded-xl border border-gray-100 dark:border-gray-800 overflow-hidden divide-y divide-gray-100 dark:divide-gray-800">
          {transactions.map((transaction) => (
            <TransactionItem key={transaction.transactionId} transaction={transaction} />
          ))}
        </div>
        {isFetchNextPageError && (
          <div className="mt-2">
            <MessageRow text="შემდეგი გვერდის ჩატვირთვა ვერ მოხერხდა" error />
          </div>
        )}
        {hasNextPage && (
          <div className="mt-2 flex justify-center">
            <Button size="sm" variant="outline" onClick={() => fetchNextPage()} disabled={isFetchingNextPage}>
              {isFetchingNextPage ? "იტვირთება..." : "მეტის ჩატვირთვა"}
            </Button>
          </div>
        )}
      </>
    );

  return (
    <div>
      <GroupTitle>გადახდების ისტორია</GroupTitle>
      {content}
    </div>
  );
};

export const PromoHistoryBlock = ({ userId }: { userId: string }) => {
  const { data, isLoading, isError } = usePromoHistoryQuery(userId);
  const promotions = data?.promotions ?? [];

  let content;
  if (isLoading) content = <MessageRow text="იტვირთება..." />;
  else if (isError || !data) content = <MessageRow text="პრომო კოდების ჩატვირთვა ვერ მოხერხდა" error />;
  else if (!promotions.length) content = <MessageRow text="პრომო კოდი არ გამოუყენებია" />;
  else
    content = (
      <div className="space-y-2">
        {promotions.map((promotion) => (
          <Rows
            key={promotion.userPromotionId}
            rows={[
              { label: "კოდი", value: promotion.promoCode?.code || "—" },
              {
                label: "ფასდაკლება",
                value: promotion.promoCode ? `${promotion.promoCode.discountPercent}%` : "—",
              },
              {
                label: "თვეების რაოდენობა",
                value: promotion.promoCode ? promotion.promoCode.monthToUse : "—",
              },
              { label: "დაწყების თარიღი", value: formatDay(promotion.startDate) },
              { label: "მოქმედების ვადა", value: formatDay(promotion.leftDate) },
              {
                label: "სტატუსი",
                value:
                  promotion.isUsable && !promotion.expired ? (
                    <Badge size="sm" color="success">აქტიური</Badge>
                  ) : (
                    <Badge size="sm" color="error">ვადაგასული</Badge>
                  ),
              },
            ]}
          />
        ))}
      </div>
    );

  return (
    <div>
      <GroupTitle>გამოყენებული პრომო კოდები</GroupTitle>
      {content}
    </div>
  );
};
