"use client";

import { BriefcaseBusiness } from "lucide-react";

type JobEmptyStateProps = {
  onReset: () => void;
};

export default function JobEmptyState({ onReset }: JobEmptyStateProps) {
  return (
    <div className="rounded-2xl border border-gray-200 bg-white px-6 py-16 text-center">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gray-100 text-gray-400">
        <BriefcaseBusiness className="h-7 w-7" />
      </div>

      <h3 className="mt-4 font-bold text-gray-900">
        Belum ada lowongan yang cocok
      </h3>

      <p className="mt-2 text-sm text-gray-500">
        Coba ubah kata kunci atau filter pencarianmu.
      </p>

      <button
        type="button"
        onClick={onReset}
        className="mt-5 rounded-xl bg-accent px-5 py-2.5 text-sm font-semibold text-white hover:opacity-90"
      >
        Hapus Filter
      </button>
    </div>
  );
}
