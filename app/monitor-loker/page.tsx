"use client";

import { useEffect, useState } from "react";
import { getAplications } from "../fetch/get/fetch";
import { useRouter } from "next/navigation";
import MainButton from "../component/buttons/MainButton";
import Image from "next/image";
import { editAplications } from "../fetch/edit/fetch";
import EditableDateJobs from "../component/input/EditableDateJobs";
import LoadingSkeleton from "../component/loading/LoadingSkeleton";
import LoadingSingle from "../component/loading/LoadingSingle";
import ArticleSkeleton from "../component/loading/ArticleSceleton";

export default function Page() {
  const [lokers, setLokers] = useState<any[]>([]);
  const [message, setMessage] = useState("");
  const [isMobile, setIsMobile] = useState(false);
  const [loading, setLoading] = useState(false);
  const [loadingData, setLoadingData] = useState(false);
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const [loadingIdAction, setLoadingIdAction] = useState<number | null>(null);

  const route = useRouter();

  const createNewAplication = () => {
    setLoading(true); // start loading
    // simulate async action
    setTimeout(() => {
      setLoading(false); // stop loading
      route.push("/create-new-job"); // navigate
    }, 1000); // 1 second delay, replace with real async
  };

  const handleUpdateStatus = async (id: number, status: string) => {
    try {
      console.log(id, status);
      const payload = {
        id,
        status,
      };
      const res = await editAplications(payload);
      setLokers(res?.data.applications);
      setLoadingIdAction(id); // show loading for this row
    } catch (error) {
      console.error("Error updating status:", error);
      // optionally show toast or error message
    } finally {
      setLoadingIdAction(null); // stop loading
      setOpenIndex(null); // close dropdown
    }
  };

  const handleFieldSave = async (updated: any) => {
    console.log(updated, "nimi");
    let { interview_date, id } = updated;

    try {
      const payload = {
        id,
        interview_date,
      };
      const res = await editAplications(payload);
      setLokers(res?.data.applications);
      // await editJob(updated);
    } catch (err) {
      console.error("Failed to save:", err);
    }
  };

  useEffect(() => {
    // Detect screen size
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    const fetch = async () => {
      try {
        setLoadingData(true);
        const storedUser = localStorage.getItem("user");
        if (!storedUser) {
          setMessage("User not logged in");
          return;
        }
        const userId = parseInt(storedUser, 10);
        const res = await getAplications(userId);
        setLokers(res?.data.data || []);
        console.log(res, "ini renya");
      } catch (error) {
        console.log(error);
      } finally {
        setLoadingData(false);
      }
    };
    fetch();
  }, []);

  return (
    <div className="w-full flex flex-col items-center min-h-screen bg-white md:py-[6rem] py-[4rem] text-black">
      <div className="w-full rounded-lg p-6 space-y-[1rem]">
        <h1 className="font-medium text-[.9rem] mb-4">Monitor Loker</h1>
        <div className="w-full">
          <div className="text-[.6rem] flex w-full space-x-[1rem] mb-4">
            <MainButton
              loading={loading}
              className="flex-1 flex items-center justify-center gap-[.5rem] px-2 py-1 ring-1 ring-accent rounded bg-secondary text-accent"
              onClick={createNewAplication}
            >
              <Image
                src="/icons/plus.png"
                alt=""
                width={16} // set explicit width
                height={16} // set explicit height
                className="w-[.4rem] h-[.4rem]"
              />
              <span>Tambah Loker</span>
            </MainButton>
          </div>

          {loadingData && <ArticleSkeleton />}

          {lokers?.length > 0 ? (
            isMobile ? (
              // Mobile view: cards
              lokers.map((item: any, index: number) => (
                <div
                  key={item.id || index}
                  onClick={() => route.push(`/monitor-loker/detail/${item.id}`)}
                  className="p-[1rem] border border-gray-300 rounded-[.8rem] mb-3 space-y-[1rem]"
                >
                  <div className="space-y-[.7rem]">
                    <div className="flex items-center justify-between w-full">
                      {/* Left section: Job title & company */}
                      <div className="font-medium flex flex-col justify-center">
                        <p className="text-[1rem] leading-tight">
                          {item.job.company || "Tanpa Nama"}
                        </p>
                        <p className="text-[.6rem] text-gray-600">
                          {item.job?.title || "Tanpa Judul"}
                        </p>
                      </div>

                      {/* Right section: Status button */}
                      <div className="relative flex items-center">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setOpenIndex(openIndex === index ? null : index);
                          }}
                          className={`px-6 py-1 ring-1 ring-accent rounded text-accent text-[.7rem] ${
                            item.status === "dikirim"
                              ? "bg-blue-200"
                              : item.status === "interview"
                                ? "bg-yellow-200"
                                : item.status === "ditolak"
                                  ? "bg-red-200"
                                  : item.status === "digosting"
                                    ? "bg-gray-200"
                                    : "bg-secondary"
                          }`}
                        >
                          {loadingIdAction === item.id
                            ? "Loading..."
                            : item.status || "Pilih Status"}
                        </button>

                        {openIndex === index && (
                          <div className="absolute right-0 top-full mt-1 w-[10rem] text-[.7rem] bg-white rounded-md shadow-lg ring-1 ring-accent ring-opacity-5 z-20">
                            <div className="py-1 flex flex-col">
                              {[
                                "dikirim",
                                "interview",
                                "ditolak",
                                "digosting",
                              ].map((statusOption) => (
                                <button
                                  key={statusOption}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleUpdateStatus(item.id, statusOption);
                                    setLoadingIdAction(item.id);
                                    setOpenIndex(null);
                                  }}
                                  className={`flex items-center gap-2 w-full text-left px-4 py-2 hover:bg-gray-100 ${
                                    statusOption === "Ditolak"
                                      ? "text-red-600"
                                      : "text-gray-700"
                                  }`}
                                >
                                  {statusOption}
                                </button>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Divider line */}
                    <hr />

                    <div className="space-y-[.5rem]">
                      <div className="text-[.6rem] text-gray-500 flex justify-between">
                        <p>Tanggal Daftar: </p>
                        <p>
                          {item.created_at
                            ? new Date(item.created_at).toLocaleDateString(
                                "id-ID"
                              )
                            : "-"}
                        </p>
                      </div>
                      <div className="flex text-[.7rem] items-center justify-between">
                        <p className="text-[.6rem] text-gray-500 h-full">
                          Tanggal Interview:
                        </p>
                        <div className="flex items-center text-gray-500 text-[.6rem]">
                          <EditableDateJobs
                            value={item.interview_date}
                            fieldKey="interview_date"
                            itemId={item.id}
                            cvId={item.cv_id}
                            onSave={handleFieldSave}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              // Desktop view: table
              <div
                className={`max-h-[300px]`} // set max-height so scroll can appear
              >
                <table className="min-w-full divide-y divide-gray-100 text-[.65rem] flex-1">
                  <thead>
                    <tr>
                      <th className="px-3 py-2 text-left font-medium">
                        Company
                      </th>
                      <th className="px-3 py-2 text-left font-medium">
                        Job Title
                      </th>
                      <th className="px-3 py-2 text-left font-medium">
                        Tanggal Lamaran
                      </th>
                      <th className="px-3 py-2 text-left font-medium">
                        Tanggal Interview
                      </th>
                      <th className="px-3 py-2 text-left font-medium">
                        Status
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {lokers.map((item: any, index: number) => (
                      <tr
                        key={item.id || index}
                        className="hover:bg-gray-50 relative"
                        onClick={() =>
                          route.push(`/monitor-loker/detail/${item.id}`)
                        }
                      >
                        <td className="px-3 py-2">
                          {item.job?.company || "Tanpa Nama"}
                        </td>
                        <td className="px-3 py-2">
                          {item.job?.title || "Tanpa Judul"}
                        </td>
                        <td className="px-3 py-2 text-gray-500">
                          {item.created_at
                            ? new Date(item.created_at).toLocaleDateString(
                                "id-ID"
                              )
                            : "-"}
                        </td>
                        <td className={`px-3 py-2 text-gray-500 `}>
                          <EditableDateJobs
                            value={item.interview_date||""}
                            fieldKey="interview_date"
                            itemId={item.id}
                            cvId={item.cv_id}
                            onSave={handleFieldSave}
                          />
                        </td>
                        <td className="px-3 py-2 font-semibold text-gray-600 relative">
                          <button
                            onClick={(e) => {
                              e.stopPropagation(); // ✅ prevent <tr> onClick
                              setOpenIndex(openIndex === index ? null : index);
                            }}
                            className={`px-2 py-1 ring-1 ring-accent rounded text-accent w-full
    ${item.status === "dikirim" ? "bg-blue-200" : ""}
    ${item.status === "interview" ? "bg-yellow-200" : ""}
    ${item.status === "ditolak" ? "bg-red-200" : ""}
    ${item.status === "digosting" ? "bg-gray-200" : ""}
  `}
                          >
                            {loadingIdAction === item.id
                              ? "Loading ..."
                              : item.status || "Pilih Status"}
                          </button>

                          {openIndex === index && (
                            <div className="absolute w-[10rem] top-[2.5rem] text-[.7rem] bg-white rounded-md shadow-lg ring-1 ring-accent ring-opacity-5 z-20">
                              <div className="py-1 flex flex-col">
                                {[
                                  "dikirim",
                                  "interview",
                                  "ditolak",
                                  "digosting",
                                ].map((statusOption) => (
                                  <button
                                    key={statusOption}
                                    onClick={(e) => {
                                      e.stopPropagation(); // ✅ prevent <tr> onClick
                                      handleUpdateStatus(item.id, statusOption);
                                      setLoadingIdAction(item.id);
                                      setOpenIndex(null);
                                    }}
                                    className={`flex items-center gap-2 w-full text-left px-4 py-2 hover:bg-gray-100 ${
                                      statusOption === "Ditolak"
                                        ? "text-red-600"
                                        : "text-gray-700"
                                    }`}
                                  >
                                    {statusOption}
                                  </button>
                                ))}
                              </div>
                            </div>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )
          ) : (
            <div className="text-center text-gray-500">Belum ada Lamaran</div>
          )}
        </div>
      </div>
    </div>
  );
}
