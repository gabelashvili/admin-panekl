import type React from "react";

export type Row = { label: string; value: React.ReactNode };

export const Rows = ({ rows }: { rows: Row[] }) => (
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

export const MessageRow = ({ text, error = false }: { text: string; error?: boolean }) => (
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

export const GroupTitle = ({ children }: { children: React.ReactNode }) => (
  <p className="mb-2 text-xs leading-normal text-gray-500 dark:text-gray-400">{children}</p>
);
