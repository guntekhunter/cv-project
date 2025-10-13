"use client";
import Button from "@/app/component/buttons/Button";
import MainButton from "@/app/component/buttons/MainButton";
import { editAplications } from "@/app/fetch/edit/fetch";
import { getAplication } from "@/app/fetch/get/fetch";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";

export default function Page(props: any) {
  const [data, setData] = useState<any>({});
  const [job, setJob] = useState<any>({});
  const [openModal, setOpenModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const param = useParams();

  useEffect(() => {
    const fetch = async () => {
      const idParam = param.id;

      // ✅ Safely handle id type
      if (!idParam) return; // prevent running if undefined

      const id = Array.isArray(idParam) ? idParam[0] : idParam; // ensure it's a string
      const res = await getAplication(id);

      setData(res?.data.data);
      setJob(res?.data.data.job);
    };

    fetch();
  }, [param.id]);

  const changeStatus = async (id: string, status: string) => {
    setLoading(true);
    const payload = {
      id,
      status,
    };
    try {
      const res = await editAplications(payload);
      setData(res?.data.updated);
      console.log(res?.data.updated, "ini respondnya");
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
      setOpenModal(false);
    }
  };

  console.log(openModal, "ini teropen", data);
  return (
    <div className="w-full flex flex-col items-center min-h-screen bg-white md:py-[6rem] py-[4rem] text-black">
      <div className="w-full rounded-lg p-6 space-y-[1rem]">
        <h1 className="font-medium text-[1rem] w-full text-center">
          Detail Loker
        </h1>
        <div className="space-y-[1rem] p-[1rem] shadow-md">
          <div>
            <p className="md:text-[1.5rem] text-[1rem] font-medium">
              {job?.company}
            </p>
            <p className="text-[.6rem] italic">{job?.title}</p>
          </div>
          <p className="text-[.6rem]">{job?.description}</p>
          <MainButton
            onClick={() => setOpenModal(!openModal)}
            className={`px-6 py-1 ring-1 ring-accent text-accent text-[.7rem] relative rounded-md ${
              data.status === "dikirim"
                ? "bg-blue-200"
                : data.status === "interview"
                  ? "bg-yellow-200"
                  : data.status === "ditolak"
                    ? "bg-red-200"
                    : data.status === "digosting"
                      ? "bg-gray-200"
                      : "bg-secondary"
            }`}
          >
            {data.status}
          </MainButton>

          {/* {openModal && ( */}
          {openModal && (
            // <div className="absolute right-0 top-full mt-1 w-[10rem] text-[.7rem] bg-white rounded-md shadow-lg ring-1 ring-accent ring-opacity-5 z-20">
            <div className="absolute w-[10rem] text-[.7rem] bg-white rounded-md shadow-lg ring-1 ring-accent ring-opacity-5 z-20">
              <div className="py-1 flex flex-col">
                {["dikirim", "interview", "ditolak", "digosting"].map(
                  (statusOption) => (
                    <MainButton
                      key={statusOption}
                      onClick={() => {
                        changeStatus(data.id, statusOption);
                        setLoading(true);
                      }}
                      className={`flex items-center gap-2 w-full text-left px-4 py-2 hover:bg-gray-100 text-[.6rem] ${
                        statusOption === "Ditolak"
                          ? "text-red-600"
                          : "text-gray-700"
                      }`}
                    >
                      {statusOption}
                    </MainButton>
                  )
                )}
              </div>
            </div>
          )}
        </div>
        <div className="rounded-md px-[1rem] py-[1rem] text-[.6rem] space-y-[1rem]">
          <h1 className="font-medium text-[1rem]">CV dan Surat Lamaran</h1>
          <div className="flex space-x-[1rem]">
            <MainButton className="py-1 rounded-md bg-secondary border-accent border-[1px]">
              Download CV
            </MainButton>
            <MainButton className="py-1 rounded-md bg-secondary border-accent border-[1px]">
              Download Surat Lamaran
            </MainButton>
          </div>
        </div>
      </div>
    </div>
  );
}
