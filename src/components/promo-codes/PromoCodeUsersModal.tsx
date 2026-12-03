import { Fragment, useState } from "react";
import dayjs from "dayjs";
import { ChevronDown, ChevronRight } from "lucide-react";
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
  PromoCodeUserPromotionModel,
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

const PRICE_BEFORE_LABEL = "ფასი ფასდაკლებამდე (გამოთვლილი)";

const USER_COLUMNS = ["", "მომხმარებელი", "ტელეფონი", "სტატუსი", "გამოყენება"];

const HISTORY_COLUMNS = [
  "თარიღი",
  "მოვლენა",
  "გამოწერა",
  PRICE_BEFORE_LABEL,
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

const planText = (payment: PromoCodeUserPaymentModel) => {
  if (!payment.planName) return "—";
  const capacity =
    payment.capacity === null ? "" : ` · ტევადობა: ${payment.capacity === 0 ? "შეუზღუდავი" : payment.capacity}`;
  return `${payment.planName}${capacity}`;
};

const SubscriptionCell = ({ payment }: { payment: PromoCodeUserPaymentModel }) => {
  if (!payment.planName && !payment.subscriptionId) return <span>—</span>;
  return (
    <div className="space-y-0.5">
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="font-medium text-gray-800 dark:text-white/90">{planText(payment)}</span>
        {payment.circleOnly && (
          <Badge size="sm" color="light">მხოლოდ წრე</Badge>
        )}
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
    <span
      title={
        payment.priceBeforeDiscountIsEstimate
          ? "მიახლოებითი: გეგმის დღევანდელი ფასი"
          : "გამოთვლილი გადახდილი თანხიდან და კოდის მიმდინარე პროცენტიდან"
      }
    >
      {formatMoney(payment.priceBeforeDiscount)}
      {payment.priceBeforeDiscountIsEstimate && <span className="text-warning-600 dark:text-orange-400">*</span>}
    </span>
  );
};

type HistoryEvent =
  | { kind: "use"; date: string; use: PromoCodeUserPromotionModel }
  | { kind: "payment"; date: string; payment: PromoCodeUserPaymentModel };

// Code applications and the payments covered by them, newest first
const buildHistory = (user: PromoCodeUserModel): HistoryEvent[] =>
  [
    ...(user.promotions ?? []).map((use): HistoryEvent => ({ kind: "use", date: use.startDate, use })),
    ...(user.payments ?? []).map((payment): HistoryEvent => ({ kind: "payment", date: payment.paidAt, payment })),
  ].sort((a, b) => dayjs(b.date).valueOf() - dayjs(a.date).valueOf());

const UsageHistory = ({ user }: { user: PromoCodeUserModel }) => {
  const payments = user.payments ?? [];
  const hasPayments = payments.length > 0;
  return (
    <div className="space-y-2">
      <div className="max-w-full overflow-x-auto rounded-xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900">
        <Table>
          <TableHeader className="border-b border-gray-100 dark:border-white/[0.05]">
            <TableRow>
              {HISTORY_COLUMNS.map((column) => (
                <TableCell key={column} isHeader className={headerCellClass}>
                  {column}
                </TableCell>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody className="divide-y divide-gray-100 dark:divide-white/[0.05]">
            {buildHistory(user).map((event) =>
              event.kind === "use" ? (
                <TableRow key={`use-${event.use.userPromotionId}`}>
                  <TableCell className={`${cellClass} whitespace-nowrap`}>{formatDate(event.use.startDate)}</TableCell>
                  <TableCell className={cellClass}>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="font-medium text-gray-800 dark:text-white/90">კოდის გამოყენება</span>
                      <Badge size="sm" color={event.use.isUsable ? "success" : "light"}>
                        {event.use.isUsable ? "აქტიური" : "ვადაგასული"}
                      </Badge>
                    </div>
                    <div className="text-xs text-gray-500 dark:text-gray-400">
                      მოქმედებს: {formatDay(event.use.startDate)} – {formatDay(event.use.leftDate)}
                    </div>
                    {!payments.some((payment) => payment.userPromotionId === event.use.userPromotionId) && (
                      <div className="text-xs text-gray-500 dark:text-gray-400">ამ კოდით გადახდა ჯერ არ ყოფილა</div>
                    )}
                  </TableCell>
                  <TableCell className={cellClass}>—</TableCell>
                  <TableCell className={cellClass}>—</TableCell>
                  <TableCell className={cellClass}>—</TableCell>
                  <TableCell className={cellClass}>—</TableCell>
                </TableRow>
              ) : (
                <TableRow key={`payment-${event.payment.transactionId}`}>
                  <TableCell className={`${cellClass} whitespace-nowrap`}>{formatDate(event.payment.paidAt)}</TableCell>
                  <TableCell className={cellClass}>
                    გადახდა · {transactionTypeLabels[event.payment.type] ?? event.payment.type}
                  </TableCell>
                  <TableCell className={cellClass}>
                    <SubscriptionCell payment={event.payment} />
                  </TableCell>
                  <TableCell className={`${cellClass} whitespace-nowrap`}>
                    <PriceBeforeDiscount payment={event.payment} />
                  </TableCell>
                  <TableCell className={`${cellClass} whitespace-nowrap`}>
                    {event.payment.discountAmount === null
                      ? "—"
                      : `−${formatMoney(event.payment.discountAmount)} (${event.payment.discountPercent}%)`}
                  </TableCell>
                  <TableCell className={`${cellClass} whitespace-nowrap font-medium text-gray-800 dark:text-white/90`}>
                    {formatMoney(event.payment.paidAmount)}
                  </TableCell>
                </TableRow>
              ),
            )}
          </TableBody>
        </Table>
      </div>
      <div className="flex flex-wrap gap-x-6 gap-y-1 px-1 text-theme-sm text-gray-600 dark:text-gray-300">
        <span>
          სულ: {(user.usesCount ?? user.promotions?.length ?? 0).toLocaleString()} გამოყენება · {payments.length.toLocaleString()} გადახდა
        </span>
        <span>
          {PRICE_BEFORE_LABEL}: {hasPayments ? formatMoney(user.totalPriceBeforeDiscount) : "—"}
        </span>
        <span>
          გადახდილი:{" "}
          <span className="font-medium text-gray-800 dark:text-white/90">
            {hasPayments ? formatMoney(user.totalPaid) : "—"}
          </span>
        </span>
      </div>
    </div>
  );
};

interface UserRowProps {
  user: PromoCodeUserModel;
  open: boolean;
  onToggle: () => void;
}

const UserRow = ({ user, open, onToggle }: UserRowProps) => {
  const usesCount = user.usesCount ?? user.promotions?.length ?? 0;
  const paymentsCount = user.payments?.length ?? 0;
  return (
    <Fragment>
      <TableRow
        className="cursor-pointer hover:bg-gray-100 dark:hover:bg-white/[0.05]"
        onClick={onToggle}
      >
        <TableCell className={`${cellClass} w-8`}>
          <button
            type="button"
            aria-expanded={open}
            aria-label={open ? "ისტორიის დამალვა" : "გამოყენების ისტორია"}
            title={open ? "ისტორიის დამალვა" : "გამოყენების ისტორია"}
            className="inline-flex size-6 items-center justify-center rounded-md text-gray-500 hover:bg-gray-200 dark:hover:bg-gray-800"
          >
            {open ? <ChevronDown className="size-4" /> : <ChevronRight className="size-4" />}
          </button>
        </TableCell>
        <TableCell className={cellClass}>
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="font-medium text-gray-800 dark:text-white/90">{user.fullName || "—"}</span>
            {user.isDeleted && (
              <Badge size="sm" color="error">წაშლილი ანგარიში</Badge>
            )}
          </div>
          <div className="font-mono text-[11px] text-gray-400 dark:text-gray-500 break-all">{user.userId}</div>
        </TableCell>
        <TableCell className={`${cellClass} whitespace-nowrap`}>{user.phoneNumber || "—"}</TableCell>
        <TableCell className={cellClass}>
          <Badge size="sm" color={user.isUsable ? "success" : "light"}>
            {user.isUsable ? "აქტიური" : "ვადაგასული"}
          </Badge>
        </TableCell>
        <TableCell className={`${cellClass} whitespace-nowrap`}>
          {usesCount.toLocaleString()} გამოყენება · {paymentsCount.toLocaleString()} გადახდა
          <div className="text-xs text-gray-500 dark:text-gray-400">ბოლოს: {formatDate(user.lastUsedAt)}</div>
        </TableCell>
      </TableRow>
      {open && (
        <TableRow>
          <TableCell colSpan={USER_COLUMNS.length} className="bg-gray-50 px-3 py-3 dark:bg-gray-800/40">
            <UsageHistory user={user} />
          </TableCell>
        </TableRow>
      )}
    </Fragment>
  );
};

interface PromoCodeUsersModalProps {
  // null = closed
  promo: PromoCodeModel | null;
  onClose: () => void;
}

const PromoCodeUsersContent = ({ promo }: { promo: PromoCodeModel }) => {
  // 0-based here, 1-based on the API; the server pages by user
  const [page, setPageState] = useState(0);
  // Expanded user rows of the current page
  const [expanded, setExpanded] = useState<Set<string>>(() => new Set());
  const usersQuery = usePromoCodeUsersQuery(promo.id, { Page: page + 1, PageSize: PAGE_SIZE });

  const setPage = (next: number) => {
    setExpanded(new Set());
    setPageState(next);
  };
  const toggle = (userId: string) =>
    setExpanded((current) => {
      const next = new Set(current);
      if (next.has(userId)) next.delete(userId);
      else next.add(userId);
      return next;
    });

  const users = usersQuery.isError ? [] : (usersQuery.data?.items ?? []);
  const totalUsers = usersQuery.data?.totalCount ?? promo.usedUsersCount ?? 0;
  const totalPages = Math.max(1, Math.ceil(totalUsers / PAGE_SIZE));
  const hasEstimate = users.some((user) => (user.payments ?? []).some((p) => p.priceBeforeDiscountIsEstimate));

  return (
    <>
      <h4 className="mb-1 pr-12 text-xl font-semibold text-gray-800 dark:text-white/90">
        კოდის გამომყენებლები: <span className="font-mono">{promo.code}</span>
      </h4>
      <p className="mb-4 text-sm text-gray-500 dark:text-gray-400">
        {`${totalUsers.toLocaleString()} მომხმარებელი · ${promo.usedCount.toLocaleString()} გამოყენება`}
        {" · "}მომხმარებლის ისტორიის სანახავად დააჭირეთ სტრიქონს
      </p>

      <div className="rounded-xl border border-blue-light-200 bg-blue-light-50 px-4 py-3 mb-4 text-xs text-blue-light-700 dark:border-blue-light-500/30 dark:bg-blue-light-500/15 dark:text-blue-light-300">
        ნაჩვენებია მხოლოდ წარმატებული გადახდები. ფასი ფასდაკლებამდე არ ინახება — გამოთვლილია გადახდილი თანხიდან კოდის მიმდინარე პროცენტით. თუ პროცენტი გადახდის შემდეგ შეიცვალა, თანხა ახალ პროცენტს მიჰყვება.
        {hasEstimate && " * — 100%-იანი ფასდაკლებისას ნაჩვენებია გეგმის დღევანდელი ფასი (მიახლოებითი)."}
      </div>

      {usersQuery.isLoading && (
        <p className="py-8 text-center text-sm text-gray-500 dark:text-gray-400">მომხმარებლები იტვირთება...</p>
      )}

      {usersQuery.isError && (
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

      {usersQuery.isSuccess && totalUsers === 0 && (
        <p className="py-8 text-center text-sm text-gray-500 dark:text-gray-400">
          ეს კოდი ჯერ არავის გამოუყენებია
        </p>
      )}

      {users.length > 0 && (
        <div className="max-w-full overflow-x-auto rounded-2xl border border-gray-200 dark:border-gray-800">
          <Table>
            <TableHeader className="border-b border-gray-100 bg-gray-100 dark:border-white/[0.05] dark:bg-gray-900">
              <TableRow>
                {USER_COLUMNS.map((column, index) => (
                  <TableCell key={`${column}-${index}`} isHeader className={headerCellClass}>
                    {column}
                  </TableCell>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody className="divide-y divide-gray-100 dark:divide-white/[0.05]">
              {users.map((user) => (
                <UserRow
                  key={user.userId}
                  user={user}
                  open={expanded.has(user.userId)}
                  onToggle={() => toggle(user.userId)}
                />
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      {users.length > 0 && (
        <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <span className="text-sm text-gray-500 dark:text-gray-400 whitespace-nowrap">
            {page * PAGE_SIZE + 1}–{page * PAGE_SIZE + users.length} / {totalUsers}
          </span>
          <Pagination totalPages={totalPages} page={page} setPage={setPage} />
        </div>
      )}
    </>
  );
};

const PromoCodeUsersModal = ({ promo, onClose }: PromoCodeUsersModalProps) => (
  <Modal isOpen={!!promo} onClose={onClose} className="m-4 max-w-[1100px]">
    <div className="max-h-[90vh] overflow-y-auto rounded-3xl bg-white p-6 dark:bg-gray-900 sm:p-8">
      {/* Keyed by code so the page and expanded rows reset when another code is opened */}
      {promo && <PromoCodeUsersContent key={promo.id} promo={promo} />}
    </div>
  </Modal>
);

export default PromoCodeUsersModal;
