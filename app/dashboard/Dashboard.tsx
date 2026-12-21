"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useCvs } from "@/hook/useCvs";
import { deleteCv } from "../fetch/delete/fetch";
import dynamic from "next/dynamic";
import ModalSubscriptionUpgrade from "../component/modal/ModalSubscriptionUpgrade";
import CvCard from "../component/card/CvCard";
import { Plus } from "lucide-react";

const AddCv = dynamic(() => import("../component/modal/AddCvModal"), {
  ssr: false,
});
const AddLokerModal = dynamic(
  () => import("../component/modal/AddLokerModal"),
  {
    ssr: false,
  },
);
const CreateCv = dynamic(() => import("../component/modal/CreateCv"), {
  ssr: false,
});

// Skeleton card used while loading
function SkeletonCard() {
  return (
    <div className="bg-white rounded-2xl border border-gray-200 shadow-sm flex flex-col overflow-hidden">
      <div className="w-full h-48 bg-gray-100 animate-pulse" />
      <div className="p-4 flex flex-col gap-3">
        <div className="h-4 bg-gray-100 animate-pulse rounded w-3/4" />
        <div className="h-3 bg-gray-100 animate-pulse rounded w-1/2" />
        <div className="flex gap-2 pt-2 border-t border-gray-100">
          <div className="flex-1 h-8 bg-gray-100 animate-pulse rounded-lg" />
          <div className="flex-1 h-8 bg-gray-100 animate-pulse rounded-lg" />
          <div className="w-9 h-8 bg-gray-100 animate-pulse rounded-lg" />
          <div className="w-9 h-8 bg-gray-100 animate-pulse rounded-lg" />
        </div>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const [token, setToken] = useState<string | null>(null);
  const [userId, setUserId] = useState<number | null>(null);
  const [loadingIdAction, setLoadingIdAction] = useState<number | null>(null);

  const [modalIsOpen, setModalIsOpen] = useState(false);
  const [modalSubscriptionUpgrade, setModalSubscriptionUpgrade] =
    useState(false);
  const [addLokerData, setAddLokerData] = useState<any>(null);

  const [page, setPage] = useState(1);
  const route = useRouter();

  // Basic User Data Sync
  useEffect(() => {
    const storedToken = localStorage.getItem("token");
    const storedUser = localStorage.getItem("user");

    if (storedToken) setToken(storedToken);

    if (storedUser) {
      try {
        const userObj = JSON.parse(storedUser);
        const id = typeof userObj === "object" ? userObj.id : userObj;
        setUserId(Number(id) || null);
      } catch (e) {
        console.error("Invalid user data in localStorage:", e);
      }
    }
  }, []);

  // Use SWR Hook
  const { cvs, paginations, isLoading, mutate } = useCvs(userId, page);
  const totalPages = paginations?.totalPages || 1;

  // Handlers
  const handleEdit = (id: number) => {
    const selectedCv = cvs.find((item: any) => item.id === id);
    const personalId =
      selectedCv?.PersonalData?.[0]?.id || selectedCv?.PersonalData?.id;

    localStorage.setItem("cv_id", String(id));
    if (personalId) {
      localStorage.setItem("personal_id", String(personalId));
    } else {
      localStorage.removeItem("personal_id");
    }
    route.push("/buat-cv");
  };

  const handleDownload = (id: number) => {
    route.push(`/preview/${id}`);
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Apakah Anda yakin ingin menghapus CV ini?")) return;

    setLoadingIdAction(id);
    try {
      const payload = { id, user_id: userId, page };
      await deleteCv(payload);
      await mutate();
    } catch (error) {
      console.error(error);
      alert("Gagal menghapus CV");
    } finally {
      setLoadingIdAction(null);
    }
  };

  const handleRename = (id: number, newName: string) => {
    mutate((currentData: any) => {
      if (!currentData) return;
      return {
        ...currentData,
        cv: currentData.cv.map((item: any) =>
          item.id === id ? { ...item, cv_name: newName } : item,
        ),
      };
    }, false);
  };

  const handleDuplicate = async (item: any) => {
    setLoadingIdAction(item.id);
    try {
      const { getSubscriptionLimit } = await import("@/app/fetch/get/fetch");
      const subRes = await getSubscriptionLimit({ user_id: userId });

      const isUnlimited =
        Number(subRes?.data?.subscription?.plan_id) === 3 ||
        Number(subRes?.data?.plan?.id) === 3;
      if (!isUnlimited && subRes?.data?.limits?.cv_limit?.needUpgrade) {
        setModalSubscriptionUpgrade(true);
        setLoadingIdAction(null);
        return;
      }

      const personalDataObj = Array.isArray(item.PersonalData)
        ? item.PersonalData[0]
        : item.PersonalData;
      const social = personalDataObj?.SocialMedia ?? [];
      const cleanedSocialMedia = social.map(
        ({ personal_data_id, ...rest }: any) => rest,
      );

      const {
        SocialMedia,
        cv_id,
        id: personalId,
        ...personal
      } = personalDataObj ?? {};

      const payload = {
        user_id: userId,
        PersonalData: personal,
        Education: item.Education || [],
        Organisation: item.Organisation || [],
        Other: item.Other || [],
        WorkExperience: item.WorkExperience || [],
        SocialMedia: cleanedSocialMedia,
      };

      const { addNewCv } = await import("@/app/fetch/add/fetch");

      localStorage.setItem("step", "1");
      localStorage.removeItem("is_new");

      const res = await addNewCv(payload);
      const newCvId = String(res?.data.cv_id);
      const newPersonalId = String(res?.data.personal_id);

      localStorage.setItem("cv_new_id", newCvId);
      localStorage.setItem("personal_id", newPersonalId);
      localStorage.setItem("cv_id", newCvId);

      route.push("/pilih-template");
    } catch (error) {
      console.error(error);
      alert("Gagal menduplikasi CV");
    } finally {
      setLoadingIdAction(null);
    }
  };

  const handleAddLoker = (item: any) => {
    setAddLokerData(item);
  };

  return (
    <div className="w-full flex flex-col items-center min-h-screen bg-gray-50">
      {/* Modals */}
      {addLokerData && userId && (
        <AddLokerModal
          onClose={() => setAddLokerData(null)}
          cvData={addLokerData}
          userId={userId}
        />
      )}
      {modalIsOpen && userId && (
        <AddCv
          onClose={() => setModalIsOpen(false)}
          cv={cvs}
          setOpenModalSubsription={setModalSubscriptionUpgrade}
          userId={userId}
        />
      )}
      {modalSubscriptionUpgrade && (
        <ModalSubscriptionUpgrade setOpenModal={setModalSubscriptionUpgrade} />
      )}

      {/* Main Content Area */}
      <div className="w-full max-w-7xl px-4 md:px-6 py-24 md:py-28 flex flex-col">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
          <h2 className="text-xl font-bold text-gray-800">Dashboard CV</h2>

          <button
            onClick={() => setModalIsOpen(true)}
            className="flex items-center justify-center gap-2 px-6 py-2.5 bg-secondary text-accent rounded-lg hover:bg-secondary/90 transition-all shadow-sm ring-1 ring-accent/20"
          >
            <Plus className="w-3.5 h-3.5" />
            <span className="text-sm font-semibold">Buat CV Baru</span>
          </button>
        </div>

        {/* Card Grid */}
        <div className="flex-1">
          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {[...Array(6)].map((_, i) => (
                <SkeletonCard key={i} />
              ))}
            </div>
          ) : cvs.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-gray-400 bg-white rounded-2xl border border-gray-200">
              <svg
                className="w-16 h-16 mb-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="1.5"
                  d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                />
              </svg>
              <p className="text-sm font-medium text-gray-500">
                Belum ada CV yang dibuat.
              </p>
              <button
                onClick={() => setModalIsOpen(true)}
                className="mt-4 px-5 py-2 bg-secondary text-accent rounded-lg text-sm font-semibold hover:bg-secondary/90 transition-colors"
              >
                Buat CV Pertama
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {cvs.map((item: any) => (
                <CvCard
                  key={item.id}
                  item={item}
                  loadingIdAction={loadingIdAction}
                  onEdit={handleEdit}
                  onDelete={handleDelete}
                  onDownload={handleDownload}
                  onRename={handleRename}
                  onDuplicate={handleDuplicate}
                  onAddLoker={handleAddLoker}
                />
              ))}
            </div>
          )}

          {/* Pagination */}
          {!isLoading && cvs.length > 0 && (
            <div className="mt-8 flex justify-center items-center gap-2">
              <button
                className="px-4 py-2 text-sm border border-gray-200 rounded-lg hover:bg-gray-50 disabled:opacity-30 disabled:hover:bg-white transition-colors text-gray-600 font-medium"
                onClick={() => setPage((prev) => Math.max(prev - 1, 1))}
                disabled={page === 1}
              >
                Previous
              </button>

              <span className="px-4 py-2 text-sm font-semibold text-accent border border-accent/30 rounded-lg bg-secondary/10">
                Page {page} of {totalPages}
              </span>

              <button
                className="px-4 py-2 text-sm border border-gray-200 rounded-lg hover:bg-gray-50 disabled:opacity-30 disabled:hover:bg-white transition-colors text-gray-600 font-medium"
                onClick={() =>
                  setPage((prev) => Math.min(prev + 1, totalPages))
                }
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
