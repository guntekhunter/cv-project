"use client";
import React, { useEffect, useState } from "react";
import InputField from "../input/InputField";
import Label from "../input/Label";
import TextAreaBulletPoint from "../input/TextAreaBulletPoint";
import InputDate from "../input/Date";
import DropDown from "../input/DropDown";
import Button from "../buttons/Button";
import {
  closestCenter,
  DndContext,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  editJob,
  editJobDragable,
  editSubscription,
} from "@/app/fetch/edit/fetch";
import {
  SortableContext,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { deleteJob } from "@/app/fetch/delete/fetch";
import {
  generateJobDescription,
  getSubscription,
  getSubscriptionLimit,
} from "@/app/fetch/get/fetch"; // getJobs removed
import { addJob } from "@/app/fetch/add/fetch";
import SortableItemJob from "./sortable/SortableItemJob";
import Required from "../error/Required";
import SuccessAdd from "../modal/SuccessAdd";
import Image from "next/image";
import getCookie from "@/app/function/GetCookies";
import LoginModal from "../modal/LoginModal";
import ModalSubscriptionUpgrade from "../modal/ModalSubscriptionUpgrade";
import { useCvData } from "@/hook/useCvData";

type JobType = {
  company_name: string;
  company_address: string;
  responsibility: string;
  company_description: string;
  job_type: string;
  job_name: string;
  start_date: Date;
  end_date: Date;
  cv_id: number;
};

type FilteredJobType = {
  company_name: string;
  company_address: string;
  responsibility: string;
  company_description: string;
  job_type: string;
  job_name: string;
  start_date: Date;
  end_date: Date;
  cv_id: number;
};

type JobProps = {
  theData: JobType;
  onJobChange: (updatedJob: JobType) => void;
  filtered: FilteredJobType;
  adding: boolean;
  onAddedChange: (val: boolean) => void;
  languange: string;
  cvId: number;
  personalId: number;
};

export default function Job({
  onAddedChange,
  theData,
  onJobChange,
  languange,
  cvId,
  personalId,
}: JobProps) {
  const [job, setJob] = useState<JobType>(theData);
  // Removed local 'jobs' state init to empty, will rely on SWR mostly but need local for drag
  // Actually dnd-kit needs local state to handle drag immediately
  // We will initialize jobs from SWR and keep it in sync

  const [added, setAdded] = useState(false);
  const [filteredJob, setFilteredJob] = useState<any>({});
  const [status, setStatus] = useState(false);
  const [required, setRequired] = useState(false);
  const [loading, setLoading] = useState(false);
  const [loadingGenerate, setLoadingGenerate] = useState(false);

  const [token, setToken] = useState("");
  const [modalIsOpen, setModalIsOpen] = useState(false);
  const [modalSubscriptionUpgrade, setModalSubscriptionUpgrade] = useState(false);
  const [userId, setUserId] = useState<number | null>(null);

  // SWR
  const { cvData, mutate } = useCvData(cvId, personalId);
  const [jobs, setJobs] = useState<any[]>([]);

  // Sync SWR data to local state for Drag & Drop support
  useEffect(() => {
    if (cvData?.jobs) {
      setJobs(cvData.jobs);
    }
  }, [cvData]);

  const sensors = useSensors(useSensor(PointerSensor));

  const handleDragEnd = async (event: any) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = jobs.findIndex((item: any) => item.id === active.id);
    const newIndex = jobs.findIndex((item: any) => item.id === over.id);

    const newOrder = [...jobs];
    const [movedItem] = newOrder.splice(oldIndex, 1);
    newOrder.splice(newIndex, 0, movedItem);

    const updatedOrder = newOrder.map((item: any, index: any) => ({
      ...item,
      order_index: index + 1,
    }));

    setJobs(updatedOrder);
    // Optimistic SWR update for order
    if (cvData) {
      mutate({ ...cvData, jobs: updatedOrder }, false);
    }

    try {
      await editJobDragable(updatedOrder);
      mutate(); // revalidate
    } catch (error) {
      console.error(error);
      mutate(); // rollback
    }
  };

  useEffect(() => {
    if (theData) {
      setJob(theData);
    }
  }, [theData]);

  useEffect(() => {
    const storedToken = localStorage.getItem("token");
    const storedUser = localStorage.getItem("user");

    if (storedToken) setToken(storedToken);

    if (storedUser) {
      try {
        const userObj = JSON.parse(storedUser);
        setUserId(userObj || null);
      } catch (e) {
        console.error("Invalid user data in localStorage:", e);
      }
    }
  }, []);

  // Removed manual ID loading from localStorage, using props

  const handleChange = (field: string, value: string) => {
    if (added) {
      if (!Object.keys(job).includes(field)) return;
      const updatedJob = {
        ...job,
        [field]: field.includes("date") ? new Date(value) : value,
      };

      setJob(updatedJob);
      onJobChange(updatedJob);
    }
  };

  const addingJob = () => {
    setAdded(!added);
    const newAdd = !added;
    onAddedChange(newAdd);
    const updatedJob = {
      ...theData,
      company_name: "",
      company_address: "",
      responsibility: "",
      company_description: "",
      job_type: "",
      job_name: "",
    };
    setJob(updatedJob);
    onJobChange(updatedJob);
  };

  const addNewJob = async () => {
    setLoading(true);
    const filteredJob = Object.fromEntries(
      Object.entries(job).filter(
        ([key, value]) =>
          key !== "portfolio" &&
          key !== "link" &&
          key !== "company_address" &&
          value === ""
      )
    );

    setFilteredJob(filteredJob);

    const hasMissingFields = Object.keys(filteredJob).length > 0;
    try {
      if (!hasMissingFields) {
        const res = await addJob({ ...job, cv_id: cvId });

        // OPTIMIZED: Update SWR cache manually by appending the new item
        // API now returns { status: true, data: newJob }
        if (res?.data?.data && cvData) {
          const newJob = res.data.data;
          const currentJobs = cvData.jobs || [];
          await mutate({ ...cvData, jobs: [...currentJobs, newJob] }, false);
        } else {
          // Fallback
          await mutate();
        }

        setAdded(!added);
        const newAdd = !added;
        onAddedChange(newAdd);

        // setJobs(res?.data.jobs); // handled by mutate/SWR

        const updatedJob = {
          ...theData,
          company_name: "",
          company_address: "",
          responsibility: "",
          company_description: "",
          job_type: "",
          job_name: "",
        };
        setJob(updatedJob);
        onJobChange(updatedJob);
        setStatus(true);
      } else {
        if (Object.keys(filteredJob).length >= 5) {
          setStatus(false);
          setRequired(true);
        } else {
          setRequired(true);
        }
      }
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  // --- Optimistic Delete ---
  const deleteOnList = async (id: any, cv: any) => {
    // 1. Instant UI Feedback
    const currentJobs = [...jobs];
    const newJobs = currentJobs.filter(j => j.id !== id);
    setJobs(newJobs);

    // 2. Sync SWR cache
    if (cvData) {
      mutate({ ...cvData, jobs: newJobs }, false);
    }

    try {
      const data = { id, cv };
      await deleteJob(data);
      // SUCCESS: No need to re-fetch/mutate, our optimistic update is final.
    } catch (error) {
      console.error("Delete failed", error);
      // REVERT: If API fails, re-fetch to restore correct state
      mutate(); // rollback
    }
  };

  const handleFieldSave = async (updated: any) => {
    try {
      const res = await editJob(updated);
      await mutate();
      // setJobs(res?.data.updatedData || []);
    } catch (err) {
      console.error("Failed to save:", err);
    }
  };

  useEffect(() => {
    const timeout = setTimeout(() => {
      setRequired(false);
    }, 3000);
    return () => clearTimeout(timeout);
  }, [required]);

  // REMOVED manual getAllJob effect
  // useEffect(() => {
  //   const getAllJob = async () => { ... }
  // }, []);

  useEffect(() => {
    if (status) {
      const timer = setTimeout(() => {
        setStatus(false);
      }, 800);
      return () => clearTimeout(timer);
    }
  }, [status]);

  useEffect(() => {
    const tokenCookes = getCookie("token");
    if (tokenCookes) {
      setToken(tokenCookes);
    }
  });

  const handleGenerateJobDescription = async () => {
    if (!token) {
      localStorage.setItem("is_generated", "true");
      await new Promise((r) => setTimeout(r, 0));
      setModalIsOpen(true);
    } else {
      const res = await getSubscriptionLimit({ user_id: userId });
      const isUnlimited =
        Number(res?.data?.subscription?.plan_id) === 3 ||
        Number(res?.data?.plan?.id) === 3;

      if (res?.data?.status && !isUnlimited && res.data.limits?.update_limit?.needUpgrade) {
        setModalSubscriptionUpgrade(true);
        return;
      }
      setLoadingGenerate(true);
      const jobTitle = job.job_name || "";
      const company = job.company_name || "";
      const role = job.job_type || "";
      const jobDescription = localStorage.getItem("requirenment") || "";
      const beforeGenerate = job.responsibility;

      const receivedChunks: string[] = [];
      const totalExpectedChunks = 1000;

      setJob((prev) => ({ ...prev, responsibility: "" }));

      const fullResponse = await generateJobDescription(
        jobTitle,
        company,
        role,
        jobDescription,
        beforeGenerate,
        languange,
        (chunk: string) => {
          receivedChunks.push(chunk);

          setJob((prev) => ({
            ...prev,
            responsibility: (prev.responsibility || "") + chunk,
          }));

          const progress = Math.min(
            (receivedChunks.length / totalExpectedChunks) * 100,
            100
          );
        }
      );

      const resSubscription = await getSubscription({ user_id: userId });
      const subscriptionData = resSubscription?.data?.data;
      const subscriptionScor = Number(subscriptionData?.update_limit ?? 0);
      const subscriptionId = subscriptionData?.id;

      if (subscriptionId) {
        const data = {
          id: subscriptionId,
          update_limit: subscriptionScor + 1,
        };
        await editSubscription(data);
      }

      setJob((prev) => ({
        ...prev,
        responsibility: receivedChunks.join(""),
      }));
      setLoadingGenerate(false); // finish loading
    }
  };

  return (
    <div className="space-y-[1rem]">
      {modalIsOpen && <LoginModal />}
      {modalSubscriptionUpgrade && (
        <ModalSubscriptionUpgrade setOpenModal={setModalSubscriptionUpgrade} />
      )}
      <SuccessAdd success={status}>Pekerjaan Berhasil Ditambahkan</SuccessAdd>
      <h1 className="font-bold md:text-[1.5rem] w-full md:text-left text-center">
        Riwayat Pekerjaan
      </h1>
      <div className={`${added ? "" : "hidden"}`}>
        <div className="py-[2rem] md:text-[.9rem] text-[.7rem] space-y-[1rem]">
          <div className="space-y-[.5rem]">
            <Label name="Nama Perusahaan" />
            <InputField
              placeHolder="Pt.Astra Daihatsu merdeka ..."
              name="company_name"
              value={job.company_name}
              onChange={handleChange}
            />
            <Required
              required="masukkan nama perusahaamu"
              className={`${filteredJob.company_name === undefined ? "hidden" : ""
                }`}
            />
          </div>
          <div className="space-y-[.5rem]">
            <Label name="Deskripsi Perusahaan" />
            <InputField
              placeHolder="Pt.Astra merupakan perusahaan yang begerak dibidang ..."
              name="company_description"
              value={job.company_description}
              onChange={handleChange}
            />
            <Required
              required="masukkan Deskripsi Perusahaanmu"
              className={`${filteredJob.company_description === undefined ? "hidden" : ""
                }`}
            />
          </div>
          <div className="space-y-[.5rem]">
            <Label name="Alamat Perusahaan" optional />
            <InputField
              placeHolder="Jl. Kemerdekaan No 2 ..."
              name="company_address"
              value={job.company_address}
              onChange={handleChange}
            />
            <Required
              required="masukkan alamat kampusmu"
              className={`${filteredJob.address === undefined ? "hidden" : ""}`}
            />
          </div>
          <div className="space-y-[.5rem]">
            <Label name="Posisi Pekerjaan" />
            <InputField
              placeHolder="Admin Kasir"
              name="job_name"
              value={job.job_name}
              onChange={handleChange}
            />
            <Required
              required="masukkan alamat kampusmu"
              className={`${filteredJob.address === undefined ? "hidden" : ""}`}
            />
          </div>
          <div className="space-y-[.5rem]">
            <div className="flex justify-between">
              <div className="flex items-center">
                <Label name="Tanggung Jawab" />
              </div>
              <div
                className="cursor-pointer group relative flex items-center w-8 h-8 rounded-full border border-gray-200 transition-all duration-300 ease-in-out hover:w-40 overflow-hidden"
                onClick={handleGenerateJobDescription}
              >
                {/* Icon stays centered when not hover, shifts left when hovered */}
                <div className="flex-shrink-0 flex items-center justify-center w-8 h-8">
                  <Image
                    alt=""
                    src="/ai-create.png"
                    width={16}
                    height={16}
                    className={`w-4 h-4 ${loadingGenerate ? "animate-spin" : ""}`}
                  />
                </div>

                {/* Text hidden by default, revealed on hover */}
                <p className="ml-2 opacity-0 transition-opacity duration-300 ease-in-out group-hover:opacity-100 whitespace-nowrap">
                  Buat Pakai AI
                </p>
              </div>
            </div>
            <TextAreaBulletPoint
              placeholder={`• Tulis poin seperti: Memimpin tim proyek \n• Bertanggung jawab Mengelola akun Media Sosial dari 5k follower ke 100k dalam 1 bulan`}
              name="responsibility"
              onChange={handleChange}
              value={job.responsibility}
            />
            <Required
              required="masukkan Kantormu"
              className={`${filteredJob.responsibility === undefined ? "hidden" : ""
                }`}
            />
          </div>
          <div className="space-y-[.5rem]">
            <Label name="Tipe Pekerjaan" />
            <DropDown
              value={job.job_type}
              name="job_type"
              options={[
                { label: "Pilih Tipe", value: "Pilih Tipe" },
                { label: "Magang", value: "magang" },
                { label: "Full Time", value: "full-time" },
                { label: "Part Time", value: "part-time" },
              ]}
              onChange={handleChange}
            />
            <Required
              required="masukkan alamat kampusmu"
              className={`${filteredJob.job_type === undefined ? "hidden" : ""
                }`}
            />
          </div>
          <div className="space-y-[.5rem]">
            <Label name="Tanggal Mulai" />
            <InputDate name="start_date" onChange={handleChange} />
            <Required
              required="masukkan alamat kampusmu"
              className={`${filteredJob.start_date === undefined ? "hidden" : ""
                }`}
            />
          </div>
          <div className="space-y-[.5rem]">
            <Label name="Tanggal Selesai" />
            <InputDate name="end_date" onChange={handleChange} />
            <Required
              required="masukkan alamat kampusmu"
              className={`${filteredJob.end_date === undefined ? "hidden" : ""
                }`}
            />
          </div>
          <Button
            onClick={addNewJob}
            loading={loading}
            className="bg-secondary "
          >
            Tambah
          </Button>
        </div>
      </div>
      <button
        onClick={addingJob}
        className={`w-full md:h-[5rem] h-[4rem] rounded-md border-[1.5px] border-dashed border-[#828282] justify-around flex align-middle items-center ${added ? "hover:bg-[#ffe9e9]" : "hover:bg-[#efe9ff]"
          } ease-in-out duration-500 cursor-pointer`}
      >
        <div>
          {added ? (
            <img
              src="/red-close.png"
              alt=""
              className="md:w-[1.5rem] w-[.9rem]"
            />
          ) : (
            <img src="/plus.png" alt="" className="md:w-[1.5rem] w-[.9rem]" />
          )}
        </div>
      </button>
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={handleDragEnd}
      >
        <SortableContext
          items={jobs.map((item: any) => item.id)}
          strategy={verticalListSortingStrategy}
        >
          {jobs?.map((item: any, key: any) => (
            <SortableItemJob
              key={item.id}
              item={item}
              index={key}
              editJobName={handleFieldSave}
              deleteOnList={deleteOnList}
            />
          ))}
        </SortableContext>
      </DndContext>
    </div>
  );
}
