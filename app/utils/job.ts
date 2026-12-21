import { Job } from "@/types/jobs";

export function normalizeEmploymentType(
  type: string | null | undefined,
): string {
  const value = (type ?? "").trim().toLowerCase();

  if (["full-time", "full time", "fulltime", "penuh waktu"].includes(value)) {
    return "fulltime";
  }

  if (
    ["internship", "intern", "magang", "internship program"].includes(value)
  ) {
    return "magang";
  }

  if (["contract", "kontrak", "contract-based"].includes(value)) {
    return "kontrak";
  }

  return value;
}

export function employmentLabel(type: string | null): string {
  const normalized = normalizeEmploymentType(type);

  if (normalized === "fulltime") return "Full-time";
  if (normalized === "magang") return "Magang";
  if (normalized === "kontrak") return "Kontrak";

  return type || "Tidak disebutkan";
}

export function formatSalary(job: Job): string {
  if (job.salary_min == null && job.salary_max == null) {
    return "Gaji tidak dicantumkan";
  }

  const currency = job.currency || "IDR";

  const format = (value: number) =>
    new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency,
      maximumFractionDigits: 0,
    }).format(value);

  if (job.salary_min != null && job.salary_max != null) {
    return `${format(job.salary_min)} - ${format(job.salary_max)}`;
  }

  if (job.salary_min != null) {
    return `Mulai ${format(job.salary_min)}`;
  }

  return `Hingga ${format(job.salary_max!)}`;
}

export function formatPublishedDate(date: string | null): string | null {
  if (!date) return null;

  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(date));
}
