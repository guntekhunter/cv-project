"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useCvs } from "@/hook/useCvs";
import { deleteCv } from "../fetch/delete/fetch";
import isEqual from "lodash.isequal";
import CvCards from "../component/card/cardsComponent/CvCards";
import dynamic from "next/dynamic";
import Image from "next/image";
import ModalSubscriptionUpgrade from "../component/modal/ModalSubscriptionUpgrade";

const AddCv = dynamic(() => import("../component/modal/AddCvModal"), {
  ssr: false,
});
const CreateCv = dynamic(() => import("../component/modal/CreateCv"), {
  ssr: false,
});
type PaginationType = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};

export default function Page() {
  const [token, setToken] = useState<string | null>(null);
  const [userId, setUserId] = useState<number | null>(null);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [cv, setCv] = useState<any[]>([]);
  const [loadingIdAction, setLoadingIdAction] = useState<number | null>(null);
  const [loadingId, setLoadingId] = useState<number | null>(null);
  const [modalIsOpen, setModalIsOpen] = useState(false);
  const [modalSubscription, setModalSubscription] = useState(false);
  const [modalSubscriptionUpgrade, setModalSubscriptionUpgrade] =
    useState(false);
  const [modalIsOpenNew, setModalIsOpenNew] = useState(false);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [pagination, setPagination] = useState<PaginationType | null>(null);
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const route = useRouter();

  useEffect(() => {
    const storedToken = localStorage.getItem("token");
    const storedUser = localStorage.getItem("user");

    if (storedToken) setToken(storedToken);

    if (storedUser) {
      try {
        const userObj = JSON.parse(storedUser);
        console.log("objnya", userObj);
        setUserId(userObj || null);
        setUserEmail(userObj?.email || null);
      } catch (e) {
        console.error("Invalid user data in localStorage:", e);
      }
    }
  }, []);

  const EditableCvId = dynamic(
    () => import("../component/input/EditableCvId"),
    {
      ssr: false,
      loading: () => <p className="text-xs text-gray-300">Loading...</p>,
    }
  );

  const { cvs, paginations, isLoading, mutate } = useCvs(userId, page);

  useEffect(() => {
    if (Array.isArray(cvs) && !isEqual(cvs, cv)) {
      setCv(cvs);
    }

    if (
      paginations &&
      typeof paginations.totalPages === "number" &&
      !isEqual(paginations, pagination)
    ) {
      setPagination(paginations);
      setTotalPages(paginations.totalPages);
    }
  }, [cvs, paginations]);

  const handleOpen = (e: any) => {
    console.log(e);
  };

  const handleEdit = (e: any) => {
    localStorage.setItem("cv_id", e);
    route.push("/buat-cv");
  };

  const handleDetail = async (id: number) => {
    setLoadingId(id);
    try {
      // simulate loading
      await new Promise((resolve) => setTimeout(resolve, 1000));

      // once you're ready to navigate:
      route.push(`/preview/${id}`);
    } catch (error) {
      console.log(error);
    } finally {
      setLoadingId(null); // reset when done
    }
  };

  const handleDelete = async (e: any) => {
    setLoadingId(e);
    try {
      const id = parseInt(e);
      const payload = {
        id,
        user_id: userId,
        page,
      };
      const res = await deleteCv(payload);

      const updatedData = res?.data.updatedData;
      const updatedPaginations = res?.data.paginations;

      // If page needs to be adjusted (e.g., after deletion current page becomes invalid)
      if (updatedPaginations?.page && updatedPaginations.page !== page) {
        setPage(updatedPaginations.page); // This will trigger useCvs to fetch new page data
      } else {
        // Otherwise just update state manually
        setCv(updatedData);
        setPagination(updatedPaginations);
        setTotalPages(updatedPaginations?.totalPages || 1);
      }
    } catch (error) {
      console.log(error);
    } finally {
      setLoadingId(null);
    }
  };

  const addCv = () => {
    console.log("teklik");
    setModalIsOpen(true);
  };

  const CreateNew = () => {
    setModalIsOpenNew(true);
  };

  //edit

  const closeModal = () => {
    setModalIsOpen(false);
  };

  const closeModalNew = () => {
    setModalIsOpenNew(false);
  };

  console.log(modalSubscriptionUpgrade, "inimi");

  return (
    <div className="w-full flex flex-col items-center min-h-screen bg-gray-50">
      {/* Modal */}
      {modalIsOpen && (
        <AddCv
          onClose={closeModal}
          cv={cv}
          setOpenModalSubsription={setModalSubscriptionUpgrade}
          userId={userId}
        />
      )}
      {modalIsOpenNew && (
        <CreateCv
          onClose={closeModalNew}
          cv={cv}
          setOpenModalSubsription={setModalSubscriptionUpgrade}
          userId={userId}
        />
      )}

      {modalSubscriptionUpgrade && (
        <ModalSubscriptionUpgrade setOpenModal={setModalSubscriptionUpgrade} />
      )}

      {/* mobile card */}
      <div className="md:hidden min-h-screen w-full flex">
        {/* Main Content */}
        <div className="flex-1 bg-white rounded-lg shadow-sm p-6 overflow-y-auto py-[5.5rem] space-y-[1rem] text-[.6rem]">
          <h2 className="font-medium text-[.9rem] text-center">Dashboard</h2>
          <div className="text-[.6rem] flex w-full space-x-[1rem]">
            <button
              onClick={CreateNew}
              className="flex-1 flex items-center justify-center gap-[.5rem] px-2 py-1 ring-1 ring-accent rounded bg-secondary text-accent"
            >
              <img
                src="/icons/plus.png"
                alt=""
                className="w-[.4rem] h-[.4rem]"
              />
              <span>Duplikat CV</span>
            </button>

            <button
              onClick={addCv}
              className="flex-1 flex items-center justify-center gap-[.5rem] px-2 py-1 ring-1 ring-accent rounded bg-secondary text-accent"
            >
              <img
                src="/icons/plus.png"
                alt=""
                className="w-[.4rem] h-[.4rem]"
              />
              <span>CV Baru</span>
            </button>
          </div>

          {cv?.length > 0 ? (
            cv.map((item: any, index: number) => (
              <div
                key={item.id || index} // ✅ add a unique key
                className="p-[1.5rem] border border-gray-300 rounded-[.8rem] flex justify-between"
              >
                <div>
                  <div className="font-medium text-[.7rem]">
                    <EditableCvId
                      initialId={item.cv_name}
                      cvRowId={item.id}
                      idCv={item.id}
                      onSuccess={(newId) => {
                        // update the state like in CvCards
                        setCv((prev: any) =>
                          prev.map((cvItem: any) =>
                            cvItem.id === item.id
                              ? { ...cvItem, cv_name: newId }
                              : cvItem
                          )
                        );
                      }}
                    />
                  </div>
                  <p>{new Date(item.createdAt).toLocaleDateString("id-ID")}</p>
                </div>
                <div className="relative">
                  <button
                    onClick={() =>
                      setOpenIndex(openIndex === index ? null : index)
                    }
                    className="px-2 py-1 ring-1 ring-accent rounded bg-secondary text-accent w-full"
                  >
                    {loadingIdAction === item.id ? (
                      <span>Loading ...</span>
                    ) : (
                      <span>Pilih Tindakan</span>
                    )}
                  </button>

                  {openIndex === index && (
                    <div className="absolute w-[10rem] top-[2.5rem] text-[.7rem] bg-white rounded-md shadow-lg ring-1 ring-accent ring-opacity-5 z-20">
                      <div className="py-1">
                        <button
                          onClick={() => {
                            handleDetail(item.id);
                            setLoadingIdAction(item.id);
                            setOpenIndex(null);
                          }}
                          className="flex items-center gap-2 w-full text-left px-4 py-2 text-gray-700 hover:bg-gray-100"
                        >
                          <img
                            src="/icons/download.png"
                            alt=""
                            className="w-4 h-4"
                          />
                          Download
                        </button>

                        <button
                          onClick={() => {
                            handleEdit(item.id);
                            setLoadingIdAction(item.id);
                            setOpenIndex(null);
                          }}
                          className="flex items-center gap-2 w-full text-left px-4 py-2 text-gray-700 hover:bg-gray-100"
                        >
                          <img
                            src="/icons/edit.png"
                            alt=""
                            className="w-4 h-4"
                          />
                          Edit
                        </button>

                        <button
                          onClick={() => {
                            handleDelete(item.id);
                            setLoadingIdAction(item.id);
                            setOpenIndex(null);
                          }}
                          className="flex items-center gap-2 w-full text-left px-4 py-2 text-red-600 hover:bg-gray-100"
                        >
                          <img
                            src="/icons/delete.png"
                            alt=""
                            className="w-4 h-4"
                          />
                          Hapus
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ))
          ) : (
            <div className="text-center text-gray-500">Belum ada CV</div>
          )}
          {/* Pagination */}
          <div className="w-full md:hidden flex justify-center">
            <div className="mt-6 flex items-center space-x-2">
              <button
                className="px-4 py-2 border border-gray-300 rounded-md bg-white hover:bg-gray-100 disabled:opacity-50"
                onClick={() => setPage((prev) => Math.max(prev - 1, 1))}
                disabled={page === 1}
              >
                {"<"}
              </button>
              <span className="text-sm text-gray-700">
                Page {page} of {totalPages}
              </span>
              <button
                className="px-4 py-2 border border-gray-300 rounded-md bg-white hover:bg-gray-100 disabled:opacity-50"
                onClick={() =>
                  setPage((prev) => Math.min(prev + 1, totalPages))
                }
                disabled={page === totalPages}
              >
                {">"}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* CV Cards Grid */}
      <div className="md:flex h-screen w-full hidden">
        {/* Main Content */}
        <div className="flex-1 bg-white rounded-lg shadow-sm p-6 overflow-y-auto py-[5.5rem]">
          <div className="p-[1.5rem] border-[1px] border-gray-300 rounded-[.8rem]">
            <div className="flex justify-between">
              <h2 className="font-medium text-[.9rem]">Monitoring Lamaran</h2>
              <div className="text-[.6rem] flex space-x-[1rem]">
                <button
                  onClick={CreateNew}
                  className="px-2 py-1 ring-1 ring-accent rounded bg-secondary text-accent space-x-[.5rem]"
                >
                  <img
                    src="/icons/plus.png"
                    alt=""
                    className="w-[.4rem] h-[.4rem]"
                  />
                  <span>Duplikat CV</span>
                </button>
                <button
                  onClick={addCv}
                  className="px-2 py-1 ring-1 ring-accent rounded bg-secondary text-accent space-x-[.5rem]"
                >
                  <img
                    src="/icons/plus.png"
                    alt=""
                    className="w-[.4rem] h-[.4rem]"
                  />
                  <span>CV Baru</span>
                </button>
              </div>
            </div>
            <div className="py-[1.7rem] text-[.7rem]">
              <div className="">
                <table className="min-w-full divide-y">
                  <thead className="">
                    <tr>
                      <th className="px-3 py-2 text-left font-medium">
                        Nama CV
                      </th>
                      <th className="px-3 py-2 text-left font-medium">
                        Tanggal Buat
                      </th>
                      <th className="px-3 py-2 text-left font-medium">
                        Tanggal Buat
                      </th>
                      <th className="px-3 py-2 text-left font-medium">
                        Tindakan
                      </th>
                    </tr>
                  </thead>

                  <tbody className="bg-white divide-y divide-gray-100 text-[.6rem]">
                    {cv?.length > 0 ? (
                      cv.map((item: any, index: number) => (
                        <tr key={item.id} className="hover:bg-gray-50">
                          <td className="px-3 py-2">
                            <EditableCvId
                              initialId={item.cv_name}
                              cvRowId={item.id}
                              idCv={item.id}
                              onSuccess={(newId) => {
                                // update the state like in CvCards
                                setCv((prev: any) =>
                                  prev.map((cvItem: any) =>
                                    cvItem.id === item.id
                                      ? { ...cvItem, cv_name: newId }
                                      : cvItem
                                  )
                                );
                              }}
                            />
                          </td>

                          <td className="px-3 py-2">
                            {new Date(item.createdAt).toLocaleDateString(
                              "id-ID"
                            )}
                          </td>
                          <td className="px-3 py-2">
                            {item.personalData?.name || "-"}
                          </td>
                          <td className="px-3 py-2 relative">
                            <button
                              onClick={() =>
                                setOpenIndex(openIndex === index ? null : index)
                              }
                              className="px-2 py-1 ring-1 ring-accent rounded bg-secondary text-accent w-[10rem]"
                            >
                              {loadingIdAction === item.id ? (
                                <span>Loading ...</span>
                              ) : (
                                <span>Pilih Tindakan</span>
                              )}
                            </button>

                            {openIndex === index && (
                              <div className="absolute w-[10rem] top-[2.5rem] text-[.7rem] bg-white rounded-md shadow-lg ring-1 ring-accent ring-opacity-5 z-20">
                                <div className="py-1">
                                  <button
                                    onClick={() => {
                                      handleDetail(item.id);
                                      setLoadingIdAction(item.id);
                                      setOpenIndex(null);
                                    }}
                                    className="flex items-center gap-2 w-full text-left px-4 py-2 text-gray-700 hover:bg-gray-100"
                                  >
                                    <img
                                      src="/icons/download.png"
                                      alt=""
                                      className="w-4 h-4"
                                    />
                                    Download
                                  </button>

                                  <button
                                    onClick={() => {
                                      handleEdit(item.id);
                                      setLoadingIdAction(item.id);
                                      setOpenIndex(null);
                                    }}
                                    className="flex items-center gap-2 w-full text-left px-4 py-2 text-gray-700 hover:bg-gray-100"
                                  >
                                    <img
                                      src="/icons/edit.png"
                                      alt=""
                                      className="w-4 h-4"
                                    />
                                    Edit
                                  </button>

                                  <button
                                    onClick={() => {
                                      handleDelete(item.id);
                                      setLoadingIdAction(item.id);
                                      setOpenIndex(null);
                                    }}
                                    className="flex items-center gap-2 w-full text-left px-4 py-2 text-red-600 hover:bg-gray-100"
                                  >
                                    <img
                                      src="/icons/delete.png"
                                      alt=""
                                      className="w-4 h-4"
                                    />
                                    Hapus
                                  </button>
                                </div>
                              </div>
                            )}
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td
                          colSpan={4}
                          className="px-3 py-2 text-center text-gray-500 text-sm"
                        >
                          Belum Ada CV
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Pagination */}
          <div className="w-full justify-center flex">
            <div className="mt-6 flex items-center space-x-2 w-[20%]">
              <button
                className="px-4 py-2 border border-gray-300 rounded-md bg-white hover:bg-gray-100 disabled:opacity-50"
                onClick={() => setPage((prev) => Math.max(prev - 1, 1))}
                disabled={page === 1}
              >
                {"<"}
              </button>
              <span className="text-sm text-gray-700">
                Page {page} of {totalPages}
              </span>
              <button
                className="px-4 py-2 border border-gray-300 rounded-md bg-white hover:bg-gray-100 disabled:opacity-50"
                onClick={() =>
                  setPage((prev) => Math.min(prev + 1, totalPages))
                }
                disabled={page === totalPages}
              >
                {">"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
