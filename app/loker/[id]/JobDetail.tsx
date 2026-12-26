"use client";

import React, { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowUpRight,
  BriefcaseBusiness,
  Building2,
  CalendarDays,
  Clock,
  MapPin,
  Share2,
  Wallet,
} from "lucide-react";
import { Job } from "@/types/jobs";
import {
  employmentLabel,
  formatPublishedDate,
  formatSalary,
} from "@/app/utils/job";

export default function JobDetail() {
  const params = useParams();
  const router = useRouter();
  const id = params?.id as string;

  const [job, setJob] = useState<Job | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [applying, setApplying] = useState(false);

  useEffect(() => {
    if (!id) return;

    const fetchDetail = async () => {
      setLoading(true);
      setError("");
      try {
        const res = await fetch(
          `/api/get/get-job-detail?id=${encodeURIComponent(id)}`,
          { cache: "no-store" },
        );
        const contentType = res.headers.get("content-type") || "";
        if (!contentType.includes("application/json")) {
          throw new Error(
            `Server mengembalikan respons tidak valid (status ${res.status}).`,
          );
        }

        const result = await res.json();

        if (!res.ok || !result.status || !result.data) {
          throw new Error(result.error || "Lowongan tidak ditemukan.");
        }

        setJob(result.data);
      } catch (err: any) {
        setError(err.message || "Gagal memuat detail lowongan.");
      } finally {
        setLoading(false);
      }
    };

    void fetchDetail();
  }, [id]);

  const handleBack = () => {
    router.push("/loker");
  };

  const handleApply = async () => {
    if (!job) return;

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

  const handleShare = async () => {
    if (!job) return;
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({
          title: job.title,
          text: `${job.title} di ${job.company || "Perusahaan"}`,
          url: window.location.href,
        });
      } catch {
        // Sharing cancelled or unavailable.
      }
    } else if (typeof navigator !== "undefined") {
      await navigator.clipboard?.writeText(window.location.href);
    }
  };

  if (loading) {
    return (
      <main className="min-h-screen bg-gray-50 pb-12 text-gray-900">
        <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8">
          <div className="h-5 w-44 animate-pulse rounded bg-gray-200" />
          <div className="mt-6 h-64 animate-pulse rounded-2xl border border-gray-200 bg-white p-6" />
        </div>
      </main>
    );
  }

  if (error || !job) {
    return (
      <main className="min-h-screen bg-gray-50 pb-12 text-gray-900">
        <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8">
          <button
            onClick={handleBack}
            className="mb-5 inline-flex items-center gap-2 text-sm font-medium text-gray-500 transition hover:text-gray-900"
          >
            <ArrowLeft size={17} />
            Kembali ke daftar lowongan
          </button>
          <div className="rounded-2xl border border-red-200 bg-white p-8 text-center shadow-sm">
            <p className="text-base font-semibold text-gray-900">
              {error || "Lowongan tidak ditemukan."}
            </p>
          </div>
        </div>
      </main>
    );
  }

  const publishedDate = formatPublishedDate(job.published_at);
  const expiresDate = formatPublishedDate(job.expires_at);

  return (
    <main className="min-h-screen bg-gray-50 pb-12 text-gray-900 pt-[4rem]">
      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8">
        <button
          onClick={handleBack}
          className="mb-5 inline-flex items-center gap-2 text-sm font-medium text-gray-500 transition hover:text-gray-900"
        >
          <ArrowLeft size={17} />
          Kembali ke daftar lowongan
        </button>

        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
          {/* Main content */}
          <div className="space-y-6">
            <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div className="flex items-start gap-4">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-secondary text-accent">
                    <Building2 className="h-7 w-7" />
                  </div>
                  <div>
                    <h1 className="text-2xl font-bold text-gray-900">
                      {job.title}
                    </h1>
                    <p className="mt-1 text-sm font-medium text-gray-600">
                      {job.company || "Perusahaan"}
                    </p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-700">
                        <MapPin className="h-3.5 w-3.5" />
                        {job.location || "Lokasi tidak disebutkan"}
                      </span>
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-secondary px-3 py-1 text-xs font-medium text-accent">
                        <BriefcaseBusiness className="h-3.5 w-3.5" />
                        {employmentLabel(job.employment_type)}
                      </span>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleShare}
                  aria-label="Bagikan lowongan"
                  className="inline-flex items-center gap-2 self-start rounded-xl border border-gray-200 px-3 py-2 text-xs font-medium text-gray-600 transition hover:bg-gray-50"
                >
                  <Share2 className="h-4 w-4" />
                  Bagikan
                </button>
              </div>
            </section>

            <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
              <h2 className="text-lg font-bold text-gray-900">
                Deskripsi Pekerjaan
              </h2>
              <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-gray-600">
                {job.description || "Tidak ada deskripsi tambahan."}
              </p>
            </section>

            {job.condition && (
              <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
                <h2 className="text-lg font-bold text-gray-900">
                  Syarat & Ketentuan
                </h2>
                <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-gray-600">
                  {job.condition}
                </p>
              </section>
            )}
          </div>

          {/* Sidebar */}
          <aside className="space-y-4">
            <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
              <h2 className="text-base font-bold text-gray-900">
                Ringkasan Lowongan
              </h2>

              <div className="mt-4 space-y-3 text-sm">
                <div className="flex items-start gap-3">
                  <Wallet className="mt-0.5 h-4 w-4 shrink-0 text-gray-400" />
                  <div>
                    <p className="text-xs text-gray-500">Gaji</p>
                    <p className="font-semibold text-gray-900">
                      {formatSalary(job)}
                    </p>
                  </div>
                </div>

                {publishedDate && (
                  <div className="flex items-start gap-3">
                    <Clock className="mt-0.5 h-4 w-4 shrink-0 text-gray-400" />
                    <div>
                      <p className="text-xs text-gray-500">Dipublikasikan</p>
                      <p className="font-medium text-gray-800">
                        {publishedDate}
                      </p>
                    </div>
                  </div>
                )}

                {expiresDate && (
                  <div className="flex items-start gap-3">
                    <CalendarDays className="mt-0.5 h-4 w-4 shrink-0 text-gray-400" />
                    <div>
                      <p className="text-xs text-gray-500">Batas Lamaran</p>
                      <p className="font-medium text-gray-800">{expiresDate}</p>
                    </div>
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={handleApply}
                disabled={applying}
                className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-accent px-4 py-3 text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-60"
              >
                {applying ? "Memproses..." : "Lamar Sekarang"}
                <ArrowUpRight className="h-4 w-4" />
              </button>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}
