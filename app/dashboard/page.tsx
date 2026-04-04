"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useCvs } from "@/hook/useCvs";
import { deleteCv } from "../fetch/delete/fetch";
import dynamic from "next/dynamic";
import ModalSubscriptionUpgrade from "../component/modal/ModalSubscriptionUpgrade";
import CvList from "../component/card/CvList";
import CvTable from "../component/card/CvTable";

const AddCv = dynamic(() => import("../component/modal/AddCvModal"), {
  ssr: false,
});
const CreateCv = dynamic(() => import("../component/modal/CreateCv"), {
  ssr: false,
});

export default function Page() {
  const [token, setToken] = useState<string | null>(null);
  const [userId, setUserId] = useState<number | null>(null);
  const [loadingIdAction, setLoadingIdAction] = useState<number | null>(null);

  const [modalIsOpen, setModalIsOpen] = useState(false);
  const [modalSubscriptionUpgrade, setModalSubscriptionUpgrade] = useState(false);
  // Remove modalIsOpenNew as we move it to per-item actions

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
        // Handle both simple ID or object with ID
        const id = typeof userObj === 'object' ? userObj.id : userObj;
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
    const personalId = selectedCv?.PersonalData?.[0]?.id || selectedCv?.PersonalData?.id;

    localStorage.setItem("cv_id", String(id));
    if (personalId) {
      localStorage.setItem("personal_id", String(personalId));
    } else {
      localStorage.removeItem("personal_id"); // Clear if not found so it re-fetches
    }
    route.push("/buat-cv");
  };

  const handleDownload = (id: number) => {
    // Navigate for preview/download
    route.push(`/preview/${id}`);
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Apakah Anda yakin ingin menghapus CV ini?")) return;

    setLoadingIdAction(id);
    try {
      const payload = {
        id,
        user_id: userId,
        page,
      };

      // Optimistic update could go here, but deletion is critical so we wait
      await deleteCv(payload);

      // Re-fetch data using SWR mutate
      await mutate();
    } catch (error) {
      console.error(error);
      alert("Gagal menghapus CV");
    } finally {
      setLoadingIdAction(null);
    }
  };

  const handleRename = (id: number, newName: string) => {
    // Optimistic cache update for renaming
    mutate(
      (currentData: any) => {
        if (!currentData) return;
        return {
          ...currentData,
          cv: currentData.cv.map((item: any) =>
            item.id === id ? { ...item, cv_name: newName } : item
          )
        };
      },
      false // Do not revalidate immediately (optional)
    );
  };

  const handleDuplicate = async (item: any) => {
    setLoadingIdAction(item.id);
    try {
      const { getSubscriptionLimit } = await import("@/app/fetch/get/fetch");
      const subRes = await getSubscriptionLimit({ user_id: userId });

      // Plan 3 = unlimited, never block
      const isUnlimited = Number(subRes?.data?.subscription?.plan_id) === 3 || Number(subRes?.data?.plan?.id) === 3;
      if (!isUnlimited && subRes?.data?.limits?.cv_limit?.needUpgrade) {
        setModalSubscriptionUpgrade(true);
        setLoadingIdAction(null);
        return;
      }

      // Logic adapted from CreateCv.tsx
      const social = item.PersonalData?.SocialMedia ?? [];
      const cleanedSocialMedia = social.map(
        ({ personal_data_id, ...rest }: any) => rest
      );

      const { SocialMedia, cv_id, id: personalId, ...personal } = item.PersonalData ?? {};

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
      localStorage.setItem("cv_id", newCvId); // Set cv_id too just in case

      route.push("/pilih-template");
    } catch (error) {
      console.error(error);
      alert("Gagal menduplikasi CV");
    } finally {
      setLoadingIdAction(null);
    }
  };

  return (
    <div className="w-full flex flex-col items-center min-h-screen bg-gray-50">
      {/* Modals */}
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

        {/* Header Actions */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
          <h2 className="text-xl font-bold text-gray-800">Dashboard CV</h2>

          <div className="flex gap-3 w-full md:w-auto">
            <button
              onClick={() => setModalIsOpen(true)}
              className="flex-1 md:flex-none flex items-center justify-center gap-2 px-6 py-2.5 bg-secondary text-accent rounded-lg hover:bg-secondary/90 transition-all shadow-sm ring-1 ring-accent/20"
            >
              <img src="/icons/plus.png" alt="" className="w-3.5 h-3.5" />
              <span className="text-sm font-semibold">Buat CV Baru</span>
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 md:p-6 flex-1">

          {/* Mobile View */}
          <div className="md:hidden">
            <CvList
              data={cvs}
              isLoading={isLoading}
              onEdit={handleEdit}
              onDelete={handleDelete}
              onDownload={handleDownload}
              onRename={handleRename}
              onDuplicate={handleDuplicate}
              loadingIdAction={loadingIdAction}
            />
          </div>

          {/* Desktop View */}
          <div className="hidden md:block">
            <CvTable
              data={cvs}
              isLoading={isLoading}
              onEdit={handleEdit}
              onDelete={handleDelete}
              onDownload={handleDownload}
              onRename={handleRename}
              onDuplicate={handleDuplicate}
              loadingIdAction={loadingIdAction}
            />
          </div>

          {/* Pagination */}
          <div className="mt-8 flex justify-center items-center gap-4">
            <button
              className="p-2 border border-gray-200 rounded-lg hover:bg-gray-50 disabled:opacity-30 disabled:hover:bg-white transition-colors"
              onClick={() => setPage((prev) => Math.max(prev - 1, 1))}
              disabled={page === 1}
            >
              <svg className="w-4 h-4 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7"></path></svg>
            </button>
            <span className="text-xs font-medium text-gray-600">
              Halaman {page} dari {totalPages}
            </span>
            <button
              className="p-2 border border-gray-200 rounded-lg hover:bg-gray-50 disabled:opacity-30 disabled:hover:bg-white transition-colors"
              onClick={() => setPage((prev) => Math.min(prev + 1, totalPages))}
              disabled={page === totalPages}
            >
              <svg className="w-4 h-4 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7"></path></svg>
            </button>
          </div>

        </div>
      </div>
    </div>
  );
}
