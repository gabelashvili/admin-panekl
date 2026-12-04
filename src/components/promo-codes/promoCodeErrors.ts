import { PromoCodeErrorModel } from "../../store/server/promo-codes/interfaces";

// Georgian texts from LXNCP ka.ts errors.codes
const CODE_MESSAGES: Record<string, string> = {
  PROMO_CODE_ALREADY_EXISTS: "ასეთი პრომო კოდი უკვე არსებობს.",
  PROMO_CODE_IN_USE: "პრომო კოდი უკვე გამოყენებულია და მისი წაშლა შეუძლებელია.",
  PROMO_CODE_NOT_FOUND: "პრომო კოდი ვერ მოიძებნა.",
  PROMO_CODE_SKIP_FREE_TRIAL_WITH_FREE_TRIAL:
    "უფასო საცდელი პერიოდის მქონე პრომო კოდს არ შეუძლია საცდელის გამოტოვება.",
};

const HTTP_MESSAGES: Record<number, string> = {
  400: "მოთხოვნა არასწორია.",
  403: "ამ მოქმედების უფლება არ გაქვთ.",
  404: "მოთხოვნილი ჩანაწერი ვერ მოიძებნა.",
  409: "კონფლიქტი: ჩანაწერი უკვე არსებობს ან გამოიყენება.",
  500: "სერვერის შეცდომა. სცადეთ მოგვიანებით.",
};

// The axios interceptor rejects with the response body; without a response it throws a TypeError
export const describePromoCodeError = (error: unknown): string => {
  if (!error || typeof error !== "object" || error instanceof Error) {
    return "სერვერთან კავშირი ვერ დამყარდა. სცადეთ ხელახლა.";
  }
  const body = error as PromoCodeErrorModel;
  if (body.statusCode && CODE_MESSAGES[body.statusCode]) return CODE_MESSAGES[body.statusCode];
  if (body.errors) {
    const messages = Object.values(body.errors).flat();
    if (messages.length) return `მონაცემები არასწორია: ${messages.join("; ")}`;
  }
  const status = body.httpStatusCode;
  // 400 GENERAL_ERROR carries the FluentValidation summary
  if (status === 400 && body.error) return `მონაცემები არასწორია: ${body.error}`;
  if (status && HTTP_MESSAGES[status]) return HTTP_MESSAGES[status];
  if (status && status >= 500) return HTTP_MESSAGES[500];
  if (body.error) return body.error;
  return "მოულოდნელი შეცდომა. სცადეთ ხელახლა.";
};
