import { useRef, useState } from "react";
import dayjs from "dayjs";
import { Check, Copy, Pencil, Plus, Trash2 } from "lucide-react";
import ComponentCard from "../components/common/ComponentCard";
import Pagination from "../components/ui/pagination";
import Badge from "../components/ui/badge/Badge";
import Button from "../components/ui/button";
import Input from "../components/form/input/InputField";
import Select from "../components/form/Select";
import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableRow,
} from "../components/ui/table";
import { usePromoCodesQuery } from "../store/server/promo-codes/queries";
import { PromoCodeModel } from "../store/server/promo-codes/interfaces";
import PromoCodeFormModal from "../components/promo-codes/PromoCodeFormModal";
import DeletePromoCodeModal from "../components/promo-codes/DeletePromoCodeModal";
import PromoCodeUsersModal from "../components/promo-codes/PromoCodeUsersModal";

// Same options and default as LXNCP
const PAGE_SIZES = [10, 20, 50, 100];
const DEFAULT_PAGE_SIZE = 20;

const COLUMNS = [
  "კოდი",
  "ფასდაკლება",
  "მოქმედების ვადა",
  "უფასო საცდელი",
  "გამოყენებულია",
  "შექმნილია",
  "",
];

const headerCellClass =
  "px-4 py-3 text-start text-theme-sm font-medium text-gray-500 dark:text-gray-400";
const cellClass = "px-4 py-3 text-theme-sm text-gray-500 dark:text-gray-400";

const getErrorMessage = (error: unknown) => {
  // The axios interceptor rejects with the response body
  if (error && typeof error === "object") {
    const body = error as { message?: unknown; title?: unknown; detail?: unknown };
    for (const value of [body.detail, body.message, body.title]) {
      if (typeof value === "string" && value) return value;
    }
  }
  return null;
};

const PromoCodeChip = ({ code }: { code: string }) => {
  const [copied, setCopied] = useState(false);
  return (
    <span className="inline-flex items-center gap-1.5">
      <span className="rounded-lg bg-brand-50 px-2 py-1 font-mono text-[13px] font-semibold tracking-wide text-brand-600 dark:bg-brand-500/15 dark:text-brand-400">
        {code}
      </span>
      <button
        type="button"
        title={copied ? "დაკოპირდა" : "კოპირება"}
        aria-label="კოპირება"
        className="inline-flex size-6 items-center justify-center rounded-md text-gray-400 hover:bg-gray-100 hover:text-gray-700 dark:hover:bg-gray-800 dark:hover:text-gray-200"
        onClick={(e) => {
          // The row click opens the edit dialog
          e.stopPropagation();
          void navigator.clipboard?.writeText(code).then(() => {
            setCopied(true);
            setTimeout(() => setCopied(false), 1200);
          });
        }}
      >
        {copied ? <Check className="size-3.5 text-success-500" /> : <Copy className="size-3.5" />}
      </button>
    </span>
  );
};

const FreeTrialCell = ({ promo }: { promo: PromoCodeModel }) => {
  if (promo.freeTrialLength != null && promo.freeTrialUnit === "Days") {
    return <Badge size="sm" color="success">{promo.freeTrialLength} დღე</Badge>;
  }
  if (promo.freeTrialLength != null && promo.freeTrialUnit === "Months") {
    return <Badge size="sm" color="success">{promo.freeTrialLength} თვე</Badge>;
  }
  return promo.skipFreeTrial ? (
    <Badge size="sm" color="warning">საცდელის გარეშე</Badge>
  ) : (
    <span>—</span>
  );
};

const PromoCodesPage = () => {
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);
  const [search, setSearch] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<PromoCodeModel | null>(null);
  const [deleting, setDeleting] = useState<PromoCodeModel | null>(null);
  const [viewingUsers, setViewingUsers] = useState<PromoCodeModel | null>(null);

  const openCreate = () => {
    setEditing(null);
    setFormOpen(true);
  };
  const openEdit = (promo: PromoCodeModel) => {
    setEditing(promo);
    setFormOpen(true);
  };

  const promoCodesQuery = usePromoCodesQuery({
    Page: page + 1,
    PageSize: pageSize,
    SearchTerm: search || null,
  });

  const items = promoCodesQuery.data?.items ?? [];
  const totalCount = promoCodesQuery.data?.totalCount ?? 0;
  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));
  const showError = promoCodesQuery.isError && items.length === 0;

  let message: string | null = null;
  if (promoCodesQuery.isLoading) message = "პრომო კოდები იტვირთება...";
  else if (!showError && items.length === 0) {
    message = search ? "ვერაფერი მოიძებნა" : "პრომო კოდები ჯერ არ არის";
  }

  return (
    <div className="space-y-5">
      <div className="rounded-xl border border-blue-light-200 bg-blue-light-50 px-4 py-3 text-sm text-blue-light-700 dark:border-blue-light-500/30 dark:bg-blue-light-500/15 dark:text-blue-light-300">
        ფასდაკლების პროცენტის ცვლილება ვრცელდება იმ მომხმარებლებზეც, ვისაც კოდი უკვე გამოყენებული აქვს. თვეების რაოდენობის ცვლილება ეხება მხოლოდ შემდგომ გამოყენებებს. გამოყენებული კოდის წაშლა შეუძლებელია.
      </div>
      <ComponentCard
        title="პრომო კოდები"
        desc="ფასდაკლების კოდების შექმნა, რედაქტირება და წაშლა."
        bodyClassName="sm:p-0"
        renderHeader={() => (
          <div className="flex items-center gap-4 w-fit pr-6">
            <Button size="sm" startIcon={<Plus className="size-4" />} onClick={openCreate} className="whitespace-nowrap">
              ახალი კოდი
            </Button>
            <Input
              placeholder="ძიება კოდით…"
              onChange={(e) => {
                if (timer.current) {
                  clearTimeout(timer.current);
                }
                const value = e.target.value.trim();
                timer.current = setTimeout(() => {
                  setPage(0);
                  setSearch(value);
                }, 300);
              }}
            />
          </div>
        )}
      >
        <div className="overflow-hidden bg-white dark:bg-white/[0.03]">
          <div className="max-w-full overflow-x-auto">
            <Table>
              <TableHeader className="border-b border-gray-100 bg-gray-100 dark:border-white/[0.05] dark:bg-gray-900">
                <TableRow>
                  {COLUMNS.map((column) => (
                    <TableCell key={column} isHeader className={headerCellClass}>
                      {column}
                    </TableCell>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody
                className={`divide-y divide-gray-100 dark:divide-white/[0.05] [&>tr]:even:bg-gray-50 dark:[&>tr]:even:bg-gray-900/50 ${
                  promoCodesQuery.isPlaceholderData ? "opacity-60" : ""
                }`}
              >
                {message && (
                  <TableRow>
                    <TableCell colSpan={COLUMNS.length} className="px-4 py-6 text-center text-gray-500 dark:text-gray-400">
                      {message}
                      {!promoCodesQuery.isLoading && search && (
                        <p className="mt-1 text-xs">სცადეთ ძიების შეცვლა ან გასუფთავება.</p>
                      )}
                    </TableCell>
                  </TableRow>
                )}
                {showError && (
                  <TableRow>
                    <TableCell colSpan={COLUMNS.length} className="px-4 py-6 text-center">
                      <p className="text-sm font-medium text-error-600 dark:text-error-400">
                        პრომო კოდების ჩატვირთვა ვერ მოხერხდა
                      </p>
                      {getErrorMessage(promoCodesQuery.error) && (
                        <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                          {getErrorMessage(promoCodesQuery.error)}
                        </p>
                      )}
                      <div className="mt-3 flex justify-center">
                        <Button
                          size="sm"
                          variant="outline"
                          loading={promoCodesQuery.isFetching}
                          onClick={() => void promoCodesQuery.refetch()}
                        >
                          ხელახლა ცდა
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                )}
                {items.map((promo) => (
                  <TableRow
                    key={promo.id}
                    className="cursor-pointer hover:bg-gray-100 dark:hover:bg-white/[0.05]"
                    onClick={() => openEdit(promo)}
                  >
                    <TableCell className={cellClass}>
                      <PromoCodeChip code={promo.code} />
                    </TableCell>
                    <TableCell className={cellClass}>
                      {promo.discountPercent > 0 ? (
                        <span className="text-base font-bold text-gray-800 dark:text-white/90">
                          −{promo.discountPercent}%
                        </span>
                      ) : (
                        "ფასდაკლების გარეშე"
                      )}
                    </TableCell>
                    <TableCell className={cellClass}>
                      {promo.monthToUse > 0 ? `${promo.monthToUse} თვე` : "—"}
                    </TableCell>
                    <TableCell className={cellClass}>
                      <FreeTrialCell promo={promo} />
                    </TableCell>
                    <TableCell className={cellClass}>
                      {promo.usedCount > 0 ? (
                        <button
                          type="button"
                          title="მომხმარებლების ნახვა"
                          className="rounded-full hover:opacity-80 focus:outline-hidden focus-visible:ring-2 focus-visible:ring-brand-500/40"
                          onClick={(e) => {
                            // The row click opens the edit dialog
                            e.stopPropagation();
                            setViewingUsers(promo);
                          }}
                        >
                          <Badge size="sm" color="success">
                            <span className="underline decoration-dotted underline-offset-2">
                              {promo.usedCount.toLocaleString()} მომხმარებელი
                            </span>
                          </Badge>
                        </button>
                      ) : (
                        <Badge size="sm" color="light">
                          {promo.usedCount.toLocaleString()} მომხმარებელი
                        </Badge>
                      )}
                    </TableCell>
                    <TableCell className={cellClass}>
                      {dayjs(promo.createdAt).format("DD/MM/YYYY")}
                    </TableCell>
                    <TableCell className={`${cellClass} text-end`}>
                      <span className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          title="რედაქტირება"
                          aria-label="რედაქტირება"
                          className="inline-flex size-8 items-center justify-center rounded-md text-gray-500 hover:bg-gray-100 hover:text-gray-800 dark:hover:bg-gray-800 dark:hover:text-gray-200"
                          onClick={(e) => {
                            e.stopPropagation();
                            openEdit(promo);
                          }}
                        >
                          <Pencil className="size-4" />
                        </button>
                        <button
                          type="button"
                          title="წაშლა"
                          aria-label="წაშლა"
                          className="inline-flex size-8 items-center justify-center rounded-md text-error-500 hover:bg-error-50 hover:text-error-600 dark:hover:bg-error-500/15"
                          onClick={(e) => {
                            e.stopPropagation();
                            setDeleting(promo);
                          }}
                        >
                          <Trash2 className="size-4" />
                        </button>
                      </span>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>
        <div className="border-t rounded-b-2xl py-4 px-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
            <span className="whitespace-nowrap">გვერდზე</span>
            <Select
              className="w-24"
              defaultValue={String(pageSize)}
              options={PAGE_SIZES.map((size) => ({ value: String(size), label: String(size) }))}
              onChange={(value) => {
                setPage(0);
                setPageSize(Number(value) || DEFAULT_PAGE_SIZE);
              }}
            />
            {totalCount > 0 && (
              <span className="whitespace-nowrap">
                {page * pageSize + 1}–{Math.min((page + 1) * pageSize, totalCount)} / {totalCount}
              </span>
            )}
          </div>
          {promoCodesQuery.data && (
            <Pagination totalPages={totalPages} page={page} setPage={setPage} />
          )}
        </div>
      </ComponentCard>

      <PromoCodeFormModal isOpen={formOpen} onClose={() => setFormOpen(false)} editing={editing} />
      <DeletePromoCodeModal promo={deleting} onClose={() => setDeleting(null)} />
      <PromoCodeUsersModal promo={viewingUsers} onClose={() => setViewingUsers(null)} />
    </div>
  );
};

export default PromoCodesPage;
