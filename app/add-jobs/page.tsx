"use client";

import { useCallback, useEffect, useState } from "react";
import { BriefcaseBusiness } from "lucide-react";
import { Job } from "@/types/jobs";
import AddJobForm from "../component/input/AddJobForm";
import JobList from "../component/input/JobList";
import JobSkeleton from "../component/card/JobSceleton";
import JobErrorState from "../component/card/JobErrorState";

export default function AddJobsPage() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deletingId, setDeletingId] = useState<string | null>(null);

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
          : [];

      setJobs(jobList);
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

  const handleDelete = async (id: string) => {
    setDeletingId(id);
    try {
      const response = await fetch(`/api/delete/delete-loker?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      const result = await response.json();

      if (!response.ok || !result.status) {
        throw new Error(result.error || "Gagal menghapus lowongan.");
      }

      setJobs((prev) => prev.filter((job) => job.id !== id));
    } catch (err) {
      console.error("Error deleting job:", err);
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <main className="min-h-screen w-full flex-1 bg-gray-50 pt-[3.5rem]">
      {/* Form & Recent Jobs */}
      <section className="mx-auto max-w-7xl px-4 py-10 md:px-6">
        <AddJobForm onSuccess={fetchJobs} />

        <div className="mt-12">
          <h2 className="mb-5 text-xl font-bold text-gray-900">
            Lowongan Aktif ({jobs.length})
          </h2>

          {loading ? (
            <JobSkeleton />
          ) : error ? (
            <JobErrorState message={error} onRetry={fetchJobs} />
          ) : (
            <JobList
              jobs={jobs.slice(0, 6)}
              onDelete={handleDelete}
              deletingId={deletingId}
            />
          )}
        </div>
      </section>
    </main>
  );
}
