"use client";
import { useState } from "react";
import { assignCvToJob } from "@/app/fetch/edit/fetch";
import { useCvs } from "@/hook/useCvs";
import CvCard from "../card/CvCard";

export default function AssignCvModal(props: any) {
  const [page, setPage] = useState(1);
  const [loadingId, setLoadingId] = useState<number | null>(null);

  const { cvs, paginations, isLoading } = useCvs(props.userId, page, 3);
  const totalPages = paginations?.totalPages || 1;

  const assignCv = async (cvId: number) => {
    setLoadingId(cvId);
    try {
      const res = await assignCvToJob(cvId, props.jobId);
      if (res?.data?.success) {
        // Find the full CV item and pass it back to the parent
        const selected = cvs.find((item: any) => item.id === cvId);
        props.onSuccess?.(selected);
      } else {
        alert("Gagal melampirkan CV. Silakan coba lagi.");
        props.onClose?.();
      }
    } catch (error) {
      console.error("assignCv error:", error);
      alert("Terjadi kesalahan. Silakan coba lagi.");
      props.onClose?.();
    } finally {
      setLoadingId(null);
    }
  };

  const SkeletonCard = () => (
    <div className="bg-white rounded-2xl border border-gray-200 shadow-sm flex flex-col overflow-hidden">
      <div className="w-full h-48 bg-gray-100 animate-pulse" />
      <div className="p-4 flex flex-col gap-3">
        <div className="h-4 bg-gray-100 animate-pulse rounded w-3/4" />
        <div className="h-3 bg-gray-100 animate-pulse rounded w-1/2" />
        <div className="flex gap-2 pt-2 border-t border-gray-100">
          <div className="flex-1 h-8 bg-gray-100 animate-pulse rounded-lg" />
        </div>
      </div>
    </div>
  );

  return (
    <div className="fixed inset-0 z-[100] bg-black/50 flex items-center justify-center p-4">
      <div className="bg-gray-50 py-8 px-6 rounded-xl shadow-2xl relative w-full max-w-5xl max-h-[90vh] overflow-y-auto flex flex-col">
        <button
          onClick={props.onClose}
          className="absolute text-gray-400 hover:text-gray-700 transition-colors top-4 right-4 bg-white rounded-full p-1"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        <h2 className="text-xl font-bold text-gray-800 mb-6 border-b border-gray-200 pb-4">
          Pilih CV untuk Dilampirkan
        </h2>

        <div className="flex-1 flex flex-col">
          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {[...Array(3)].map((_, i) => <SkeletonCard key={i} />)}
            </div>
          ) : cvs && cvs.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {cvs.map((item: any) => (
                <CvCard
                  key={item.id}
                  item={item}
                  loadingIdAction={loadingId}
                  onSelect={assignCv}
                />
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-12 text-gray-400 bg-white rounded-2xl border border-gray-200">
              <svg className="w-12 h-12 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              <p className="text-sm font-medium text-gray-500">Belum ada CV yang tersedia.</p>
            </div>
          )}

          {!isLoading && cvs.length > 0 && (
            <div className="mt-8 flex justify-center items-center gap-3 border-t border-gray-200 pt-6">
              <button
                className="px-4 py-2 text-sm border border-gray-200 rounded-lg bg-white hover:bg-gray-50 disabled:opacity-50 disabled:hover:bg-white transition-colors text-gray-600 font-medium shadow-sm"
                onClick={() => setPage((prev) => Math.max(prev - 1, 1))}
                disabled={page === 1}
              >
                Previous
              </button>
              <span className="px-4 py-2 text-sm font-semibold text-accent border border-accent/30 rounded-lg bg-secondary/10">
                Page {page} of {totalPages}
              </span>
              <button
                className="px-4 py-2 text-sm border border-gray-200 rounded-lg bg-white hover:bg-gray-50 disabled:opacity-50 disabled:hover:bg-white transition-colors text-gray-600 font-medium shadow-sm"
                onClick={() => setPage((prev) => Math.min(prev + 1, totalPages))}
                disabled={page === totalPages}
              >
                Next
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
