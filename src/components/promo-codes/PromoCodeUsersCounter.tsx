import Badge from "../ui/badge/Badge";
import { PromoCodeModel } from "../../store/server/promo-codes/interfaces";

interface PromoCodeUsersCounterProps {
  promo: PromoCodeModel;
  onOpen: (promo: PromoCodeModel) => void;
}

// usedUsersCount = distinct users (from the list response); usedCount counts uses and is only shown in the tooltip
const PromoCodeUsersCounter = ({ promo, onOpen }: PromoCodeUsersCounterProps) => {
  const usersCount = promo.usedUsersCount ?? 0;
  const label = `${usersCount.toLocaleString()} მომხმარებელი`;

  if (usersCount <= 0) {
    return <Badge size="sm" color="light">{label}</Badge>;
  }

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
