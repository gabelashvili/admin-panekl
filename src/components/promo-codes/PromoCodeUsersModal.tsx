import { useState } from "react";
import dayjs from "dayjs";
import { Modal } from "../ui/modal";
import Badge from "../ui/badge/Badge";
import Button from "../ui/button";
import Pagination from "../ui/pagination";
import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableRow,
} from "../ui/table";
import { usePromoCodeUsersQuery } from "../../store/server/promo-codes/queries";
import {
  PromoCodeModel,
  PromoCodeUserModel,
  PromoCodeUserPaymentModel,
} from "../../store/server/promo-codes/interfaces";
import { UserTransactionType } from "../../store/server/payments/interfaces";
import { describePromoCodeError } from "./promoCodeErrors";

const PAGE_SIZE = 10;

// Same labels as the payment history in Users Details
const transactionTypeLabels: Record<UserTransactionType, string> = {
  Subscription: "გამოწერა",
  SubscriptionRenewal: "გამოწერის განახლება",
  SubscriptionPlanChange: "გეგმის შეცვლა",
  AddChildUser: "ბავშვის დამატება",
  VerifyCard: "ბარათის ვერიფიკაცია",
  HelpRequest: "დახმარების მოთხოვნა",
};

const COLUMNS = [
  "თარიღი",
  "გამოწერა",
  "ფასი ფასდაკლებამდე (გამოთვლილი)",
  "ფასდაკლება",
  "გადახდილი",
];

const headerCellClass =
  "px-3 py-2 text-start text-theme-xs font-medium text-gray-500 dark:text-gray-400";
const cellClass = "px-3 py-2 text-theme-sm text-gray-600 dark:text-gray-300";

const formatDate = (value?: string | null) =>
  value ? dayjs(value).format("DD/MM/YYYY HH:mm") : "—";
const formatDay = (value?: string | null) => (value ? dayjs(value).format("DD/MM/YYYY") : "—");
const formatMoney = (value: number | null | undefined) =>
  value === null || value === undefined ? "—" : `${value.toFixed(2)}₾`;

const SubscriptionCell = ({ payment }: { payment: PromoCodeUserPaymentModel }) => {
  if (!payment.planName && !payment.subscriptionId) return <span>—</span>;
  return (
    <div className="space-y-0.5">
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="font-medium text-gray-800 dark:text-white/90">{payment.planName ?? "—"}</span>
        {payment.capacity !== null && (
          <span className="text-xs text-gray-500 dark:text-gray-400">
            · ტევადობა: {payment.capacity === 0 ? "შეუზღუდავი" : payment.capacity}
          </span>
        )}
        {payment.circleOnly && (
          <Badge size="sm" color="light">მხოლოდ წრე</Badge>
        )}
      </div>
      <div className="text-xs text-gray-500 dark:text-gray-400">
        {transactionTypeLabels[payment.type] ?? payment.type}
      </div>
      {payment.subscriptionId && (
        <div className="font-mono text-[11px] text-gray-400 dark:text-gray-500 break-all">
          {payment.subscriptionId}
        </div>
      )}
    </div>
  );
};

const PriceBeforeDiscount = ({ payment }: { payment: PromoCodeUserPaymentModel }) => {
  if (payment.priceBeforeDiscount === null) return <span>—</span>;
  return (
    <span title={payment.priceBeforeDiscountIsEstimate ? "მიახლოებითი: გეგმის დღევანდელი ფასი" : "გამოთვლილი გადახდილი თანხიდან და კოდის მიმდინარე პროცენტიდან"}>
      {formatMoney(payment.priceBeforeDiscount)}
      {payment.priceBeforeDiscountIsEstimate && <span className="text-warning-600 dark:text-orange-400">*</span>}
    </span>
  );
};

const UserCard = ({ user }: { user: PromoCodeUserModel }) => (
  <div className="rounded-2xl border border-gray-200 dark:border-gray-800 overflow-hidden">
    <div className="flex flex-col gap-2 bg-gray-50 px-4 py-3 dark:bg-gray-800/40 sm:flex-row sm:items-start sm:justify-between">
      <div className="min-w-0 space-y-0.5">
        <div className="font-medium text-gray-800 dark:text-white/90">{user.fullName || "—"}</div>
        <div className="text-sm text-gray-600 dark:text-gray-300">{user.phoneNumber || "—"}</div>
        <div className="font-mono text-xs text-gray-500 dark:text-gray-400 break-all">{user.userId}</div>
      </div>
      <div className="flex flex-col items-start gap-1 text-xs text-gray-500 dark:text-gray-400 sm:items-end">
        <Badge size="sm" color={user.isUsable ? "success" : "light"}>
          {user.isUsable ? "აქტიური" : "ვადაგასული"}
        </Badge>
        <span>
          {formatDay(user.startDate)} – {formatDay(user.leftDate)}
        </span>
        <span>
          ჯამში გადახდილი:{" "}
          <span className="font-medium text-gray-800 dark:text-white/90">
            {user.payments.length ? formatMoney(user.totalPaid) : "—"}
          </span>
        </span>
      </div>
    </div>
    <div className="max-w-full overflow-x-auto">
      <Table>
        <TableHeader className="border-y border-gray-100 dark:border-white/[0.05]">
          <TableRow>
            {COLUMNS.map((column) => (
              <TableCell key={column} isHeader className={headerCellClass}>
                {column}
              </TableCell>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody className="divide-y divide-gray-100 dark:divide-white/[0.05]">
          {user.payments.length === 0 ? (
            <TableRow>
              <TableCell className={`${cellClass} text-gray-500 dark:text-gray-400`}>
                ამ კოდით გადახდა ჯერ არ ყოფილა
              </TableCell>
              <TableCell className={cellClass}>—</TableCell>
              <TableCell className={cellClass}>—</TableCell>
              <TableCell className={cellClass}>—</TableCell>
              <TableCell className={cellClass}>—</TableCell>
            </TableRow>
          ) : (
            user.payments.map((payment) => (
              <TableRow key={payment.transactionId}>
                <TableCell className={`${cellClass} whitespace-nowrap`}>{formatDate(payment.paidAt)}</TableCell>
                <TableCell className={cellClass}>
                  <SubscriptionCell payment={payment} />
                </TableCell>
                <TableCell className={`${cellClass} whitespace-nowrap`}>
                  <PriceBeforeDiscount payment={payment} />
                </TableCell>
                <TableCell className={`${cellClass} whitespace-nowrap`}>
                  {payment.discountAmount === null
                    ? "—"
                    : `−${formatMoney(payment.discountAmount)} (${payment.discountPercent}%)`}
                </TableCell>
                <TableCell className={`${cellClass} whitespace-nowrap font-medium text-gray-800 dark:text-white/90`}>
                  {formatMoney(payment.paidAmount)}
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  </div>
);

interface PromoCodeUsersModalProps {
  // null = closed
  promo: PromoCodeModel | null;
  onClose: () => void;
}

const PromoCodeUsersContent = ({ promo }: { promo: PromoCodeModel }) => {
  // 0-based here, 1-based on the API
  const [page, setPage] = useState(0);
  const usersQuery = usePromoCodeUsersQuery(promo.id, page + 1, PAGE_SIZE);

  const items = usersQuery.data?.items ?? [];
  const totalCount = usersQuery.data?.totalCount ?? 0;
  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));
  const hasEstimate = items.some((user) => user.payments.some((p) => p.priceBeforeDiscountIsEstimate));

  return (
    <>
      <h4 className="mb-1 pr-12 text-xl font-semibold text-gray-800 dark:text-white/90">
        კოდის გამომყენებლები: <span className="font-mono">{promo.code}</span>
      </h4>
      <p className="mb-4 text-sm text-gray-500 dark:text-gray-400">
        {totalCount > 0 ? `${totalCount.toLocaleString()} მომხმარებელი` : `${promo.usedCount.toLocaleString()} მომხმარებელი`}
        {" · "}მხოლოდ წარმატებული გადახდები
      </p>

      <div className="rounded-xl border border-blue-light-200 bg-blue-light-50 px-4 py-3 mb-4 text-xs text-blue-light-700 dark:border-blue-light-500/30 dark:bg-blue-light-500/15 dark:text-blue-light-300">
        ფასი ფასდაკლებამდე არ ინახება — გამოთვლილია გადახდილი თანხიდან კოდის მიმდინარე პროცენტით. თუ პროცენტი გადახდის შემდეგ შეიცვალა, თანხა ახალ პროცენტს მიჰყვება.
        {hasEstimate && " * — 100%-იანი ფასდაკლებისას ნაჩვენებია გეგმის დღევანდელი ფასი (მიახლოებითი)."}
      </div>

      {usersQuery.isLoading && (
        <p className="py-8 text-center text-sm text-gray-500 dark:text-gray-400">მომხმარებლები იტვირთება...</p>
      )}

      {usersQuery.isError && items.length === 0 && (
        <div className="py-8 text-center">
          <p className="text-sm font-medium text-error-600 dark:text-error-400">
            მომხმარებლების ჩატვირთვა ვერ მოხერხდა
          </p>
          <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
            {describePromoCodeError(usersQuery.error)}
          </p>
          <div className="mt-3 flex justify-center">
            <Button
              size="sm"
              variant="outline"
              loading={usersQuery.isFetching}
              onClick={() => void usersQuery.refetch()}
            >
              ხელახლა ცდა
            </Button>
          </div>
        </div>
      )}

      {usersQuery.isSuccess && items.length === 0 && (
        <p className="py-8 text-center text-sm text-gray-500 dark:text-gray-400">
          ეს კოდი ჯერ არავის გამოუყენებია
        </p>
      )}

      {items.length > 0 && (
        <div className={`space-y-4 ${usersQuery.isPlaceholderData ? "opacity-60" : ""}`}>
          {items.map((user) => (
            <UserCard key={user.userPromotionId} user={user} />
          ))}
        </div>
      )}

      {totalCount > 0 && (
        <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <span className="text-sm text-gray-500 dark:text-gray-400 whitespace-nowrap">
            {page * PAGE_SIZE + 1}–{Math.min((page + 1) * PAGE_SIZE, totalCount)} / {totalCount}
          </span>
          <Pagination totalPages={totalPages} page={page} setPage={setPage} />
        </div>
      )}
    </>
  );
};

const PromoCodeUsersModal = ({ promo, onClose }: PromoCodeUsersModalProps) => (
  <Modal isOpen={!!promo} onClose={onClose} className="m-4 max-w-[960px]">
    <div className="max-h-[90vh] overflow-y-auto rounded-3xl bg-white p-6 dark:bg-gray-900 sm:p-8">
      {/* Keyed by code so the page resets when another code is opened */}
      {promo && <PromoCodeUsersContent key={promo.id} promo={promo} />}
    </div>
  </Modal>
);

export default PromoCodeUsersModal;
