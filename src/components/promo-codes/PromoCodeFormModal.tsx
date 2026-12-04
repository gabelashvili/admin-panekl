import { useEffect } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "react-toastify";
import { Modal } from "../ui/modal";
import Button from "../ui/button";
import Label from "../form/Label";
import Input from "../form/input/InputField";
import {
  PromoCodeModel,
  PromoCodeRequestModel,
} from "../../store/server/promo-codes/interfaces";
import {
  useCreatePromoCode,
  useUpdatePromoCode,
} from "../../store/server/promo-codes/mutations";
import { describePromoCodeError } from "./promoCodeErrors";

const isIntBetween = (value: number, min: number, max: number) =>
  Number.isInteger(value) && value >= min && value <= max;

// Same as LXNCP promo-codes-page.tsx, which mirrors PromoCodeValidationRules.cs:
// a free trial, a discount, or both (SkipFreeTrial only without a trial)
const schema = z
  .object({
    code: z
      .string()
      .trim()
      .min(1)
      .max(50)
      .regex(/^[A-Za-z0-9_-]+$/),
    hasDiscount: z.boolean(),
    discountPercent: z.number(),
    monthToUse: z.number(),
    hasFreeTrial: z.boolean(),
    freeTrialLength: z.number(),
    freeTrialUnit: z.enum(["Days", "Months"]),
    skipFreeTrial: z.boolean(),
  })
  .superRefine((values, ctx) => {
    if (values.hasDiscount) {
      if (!isIntBetween(values.discountPercent, 1, 100)) ctx.addIssue({ code: "custom", path: ["discountPercent"] });
      if (!isIntBetween(values.monthToUse, 1, 120)) ctx.addIssue({ code: "custom", path: ["monthToUse"] });
    }
    if (values.hasFreeTrial && !isIntBetween(values.freeTrialLength, 1, Number.MAX_SAFE_INTEGER)) {
      ctx.addIssue({ code: "custom", path: ["freeTrialLength"] });
    }
    if (!values.hasDiscount && !values.hasFreeTrial) ctx.addIssue({ code: "custom", path: ["hasDiscount"] });
  });
type FormValues = z.infer<typeof schema>;

const emptyValues: FormValues = {
  code: "",
  hasDiscount: true,
  discountPercent: 10,
  monthToUse: 1,
  hasFreeTrial: false,
  freeTrialLength: 14,
  freeTrialUnit: "Days",
  skipFreeTrial: false,
};

const toFormValues = (code: PromoCodeModel): FormValues => {
  const hasFreeTrial =
    code.freeTrialLength != null && (code.freeTrialUnit === "Days" || code.freeTrialUnit === "Months");
  const hasDiscount = code.discountPercent > 0;
  return {
    code: code.code,
    hasDiscount,
    discountPercent: hasDiscount ? code.discountPercent : emptyValues.discountPercent,
    monthToUse: hasDiscount ? code.monthToUse : emptyValues.monthToUse,
    hasFreeTrial,
    freeTrialLength: hasFreeTrial ? code.freeTrialLength! : emptyValues.freeTrialLength,
    freeTrialUnit: hasFreeTrial ? (code.freeTrialUnit as "Days" | "Months") : emptyValues.freeTrialUnit,
    skipFreeTrial: code.skipFreeTrial ?? false,
  };
};

const toRequest = (values: FormValues): PromoCodeRequestModel => ({
  code: values.code.trim().toUpperCase(),
  // no discount = 0 / 0 (allowed only with a free trial)
  discountPercent: values.hasDiscount ? values.discountPercent : 0,
  monthToUse: values.hasDiscount ? values.monthToUse : 0,
  skipFreeTrial: values.hasFreeTrial ? false : values.skipFreeTrial,
  // None removes a stored trial on update
  freeTrialLength: values.hasFreeTrial ? values.freeTrialLength : null,
  freeTrialUnit: values.hasFreeTrial ? values.freeTrialUnit : "None",
});

// The shared Switch is uncontrolled (defaultChecked); the form needs a controlled one
const Toggle = ({
  checked,
  disabled = false,
  onChange,
  label,
  hint,
}: {
  checked: boolean;
  disabled?: boolean;
  onChange: (checked: boolean) => void;
  label: string;
  hint: string;
}) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    disabled={disabled}
    onClick={() => onChange(!checked)}
    className={`flex w-full items-start justify-between gap-4 text-left ${
      disabled ? "cursor-not-allowed opacity-60" : "cursor-pointer"
    }`}
  >
    <span>
      <span className="block text-sm font-medium text-gray-700 dark:text-gray-300">{label}</span>
      <span className="mt-0.5 block text-xs text-gray-500 dark:text-gray-400">{hint}</span>
    </span>
    <span className="relative mt-0.5 shrink-0">
      <span
        className={`block h-6 w-11 rounded-full transition duration-150 ease-linear ${
          checked ? "bg-brand-500" : "bg-gray-200 dark:bg-white/10"
        }`}
      />
      <span
        className={`absolute left-0.5 top-0.5 h-5 w-5 transform rounded-full bg-white shadow-theme-sm duration-150 ease-linear ${
          checked ? "translate-x-full" : "translate-x-0"
        }`}
      />
    </span>
  </button>
);

const FieldError = ({ message }: { message?: string }) =>
  message ? <p className="mt-1.5 text-xs text-error-500">{message}</p> : null;

const numberValue = (value: number) => (Number.isNaN(value) ? "" : value);

interface PromoCodeFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  // null = create
  editing: PromoCodeModel | null;
}

const PromoCodeFormModal = ({ isOpen, onClose, editing }: PromoCodeFormModalProps) => {
  const createMutation = useCreatePromoCode();
  const updateMutation = useUpdatePromoCode();
  const isPending = createMutation.isPending || updateMutation.isPending;

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: emptyValues,
  });

  useEffect(() => {
    if (isOpen) {
      form.reset(editing ? toFormValues(editing) : emptyValues);
    }
  }, [isOpen, editing, form]);

  const close = () => {
    if (!isPending) onClose();
  };

  const onSubmit = form.handleSubmit((values) => {
    const body = toRequest(values);
    const callbacks = {
      onSuccess: () => {
        toast.success(editing ? "პრომო კოდი განახლდა" : "პრომო კოდი შეიქმნა");
        onClose();
      },
      onError: (error: unknown) => {
        toast.error(describePromoCodeError(error));
      },
    };
    if (editing) updateMutation.mutate({ id: editing.id, values: body }, callbacks);
    else createMutation.mutate(body, callbacks);
  });

  const errors = form.formState.errors;
  const hasFreeTrial = form.watch("hasFreeTrial");
  const hasDiscount = form.watch("hasDiscount");
  const skipFreeTrial = form.watch("skipFreeTrial");
  const setFlag = (name: "hasFreeTrial" | "hasDiscount" | "skipFreeTrial", on: boolean) =>
    form.setValue(name, on, { shouldDirty: true, shouldValidate: form.formState.isSubmitted });

  return (
    <Modal isOpen={isOpen} onClose={close} className="m-4 max-w-[600px]">
      <form
        onSubmit={onSubmit}
        noValidate
        className="no-scrollbar relative max-h-[90vh] w-full overflow-y-auto rounded-3xl bg-white p-6 dark:bg-gray-900 sm:p-8"
      >
        <h4 className="mb-6 pr-12 text-xl font-semibold text-gray-800 dark:text-white/90">
          {editing ? "პრომო კოდის რედაქტირება" : "პრომო კოდის შექმნა"}
        </h4>

        <div className="space-y-5">
          <div>
            <Label htmlFor="promo-code">კოდი</Label>
            <Controller
              control={form.control}
              name="code"
              render={({ field }) => (
                <Input
                  id="promo-code"
                  className="font-mono uppercase"
                  value={field.value}
                  onChange={field.onChange}
                  error={!!errors.code}
                  hint={
                    errors.code
                      ? "დაშვებულია მხოლოდ ლათინური ასოები, ციფრები, „-“ და „_“ (მაქს. 50 სიმბოლო)"
                      : "ლათინური ასოები, ციფრები, „-“ და „_“ (მაქს. 50). ინახება დიდი ასოებით."
                  }
                />
              )}
            />
          </div>

          <Toggle
            checked={hasFreeTrial}
            onChange={(on) => setFlag("hasFreeTrial", on)}
            label="უფასო საცდელი პერიოდი"
            hint="კოდი იწყებს ამ ხანგრძლივობის უფასო საცდელს (ბარათის შემოწმება Flitt-ით) ნაგულისხმევი და whitelist-ის საცდელის ნაცვლად. მხოლოდ ნომრებისთვის, რომლებსაც საცდელი ან გამოწერა ჯერ არ ჰქონიათ."
          />
          {hasFreeTrial && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="promo-trial-length">ხანგრძლივობა</Label>
                <Controller
                  control={form.control}
                  name="freeTrialLength"
                  render={({ field }) => (
                    <Input
                      id="promo-trial-length"
                      type="number"
                      min="1"
                      value={numberValue(field.value)}
                      onChange={(e) => field.onChange(e.target.valueAsNumber)}
                      error={!!errors.freeTrialLength}
                    />
                  )}
                />
                <FieldError message={errors.freeTrialLength && "მიუთითეთ 0-ზე მეტი მთელი რიცხვი"} />
              </div>
              <div>
                <Label htmlFor="promo-trial-unit">ერთეული</Label>
                <select
                  id="promo-trial-unit"
                  {...form.register("freeTrialUnit")}
                  className="h-11 w-full appearance-none rounded-lg border border-gray-300 bg-transparent px-4 py-2.5 text-sm text-gray-800 shadow-theme-xs focus:border-brand-300 focus:outline-hidden focus:ring-3 focus:ring-brand-500/20 dark:border-gray-700 dark:bg-gray-900 dark:text-white/90 dark:focus:border-brand-800"
                >
                  <option value="Days">დღე</option>
                  <option value="Months">თვე (კალენდარული)</option>
                </select>
              </div>
            </div>
          )}

          <Toggle
            checked={hasDiscount}
            onChange={(on) => setFlag("hasDiscount", on)}
            label="ფასდაკლება"
            hint="ფასიანი თვეები ფასდაკლებით. საცდელთან ერთად ფასდაკლება იწყება საცდელის დასრულების შემდეგ, შემდეგ კი სრული ფასი."
          />
          {hasDiscount && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="promo-discount">ფასდაკლება (%)</Label>
                <Controller
                  control={form.control}
                  name="discountPercent"
                  render={({ field }) => (
                    <Input
                      id="promo-discount"
                      type="number"
                      min="1"
                      max="100"
                      value={numberValue(field.value)}
                      onChange={(e) => field.onChange(e.target.valueAsNumber)}
                      error={!!errors.discountPercent}
                    />
                  )}
                />
                <FieldError message={errors.discountPercent && "მიუთითეთ 1-დან 100-მდე"} />
              </div>
              <div>
                <Label htmlFor="promo-months">მოქმედების ვადა (თვე)</Label>
                <Controller
                  control={form.control}
                  name="monthToUse"
                  render={({ field }) => (
                    <Input
                      id="promo-months"
                      type="number"
                      min="1"
                      max="120"
                      value={numberValue(field.value)}
                      onChange={(e) => field.onChange(e.target.valueAsNumber)}
                      error={!!errors.monthToUse}
                      hint={
                        errors.monthToUse
                          ? "მიუთითეთ 1-დან 120-მდე"
                          : "რამდენი თვე იმოქმედებს ფასდაკლება კოდის გამოყენებიდან."
                      }
                    />
                  )}
                />
              </div>
            </div>
          )}

          {errors.hasDiscount && (
            <div className="rounded-xl border border-error-500 bg-error-50 px-4 py-3 text-sm text-error-600 dark:border-error-500/30 dark:bg-error-500/15 dark:text-error-400">
              ჩართეთ უფასო საცდელი, ფასდაკლება ან ორივე.
            </div>
          )}

          <Toggle
            checked={!hasFreeTrial && skipFreeTrial}
            disabled={hasFreeTrial}
            onChange={(on) => setFlag("skipFreeTrial", on)}
            label="უფასო საცდელი პერიოდის გამოტოვება"
            hint={
              hasFreeTrial
                ? "მიუწვდომელია, როცა კოდს საცდელი პერიოდი აქვს."
                : "კოდის გამოყენებისას უფასო საცდელი არ ეძლევა (და მომავალშიც ვეღარ მიიღებს): ფასდაკლებული ფასიანი გამოწერა მაშინვე იწყება, მიმდინარე საცდელი წყდება. ბარათი ინახება Flitt-ით, 100%-ზეც. თუ საცდელი უკვე ამოწურულია, კოდი ჩვეულებრივად მუშაობს."
            }
          />

          {editing && editing.usedCount > 0 && (
            <div className="rounded-xl border border-warning-200 bg-warning-50 px-4 py-3 text-sm text-warning-700 dark:border-warning-500/30 dark:bg-warning-500/15 dark:text-orange-400">
              ფასდაკლების ცვლილება შეეხება {editing.usedCount.toLocaleString()} მომხმარებელს, ვისაც კოდი უკვე გამოყენებული აქვს.
            </div>
          )}
        </div>

        <div className="mt-6 flex items-center justify-end gap-3">
          <Button size="sm" variant="outline" onClick={close} disabled={isPending}>
            გაუქმება
          </Button>
          <Button size="sm" type="submit" loading={isPending} disabled={isPending}>
            {editing ? "შენახვა" : "შექმნა"}
          </Button>
        </div>
      </form>
    </Modal>
  );
};

export default PromoCodeFormModal;
