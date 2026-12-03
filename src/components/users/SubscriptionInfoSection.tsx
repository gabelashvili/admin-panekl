import type React from "react";
import dayjs from "dayjs";
import CollapsibleSection from "./CollapsibleSection";
import PhoneLink from "../common/PhoneLink";
import { useSubscriptionInfoQuery } from "../../store/server/subscription/queries";
import {
  SubscriptionInfoSubscriptionModel,
  SubscriptionRole,
  SubscriptionSource,
  SubscriptionStatus,
} from "../../store/server/subscription/interfaces";

const statusLabels: Record<SubscriptionStatus, string> = {
  FreeTrial: "უფასო საცდელი",
  PendingPayment: "გადახდის მოლოდინში",
  Active: "აქტიური",
  ActiveCancelled: "აქტიური (გაუქმებული)",
  Expired: "ვადაგასული",
  Cancelled: "გაუქმებული",
  Suspended: "შეჩერებული",
};

const sourceLabels: Record<SubscriptionSource, string> = {
  Paid: "გადახდილი",
  AdminGrant: "ადმინის მიერ მინიჭებული",
};

const roleLabels: Record<SubscriptionRole, string> = {
  None: "არ აქვს",
  Owner: "მთავარი გადამხდელი",
  Coverage: "დაფარულია სხვის პაკეტით",
};

const formatDate = (value?: string | null) =>
  value ? dayjs(value).format("MM/DD/YYYY HH:mm") : "—";

const yesNo = (value: boolean) => (value ? "დიახ" : "არა");

// Capacity 0 means "no limit" on non-fixed plans
const formatCapacity = (capacity: number | null) => {
  if (capacity === null || capacity === undefined) return "—";
  return capacity === 0 ? "შეუზღუდავი" : capacity;
};

type Row = { label: string; value: React.ReactNode };

const Rows = ({ rows }: { rows: Row[] }) => (
  <div className="rounded-xl border border-gray-100 dark:border-gray-800 overflow-hidden">
    {rows.map((row) => (
      <div
        key={row.label}
        className="flex justify-between gap-4 px-4 py-3 bg-gray-50 dark:bg-gray-800/40 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
      >
        <span className="text-sm text-gray-600 dark:text-gray-300">{row.label}</span>
        <span className="font-medium text-gray-900 dark:text-white text-right">{row.value}</span>
      </div>
    ))}
  </div>
);

const MessageRow = ({ text, error = false }: { text: string; error?: boolean }) => (
  <div className="rounded-xl border border-gray-100 dark:border-gray-800 overflow-hidden">
    <div
      className={`px-4 py-3 bg-gray-50 dark:bg-gray-800/40 text-sm ${
        error ? "text-error-500" : "text-gray-600 dark:text-gray-300"
      }`}
    >
      {text}
    </div>
  </div>
);

const GroupTitle = ({ children }: { children: React.ReactNode }) => (
  <p className="mb-2 text-xs leading-normal text-gray-500 dark:text-gray-400">{children}</p>
);

const subscriptionRows = (subscription: SubscriptionInfoSubscriptionModel): Row[] => [
  { label: "სტატუსი", value: statusLabels[subscription.status] ?? subscription.status },
  { label: "გეგმა", value: subscription.planName || `#${subscription.subscriptionPlanId}` },
  { label: "ტევადობა", value: formatCapacity(subscription.capacity) },
  { label: "დაწყების თარიღი", value: formatDate(subscription.startDate) },
  { label: "დასრულების თარიღი", value: formatDate(subscription.endDate) },
  { label: "საშეღავათო პერიოდის დასრულება", value: formatDate(subscription.gracePeriodEndDate) },
  { label: "წყარო", value: sourceLabels[subscription.source] ?? subscription.source },
];

const SubscriptionInfoContent = ({ userId }: { userId: string }) => {
  const { data, isLoading, isError } = useSubscriptionInfoQuery(userId);

  if (isLoading) return <MessageRow text="იტვირთება..." />;
  if (isError || !data) return <MessageRow text="გამოწერის ინფორმაციის ჩატვირთვა ვერ მოხერხდა" error />;

  const { subscription, role, freeTrial } = data;
  const coveredPhones = role?.coveredPhones ?? [];

  return (
    <div className="space-y-4">
      <div>
        <GroupTitle>გამოწერა</GroupTitle>
        <Rows rows={[{ label: "წვდომა", value: data.hasAccess ? "აქვს" : "არ აქვს" }]} />
        <div className="mt-2">
          {subscription ? (
            <Rows
              rows={[
                {
                  label: "გამოწერა",
                  value: subscription.isCurrent ? "მიმდინარე" : "ბოლო (დასრულებული)",
                },
                ...subscriptionRows(subscription),
              ]}
            />
          ) : (
            <MessageRow text="საკუთარი გამოწერა არ აქვს" />
          )}
        </div>
      </div>

      <div>
        <GroupTitle>როლი</GroupTitle>
        <Rows rows={[{ label: "როლი", value: roleLabels[role?.role ?? "None"] ?? role?.role }]} />

        {role?.role === "Coverage" && (
          <div className="mt-2 space-y-2">
            <Rows
              rows={[
                { label: "გადამხდელი", value: role.payer?.name || "—" },
                {
                  label: "გადამხდელის ტელეფონი",
                  value: <PhoneLink phoneNumber={role.payer?.phoneNumber} fallback="—" />,
                },
              ]}
            />
            {role.coveringSubscription ? (
              <Rows rows={subscriptionRows(role.coveringSubscription)} />
            ) : (
              <MessageRow text="დამფარავი პაკეტის ინფორმაცია არ მოიძებნა" />
            )}
          </div>
        )}

        {role?.role === "Owner" && (
          <div className="mt-2">
            {coveredPhones.length ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {coveredPhones.map((phone) => (
                  <div
                    key={phone.userId ?? phone.phoneNumber}
                    className="relative p-3 rounded-xl border w-full border-gray-200 dark:border-gray-800"
                  >
                    <p className="mb-2 text-xs leading-normal text-gray-500 dark:text-gray-400">
                      ტელეფონის ნომერი
                    </p>
                    <p className="text-sm font-medium text-gray-800 dark:text-white/90">
                      <PhoneLink phoneNumber={phone.phoneNumber} fallback="—" />
                    </p>

                    <p className="mt-3 mb-2 text-xs leading-normal text-gray-500 dark:text-gray-400">
                      სახელი, გვარი
                    </p>
                    <p className="text-sm font-medium text-gray-800 dark:text-white/90">
                      {phone.name || "—"}
                    </p>

                    <p className="mt-3 mb-2 text-xs leading-normal text-gray-500 dark:text-gray-400">
                      დაფარულია
                    </p>
                    <p className="text-sm font-medium text-gray-800 dark:text-white/90">
                      {formatDate(phone.coveredSince)}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <MessageRow text="დაფარული ნომრები არ არის" />
            )}
          </div>
        )}
      </div>

      <div>
        <GroupTitle>უფასო საცდელი პერიოდი</GroupTitle>
        <Rows
          rows={[
            { label: "საცდელი პერიოდი ახლა", value: yesNo(!!freeTrial?.onTrialNow) },
            {
              label: "ხანგრძლივობა",
              value: freeTrial?.durationInDays ? `${freeTrial.durationInDays} დღე` : "—",
            },
            { label: "დაწყების თარიღი", value: formatDate(freeTrial?.startedAt) },
            { label: "დასრულების თარიღი", value: formatDate(freeTrial?.endsAt) },
            { label: "გაუქმებული", value: yesNo(!!freeTrial?.canceled) },
          ]}
        />
      </div>
    </div>
  );
};

// CollapsibleSection mounts its children only while open, so the query runs only then
const SubscriptionInfoSection = ({ userId }: { userId?: string | null }) => {
  return (
    <CollapsibleSection title="გამოწერის ინფორმაცია">
      {userId ? (
        <SubscriptionInfoContent userId={userId} />
      ) : (
        <MessageRow text="მომხმარებლის ID არ მოიძებნა" />
      )}
    </CollapsibleSection>
  );
};

export default SubscriptionInfoSection;
