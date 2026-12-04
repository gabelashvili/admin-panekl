import type React from "react";
import { useState } from "react";

// Lives outside UsersList so its open state survives parent re-renders
const CollapsibleSection = ({
  title,
  children,
  defaultOpen = false,
}: {
  title: string;
  children: React.ReactNode;
  defaultOpen?: boolean;
}) => {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="rounded-xl border border-gray-100 dark:border-gray-800 overflow-hidden bg-white dark:bg-gray-900/60 shadow-sm">
      <button
        className="w-full flex items-center justify-between px-4 py-3 bg-gray-50 dark:bg-gray-800/60 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
        onClick={() => setOpen((o) => !o)}
      >
        <span className="font-medium text-gray-900 dark:text-white">{title}</span>
        <span className="text-gray-500 dark:text-gray-400 text-sm">
          {open ? "ჩაკეცვა" : "გახსნა"}
        </span>
      </button>
      {open && <div className="p-4">{children}</div>}
    </div>
  );
};

export default CollapsibleSection;
