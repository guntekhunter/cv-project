"use client";

import { useEffect, useState } from "react";
import { getAplications } from "../fetch/get/fetch";
import { useRouter } from "next/navigation";
import MainButton from "../component/buttons/MainButton";
import Image from "next/image";

export default function Page() {
  const [lokers, setLokers] = useState<any[]>([]);
  const [message, setMessage] = useState("");
  const [isMobile, setIsMobile] = useState(false);
  const [loading, setLoading] = useState(false);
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
      setLoadingIdAction(id); // show loading for this row
      
    } catch (error) {
      console.error("Error updating status:", error);
      // optionally show toast or error message
    } finally {
      setLoadingIdAction(null); // stop loading
      setOpenIndex(null); // close dropdown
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
      const storedUser = localStorage.getItem("user");
      if (!storedUser) {
        setMessage("User not logged in");
        return;
      }
      const userId = parseInt(storedUser, 10);
      const res = await getAplications(userId);
      setLokers(res?.data.data || []);
      console.log(res, "ini renya");
    };
    fetch();
  }, []);

  return (
    <div className="w-full flex flex-col items-center min-h-screen bg-white md:py-[6rem] py-[4rem] text-black">
      <div className="w-[95%] rounded-lg p-6 space-y-[1rem]">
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

          {lokers?.length > 0 ? (
            isMobile ? (
              // Mobile view: cards
              lokers.map((item: any, index: number) => (
                <div
                  key={item.id || index}
                  className="p-[1rem] border border-gray-300 rounded-[.8rem] mb-3"
                >
                  <div className="font-medium text-[.8rem]">
                    {item.job?.title || "Tanpa Judul"} -{" "}
                    {item.job?.company || "-"}
                  </div>
                  <p className="text-[.7rem] text-gray-600">
                    Status: <span className="font-semibold">{item.status}</span>
                  </p>
                  <p className="text-[.7rem] text-gray-500">
                    {item.created_at
                      ? new Date(item.created_at).toLocaleDateString("id-ID")
                      : "-"}
                  </p>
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
                        Job Title
                      </th>
                      <th className="px-3 py-2 text-left font-medium">
                        Company
                      </th>
                      <th className="px-3 py-2 text-left font-medium">
                        Tanggal Lamaran
                      </th>
                      <th className="px-3 py-2 text-left font-medium">
                        Status
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-red-200 divide-y divide-gray-100">
                    {lokers.map((item: any, index: number) => (
                      <tr
                        key={item.id || index}
                        className="hover:bg-gray-50 relative"
                      >
                        <td className="px-3 py-2">
                          {item.job?.title || "Tanpa Judul"}
                        </td>
                        <td className="px-3 py-2">
                          {item.job?.company || "-"}
                        </td>
                        <td className="px-3 py-2 text-gray-500">
                          {item.created_at
                            ? new Date(item.created_at).toLocaleDateString(
                                "id-ID"
                              )
                            : "-"}
                        </td>
                        <td className="px-3 py-2 font-semibold text-gray-600 relative">
                          <button
                            onClick={() =>
                              setOpenIndex(openIndex === index ? null : index)
                            }
                            className="px-2 py-1 ring-1 ring-accent rounded bg-secondary text-accent w-full"
                          >
                            {loadingIdAction === item.id
                              ? "Loading ..."
                              : item.status || "Pilih Status"}
                          </button>

                          {openIndex === index && (
                            <div className="absolute w-[10rem] top-[2.5rem] text-[.7rem] bg-white rounded-md shadow-lg ring-1 ring-accent ring-opacity-5 z-20">
                              <div className="py-1 flex flex-col">
                                {["Dikirim", "Interview", "Ditolak"].map(
                                  (statusOption) => (
                                    <button
                                      key={statusOption}
                                      onClick={() => {
                                        handleUpdateStatus(
                                          item.id,
                                          statusOption
                                        );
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
                                  )
                                )}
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
