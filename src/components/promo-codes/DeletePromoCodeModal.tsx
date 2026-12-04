import { toast } from "react-toastify";
import { Modal } from "../ui/modal";
import Button from "../ui/button";
import { PromoCodeModel } from "../../store/server/promo-codes/interfaces";
import { useDeletePromoCode } from "../../store/server/promo-codes/mutations";
import { describePromoCodeError } from "./promoCodeErrors";

interface DeletePromoCodeModalProps {
  // null = closed
  promo: PromoCodeModel | null;
  onClose: () => void;
}

const DeletePromoCodeModal = ({ promo, onClose }: DeletePromoCodeModalProps) => {
  const deleteMutation = useDeletePromoCode();
  const isPending = deleteMutation.isPending;

  const close = () => {
    if (!isPending) onClose();
  };

  const confirm = () => {
    if (!promo) return;
    deleteMutation.mutate(promo.id, {
      onSuccess: () => {
        toast.success("პრომო კოდი წაიშალა");
        onClose();
      },
      // Same as LXNCP: show the reason and close
      onError: (error) => {
        toast.error(describePromoCodeError(error));
        onClose();
      },
    });
  };

  return (
    <Modal isOpen={!!promo} onClose={close} className="m-4 max-w-[480px]">
      <div className="rounded-3xl bg-white p-6 dark:bg-gray-900 sm:p-8">
        <h4 className="mb-3 pr-12 text-xl font-semibold text-gray-800 dark:text-white/90">
          პრომო კოდის წაშლა
        </h4>
        {promo && (
          <p className="text-sm text-gray-600 dark:text-gray-400">
            წაიშალოს კოდი <span className="font-mono font-semibold">{promo.code}</span>? მოქმედება შეუქცევადია.
          </p>
        )}
        {promo && promo.usedCount > 0 && (
          <div className="mt-4 rounded-xl border border-warning-200 bg-warning-50 px-4 py-3 text-sm text-warning-700 dark:border-warning-500/30 dark:bg-warning-500/15 dark:text-orange-400">
            კოდი უკვე გამოყენებულია ({promo.usedCount.toLocaleString()}) — სერვერი წაშლას არ დაუშვებს.
          </div>
        )}
        <div className="mt-6 flex items-center justify-end gap-3">
          <Button size="sm" variant="outline" onClick={close} disabled={isPending}>
            გაუქმება
          </Button>
          <Button
            size="sm"
            onClick={confirm}
            loading={isPending}
            disabled={isPending}
            className="bg-error-500! hover:bg-error-600! disabled:bg-error-300!"
          >
            წაშლა
          </Button>
        </div>
      </div>
    </Modal>
  );
};

export default DeletePromoCodeModal;
