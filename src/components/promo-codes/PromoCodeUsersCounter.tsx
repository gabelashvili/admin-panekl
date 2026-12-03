import Badge from "../ui/badge/Badge";
import { PromoCodeModel } from "../../store/server/promo-codes/interfaces";
import { usePromoCodeUsersQuery } from "../../store/server/promo-codes/queries";

interface PromoCodeUsersCounterProps {
  promo: PromoCodeModel;
  onOpen: (promo: PromoCodeModel) => void;
}

// usedCount counts uses (UserPromotion rows); the badge shows distinct users from the same query the modal reads
const PromoCodeUsersCounter = ({ promo, onOpen }: PromoCodeUsersCounterProps) => {
  const hasUses = promo.usedCount > 0;
  const usersQuery = usePromoCodeUsersQuery(hasUses ? promo.id : null);

  if (!hasUses) {
    return <Badge size="sm" color="light">0 მომხმარებელი</Badge>;
  }

  let label: string;
  if (usersQuery.isSuccess) label = `${usersQuery.data.length.toLocaleString()} მომხმარებელი`;
  else if (usersQuery.isError) label = `${promo.usedCount.toLocaleString()} გამოყენება`;
  else label = "იტვირთება…";

  return (
    <button
      type="button"
      title={`მომხმარებლების ნახვა · ${promo.usedCount.toLocaleString()} გამოყენება`}
      className="rounded-full hover:opacity-80 focus:outline-hidden focus-visible:ring-2 focus-visible:ring-brand-500/40"
      onClick={(e) => {
        // The row click opens the edit dialog
        e.stopPropagation();
        onOpen(promo);
      }}
    >
      <Badge size="sm" color="success">
        <span className="underline decoration-dotted underline-offset-2">{label}</span>
      </Badge>
    </button>
  );
};

export default PromoCodeUsersCounter;
