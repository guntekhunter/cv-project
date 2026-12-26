"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  BriefcaseBusiness,
  MapPin,
  Clock3,
  Building2,
  ExternalLink,
  Trash2,
} from "lucide-react";
import {
  employmentLabel,
  formatSalary,
  formatPublishedDate,
} from "@/app/utils/job";
import { Job } from "@/types/jobs";

type JobCardProps = {
  job: Job;
  onDelete?: (id: string) => void;
  deleting?: boolean;
};

export default function JobCard({ job, onDelete, deleting }: JobCardProps) {
  const router = useRouter();
  const publishedDate = formatPublishedDate(job.published_at);
  const [applying, setApplying] = useState(false);

  const handleCardClick = () => {
    router.push(`/loker/${job.id}`);
  };

  const handleApply = async (e: React.MouseEvent) => {
    e.stopPropagation();
    const storedUser = localStorage.getItem("user");
    const userId = storedUser ? parseInt(storedUser, 10) : null;

    if (userId && !Number.isNaN(userId)) {
      setApplying(true);
      try {
        await fetch("/api/add/apply-job", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            userId,
            jobId: job.id,
          }),
          keepalive: true,
        });
      } catch (err) {
        console.error("Failed to record job application:", err);
      } finally {
        setApplying(false);
      }
    }

    if (job.application_url) {
      window.open(job.application_url, "_blank", "noopener,noreferrer");
    }
  };

  return (
    <article
      onClick={handleCardClick}
      className="group flex cursor-pointer flex-col rounded-2xl border border-gray-200 bg-white p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:border-accent/40 hover:shadow-md"
    >
      <div className="flex items-start gap-3">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-secondary text-accent">
          <Building2 className="h-5 w-5" />
        </div>

        <div className="min-w-0 flex-1">
          <h2 className="line-clamp-2 font-bold leading-snug text-gray-900">
            {job.title}
          </h2>

          <p className="mt-1 truncate text-sm text-gray-500">
            {job.company || "Perusahaan"}
          </p>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-gray-100 px-3 py-1.5 text-xs font-medium text-gray-600">
          <MapPin className="h-3.5 w-3.5" />
          {job.location || "Lokasi tidak disebutkan"}
        </span>

        <span className="inline-flex items-center gap-1.5 rounded-full bg-secondary px-3 py-1.5 text-xs font-medium text-accent">
          <BriefcaseBusiness className="h-3.5 w-3.5" />
          {employmentLabel(job.employment_type)}
        </span>
      </div>

      <div className="mt-5 border-t border-gray-100 pt-4">
        <p className="text-sm font-semibold text-gray-800">
          {formatSalary(job)}
        </p>

        {publishedDate && (
          <p className="mt-2 flex items-center gap-1.5 text-xs text-gray-400">
            <Clock3 className="h-3.5 w-3.5" />
            Dipublikasikan {publishedDate}
          </p>
        )}
      </div>

      <div className="mt-5 flex items-center gap-2">
        <button
          type="button"
          onClick={handleCardClick}
          disabled={applying}
          className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-accent px-4 py-3 text-sm font-semibold text-white transition-colors hover:opacity-90 disabled:opacity-60"
        >
          {applying ? "Memproses..." : "Lihat Lowongan"}
          <ExternalLink className="h-4 w-4" />
        </button>

        {onDelete && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onDelete(job.id);
            }}
            disabled={deleting}
            aria-label="Hapus lowongan"
            className="flex items-center justify-center rounded-xl border border-red-200 bg-red-50 p-3 text-red-600 transition-colors hover:bg-red-100 disabled:opacity-60"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        )}
      </div>
    </article>
  );
}
