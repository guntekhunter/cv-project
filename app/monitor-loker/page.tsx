"use client";

import { useEffect, useState } from "react";
import { getAplications } from "../fetch/get/fetch";

export default function Page() {
  const [lokers, setLokers] = useState<any[]>([]);
  const [message, setMessage] = useState("");
  const [isMobile, setIsMobile] = useState(false);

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
            <button className="flex-1 flex items-center justify-center gap-[.5rem] px-2 py-1 ring-1 ring-accent rounded bg-secondary text-accent">
              <img
                src="/icons/plus.png"
                alt=""
                className="w-[.4rem] h-[.4rem]"
              />
              <span>Tambah Loker</span>
            </button>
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
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-100 text-[.65rem]">
                  <thead>
                    <tr>
                      <th className="px-3 py-2 text-left font-medium">
                        Job Title
                      </th>
                      <th className="px-3 py-2 text-left font-medium">
                        Company
                      </th>
                      <th className="px-3 py-2 text-left font-medium">
                        Status
                      </th>
                      <th className="px-3 py-2 text-left font-medium">
                        Tanggal Lamaran
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-100">
                    {lokers.map((item: any, index: number) => (
                      <tr key={item.id || index} className="hover:bg-gray-50">
                        <td className="px-3 py-2">
                          {item.job?.title || "Tanpa Judul"}
                        </td>
                        <td className="px-3 py-2">
                          {item.job?.company || "-"}
                        </td>
                        <td className="px-3 py-2 font-semibold text-gray-600">
                          {item.status}
                        </td>
                        <td className="px-3 py-2 text-gray-500">
                          {item.created_at
                            ? new Date(item.created_at).toLocaleDateString(
                                "id-ID"
                              )
                            : "-"}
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
