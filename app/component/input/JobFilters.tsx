"use client";

import {
  BriefcaseBusiness,
  MapPin,
  Search,
  SlidersHorizontal,
} from "lucide-react";

import { EMPLOYMENT_TYPES } from "@/app/constant/job";

type JobFiltersProps = {
  searchTitle: string;
  location: string;
  employmentType: string;
  locations: string[];
  onSearchChange: (value: string) => void;
  onLocationChange: (value: string) => void;
  onEmploymentTypeChange: (value: string) => void;
  onReset: () => void;
};

export default function JobFilters({
  searchTitle,
  location,
  employmentType,
  locations,
  onSearchChange,
  onLocationChange,
  onEmploymentTypeChange,
  onReset,
}: JobFiltersProps) {
  return (
    <div className="mx-auto mt-9 max-w-5xl rounded-2xl border border-gray-200 bg-white p-3 shadow-sm md:p-4">
      <div className="grid grid-cols-1 gap-3 md:grid-cols-[1.5fr_1fr_1fr_auto]">
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />

          <input
            type="search"
            value={searchTitle}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Cari posisi atau perusahaan"
            aria-label="Cari posisi atau perusahaan"
            className="h-12 w-full rounded-xl border border-gray-200 bg-gray-50 pl-10 pr-3 text-sm outline-none transition focus:border-accent focus:ring-2 focus:ring-accent/10"
          />
        </div>

        <div className="relative">
          <MapPin className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />

          <select
            value={location}
            onChange={(event) => onLocationChange(event.target.value)}
            aria-label="Filter lokasi"
            className="h-12 w-full appearance-none rounded-xl border border-gray-200 bg-gray-50 pl-10 pr-3 text-sm text-gray-700 outline-none focus:border-accent focus:ring-2 focus:ring-accent/10"
          >
            <option value="all">Semua lokasi</option>

            {locations.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>

        <div className="relative">
          <BriefcaseBusiness className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />

          <select
            value={employmentType}
            onChange={(event) => onEmploymentTypeChange(event.target.value)}
            aria-label="Filter tipe pekerjaan"
            className="h-12 w-full appearance-none rounded-xl border border-gray-200 bg-gray-50 pl-10 pr-3 text-sm text-gray-700 outline-none focus:border-accent focus:ring-2 focus:ring-accent/10"
          >
            {EMPLOYMENT_TYPES.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          onClick={onReset}
          className="flex h-12 items-center justify-center gap-2 rounded-xl border border-gray-200 px-4 text-sm font-semibold text-gray-600 transition hover:bg-gray-100"
        >
          <SlidersHorizontal className="h-4 w-4" />
          Reset
        </button>
      </div>
    </div>
  );
}
