"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { BriefcaseBusiness, RefreshCw } from "lucide-react";

import { normalizeEmploymentType } from "@/app/utils/job";
import { Job } from "@/types/jobs";
import { PAGE_SIZE } from "../constant/job";
import JobFilters from "../component/input/JobFilters";
import JobSkeleton from "../component/card/JobSceleton";
import JobErrorState from "../component/card/JobErrorState";
import JobList from "../component/input/JobList";
import JobPagination from "../component/card/JobsPagination";
import JobEmptyState from "../component/card/JobEmptyState";

export default function JobsPage() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [searchTitle, setSearchTitle] = useState("");
  const [location, setLocation] = useState("all");
  const [employmentType, setEmploymentType] = useState("all");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchJobs = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/get/get-jobs", {
        method: "GET",
        cache: "no-store",
      });

      if (!response.ok) {
        throw new Error("Gagal mengambil data lowongan.");
      }

      const result = await response.json();

      const jobList: Job[] = Array.isArray(result)
        ? result
        : Array.isArray(result.data)
          ? result.data
          : Array.isArray(result.jobs)
            ? result.jobs
            : [];

      const now = Date.now();

      setJobs(
        jobList.filter((job) => {
          if (!job.is_active) return false;

          if (job.expires_at && new Date(job.expires_at).getTime() < now) {
            return false;
          }

          return true;
        }),
      );
    } catch (err) {
      console.error("Error fetching jobs:", err);
      setError("Lowongan gagal dimuat. Silakan coba lagi.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchJobs();
  }, [fetchJobs]);

  const locations = useMemo(() => {
    return Array.from(
      new Set(
        jobs
          .map((job) => job.location?.trim())
          .filter((value): value is string => Boolean(value)),
      ),
    ).sort((a, b) => a.localeCompare(b, "id"));
  }, [jobs]);

  const filteredJobs = useMemo(() => {
    const query = searchTitle.trim().toLowerCase();

    return jobs.filter((job) => {
      const matchesTitle =
        !query ||
        job.title.toLowerCase().includes(query) ||
        (job.company ?? "").toLowerCase().includes(query);

      const matchesLocation =
        location === "all" || job.location?.trim() === location;

      const matchesType =
        employmentType === "all" ||
        normalizeEmploymentType(job.employment_type) === employmentType;

      return matchesTitle && matchesLocation && matchesType;
    });
  }, [jobs, searchTitle, location, employmentType]);

  const totalPages = Math.max(1, Math.ceil(filteredJobs.length / PAGE_SIZE));

  const paginatedJobs = useMemo(() => {
    const startIndex = (page - 1) * PAGE_SIZE;

    return filteredJobs.slice(startIndex, startIndex + PAGE_SIZE);
  }, [filteredJobs, page]);

  useEffect(() => {
    setPage(1);
  }, [searchTitle, location, employmentType]);

  useEffect(() => {
    if (page > totalPages) {
      setPage(totalPages);
    }
  }, [page, totalPages]);

  const resetFilters = useCallback(() => {
    setSearchTitle("");
    setLocation("all");
    setEmploymentType("all");
    setPage(1);
  }, []);

  return (
    <main className="min-h-screen w-full bg-gray-50">
      {/* Hero and filters */}
      <section className="bg-white">
        <div className="mx-auto max-w-7xl px-4 py-14 md:px-6 md:py-20">
          <div className="mx-auto max-w-3xl text-center">
            <h1 className="mt-5 text-3xl font-extrabold tracking-tight text-gray-900 md:text-5xl">
              Temukan pekerjaan yang tepat untukmu
            </h1>

            <p className="mx-auto mt-4 max-w-2xl text-sm leading-6 text-gray-500 md:text-base">
              Cari lowongan kerja berdasarkan posisi, lokasi, dan tipe
              pekerjaan. Temukan peluang karier berikutnya di sini.
            </p>
          </div>

          <JobFilters
            searchTitle={searchTitle}
            location={location}
            employmentType={employmentType}
            locations={locations}
            onSearchChange={setSearchTitle}
            onLocationChange={setLocation}
            onEmploymentTypeChange={setEmploymentType}
            onReset={resetFilters}
          />
        </div>
      </section>

      {/* Job listings */}
      <section className="mx-auto max-w-7xl px-4 py-10 md:px-6 md:py-12">
        <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-xl font-bold text-gray-900">Lowongan Kerja</h2>

            <p className="mt-1 text-sm text-gray-500">
              {loading
                ? "Memuat lowongan..."
                : `${filteredJobs.length} lowongan ditemukan`}
            </p>
          </div>

          {!loading && (
            <button
              type="button"
              onClick={() => void fetchJobs()}
              disabled={loading}
              className="inline-flex items-center gap-2 self-start rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm font-medium text-gray-600 hover:bg-gray-50 disabled:opacity-50 sm:self-auto"
            >
              <RefreshCw className="h-4 w-4" />
              Muat ulang
            </button>
          )}
        </div>

        {loading ? (
          <JobSkeleton count={6} />
        ) : error ? (
          <JobErrorState message={error} onRetry={() => void fetchJobs()} />
        ) : paginatedJobs.length > 0 ? (
          <>
            <JobList jobs={paginatedJobs} />

            <JobPagination
              page={page}
              totalPages={totalPages}
              onPageChange={setPage}
            />
          </>
        ) : (
          <JobEmptyState onReset={resetFilters} />
        )}
      </section>
    </main>
  );
}
