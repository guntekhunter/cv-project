"use client";
import React, { useEffect, useState } from "react";
import InputField from "../input/InputField";
import Label from "../input/Label";
import InputDate from "../input/Date";
import Required from "../error/Required";
import Button from "../buttons/Button";
import { addOrganisation } from "@/app/fetch/add/fetch";
import UploadSuccess from "../modal/UploadSuccess";
import UploadRequired from "../modal/UploadRequired";
import {
  generateOrganisationResponsibility,
  // getOrganisations removed
  getSubscription,
  getSubscriptionLimit,
} from "@/app/fetch/get/fetch";
import TextAreaBulletPoint from "../input/TextAreaBulletPoint";
import { deleteOrganisation } from "@/app/fetch/delete/fetch";
import {
  arrayMove,
  SortableContext,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import SortableItem from "./sortable/SortableItem";
import {
  closestCenter,
  DndContext,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  editOrganisationDragable,
  editSubscription,
} from "@/app/fetch/edit/fetch";
import SuccessAdd from "../modal/SuccessAdd";
import Image from "next/image";
import LoginModal from "../modal/LoginModal";
import ModalSubscriptionUpgrade from "../modal/ModalSubscriptionUpgrade";
import getCookie from "@/app/function/GetCookies";
import { useCvData } from "@/hook/useCvData";

type OrganisationType = {
  organisation_name: string;
  address: string;
  division: string;
  type: string;
  responsibility: string;
  start_date: Date;
  end_date: Date;
  cv_id: number;
};

type FilteredBiodataType = {
  organisation_name: string;
  address: string;
  division: string;
  type: string;
  responsibility: string;
  start_date: Date;
  end_date: Date;
  cv_id: number;
};

type OrganisationProps = {
  theData: OrganisationType;
  onOrganisationChange: (updatedBiodata: OrganisationType) => void;
  filtered: FilteredBiodataType;
  adding: boolean;
  onAddedChange: (val: boolean) => void;
  languange: string;
  cvId: number;
  personalId: number;
};

export default function Organisation({
  adding,
  onAddedChange,
  theData,
  onOrganisationChange,
  filtered,
  languange,
  cvId,
  personalId,
}: OrganisationProps) {
  const [organisation, setOrganisation] = useState<OrganisationType>(theData);
  // Remove empty init, sync with SWR
  const [added, setAdded] = useState(false);
  const [filteredOrganisation, setFilteredOrganisation] = useState<any>({});
  const [status, setStatus] = useState(false);
  const [required, setRequired] = useState(false);
  const [loading, setLoading] = useState(false);
  const [loadingGenerate, setLoadingGenerate] = useState(false);
  // We can derive userId from props or context but local state is fine if needed for other logic
  const [userId, setUserId] = useState<number | null>(null);

  const [token, setToken] = useState("");
  const [modalIsOpen, setModalIsOpen] = useState(false);
  const [modalSubscriptionUpgrade, setModalSubscriptionUpgrade] = useState(false);

  // SWR
  // SWR
  const { cvData, mutate } = useCvData(cvId, personalId); // userId needed? usually hook needs cvId mainly for lists
  const [organisations, setOrganisations] = useState<any[]>([]);

  // Sync SWR -> Local State
  useEffect(() => {
    if (cvData?.organisations) {
      setOrganisations(cvData.organisations);
    }
  }, [cvData]);

  const sensors = useSensors(useSensor(PointerSensor));

  const handleDragEnd = async (event: any) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = organisations.findIndex(
      (item: any) => item.id === active.id
    );
    const newIndex = organisations.findIndex(
      (item: any) => item.id === over.id
    );

    const newOrder = [...organisations];
    const [movedItem] = newOrder.splice(oldIndex, 1);
    newOrder.splice(newIndex, 0, movedItem);

    const updatedOrder = newOrder.map((item: any, index: any) => ({
      ...item,
      order_index: index + 1,
    }));

    setOrganisations(updatedOrder);

    // Optimistic Update cache
    if (cvData) {
      mutate({ ...cvData, organisations: updatedOrder }, false);
    }

    try {
      await editOrganisationDragable(updatedOrder);
      mutate();
    } catch (error) {
      console.error("Failed to update order", error);
      mutate();
    }
  };

  useEffect(() => {
    // Removed manual ID loading from localStorage, using props
  }, []);

  useEffect(() => {
    if (theData) {
      setOrganisation(theData);
    }
  }, [theData]);

  useEffect(() => {
    const tokenCookes = getCookie("token");
    if (tokenCookes) {
      setToken(tokenCookes);
    }
  });

  const handleChange = (field: string, value: string) => {
    if (!added) {
    } else {
      if (!Object.keys(organisation).includes(field)) return;
      const updatedOrganisation = {
        ...organisation,
        [field]: field.includes("date") ? new Date(value) : value,
      };

      setOrganisation(updatedOrganisation);
      onOrganisationChange(updatedOrganisation);
    }
  };

  const addingOrganisation = () => {
    setAdded(!added);
    const newAdd = !added;
    onAddedChange(newAdd);
    const updatedOrganisation = {
      ...theData,
      address: "",
      responsibility: "",
      organisation_name: "",
      division: "",
      type: "",
    };
    setOrganisation(updatedOrganisation);
    onOrganisationChange(updatedOrganisation);
  };

  const addNewOrganisation = async () => {
    setLoading(true);
    const filteredOrganisation = Object.fromEntries(
      Object.entries(organisation).filter(
        ([key, value]) =>
          key !== "portfolio" &&
          key !== "link" &&
          key !== "address" &&
          value === ""
      )
    );

    setFilteredOrganisation(filteredOrganisation);

    const hasMissingFields = Object.keys(filteredOrganisation).length > 0;
    try {
      if (!hasMissingFields) {
        const res = await addOrganisation({ ...organisation, cv_id: cvId });

        // OPTIMIZED: Update SWR cache manually by appending
        if (res?.data?.data && cvData) {
          const newOrg = res.data.data;
          const currentList = cvData.organisations || [];
          await mutate(
            { ...cvData, organisations: [...currentList, newOrg] },
            false
          );
        } else {
          await mutate();
        }

        setAdded(!added);
        const newAdd = !added;
        onAddedChange(newAdd);

        // setOrganisations(...) removed, handled by SWR

        const updatedOrganisation = {
          ...theData,
          address: "",
          responsibility: "",
          organisation_name: "",
          division: "",
          type: "",
        };
        setOrganisation(updatedOrganisation);
        onOrganisationChange(updatedOrganisation);
        setStatus(true);
      } else {
        if (Object.keys(filteredOrganisation).length >= 5) {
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

  const deleteOnList = async (id: any, cv: any) => {
    // 1. Instant UI Feedback
    const currentList = [...organisations];
    const newList = currentList.filter((e) => e.id !== id);
    setOrganisations(newList);

    // 2. Sync SWR cache
    if (cvData) {
      mutate({ ...cvData, organisations: newList }, false);
    }

    try {
      const data = { id, cv };
      await deleteOrganisation(data);
      // SUCCESS: Optimistic update is final.
    } catch (error) {
      console.error("Delete failed", error);
      mutate();
    }
  };

  useEffect(() => {
    const timeout = setTimeout(() => {
      setRequired(false);
    }, 3000);
    return () => clearTimeout(timeout);
  }, [required]);

  // Removed manual getOrganisations effect
  // useEffect(() => { ... }, []);

  useEffect(() => {
    if (status) {
      const timer = setTimeout(() => {
        setStatus(false);
      }, 800); // 2 seconds

      return () => clearTimeout(timer); // Cleanup if component unmounts
    }
  }, [status]);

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

  const handleGenerateOrganisationResponsibility = async () => {
    const res = await getSubscriptionLimit({ user_id: userId });
    if (!token) {
      // localStorage.setItem("is_scor", "true");
      localStorage.setItem("is_generated", "true");
      await new Promise((r) => setTimeout(r, 0)); // flush event loop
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
      // Ambil data dari state organisation
      const role = organisation.type || "";
      const organisationName = organisation.organisation_name || "";
      const division = organisation.division || "";
      const beforeGenerate = organisation.responsibility || "";

      const receivedChunks: string[] = [];
      const totalExpectedChunks = 1000;

      // Kosongkan dulu field biar bisa "streaming ketik"
      setOrganisation((prev: OrganisationType) => ({
        ...prev,
        responsibility: "",
      }));

      const fullResponse = await generateOrganisationResponsibility(
        role,
        organisationName,
        division,
        beforeGenerate,
        languange,
        (chunk: string) => {
          receivedChunks.push(chunk);

          // Update responsibility secara realtime
          setOrganisation((prev: OrganisationType) => ({
            ...prev,
            responsibility: (prev.responsibility || "") + chunk,
          }));

          // progress calculation (opsional)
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
          id: subscriptionId, // id from Supabase
          update_limit: subscriptionScor + 1, // increment safely
        };

        await editSubscription(data);
      }

      // Pastikan hasil final tersimpan di responsibility
      setOrganisation((prev: OrganisationType) => ({
        ...prev,
        responsibility: receivedChunks.join(""),
      }));
    }
  };

  return (
    <div className="space-y-[1rem]">
      {modalIsOpen && <LoginModal />}
      {modalSubscriptionUpgrade && (
        <ModalSubscriptionUpgrade setOpenModal={setModalSubscriptionUpgrade} />
      )}
      <SuccessAdd success={status}>Riwayat Organisasi Ditambahkan</SuccessAdd>
      <UploadRequired type={3} show={required} />
      <h1 className="font-bold md:text-[1.5rem] w-full md:text-left text-center">
        Isi Riwayat Organisasi
      </h1>
      <div className={`${added ? "" : "hidden"}`}>
        <div className="py-[2rem] md:text-[.9rem] text-[.7rem] space-y-[1rem]">
          <div className="space-y-[.5rem]">
            <Label name="Nama Organisasi" />
            <InputField
              placeHolder="Pramuka"
              name="organisation_name"
              onChange={handleChange}
              value={organisation.organisation_name}
            />
            <Required
              required="masukkan nama organisasi dulu"
              className={`${filteredOrganisation.organisation_name === undefined
                ? "hidden"
                : "block"
                }`}
            />
          </div>
          <div className="space-y-[.5rem]">
            <Label name="Alamat Organisasi" optional />
            <InputField
              placeHolder="Jl. Sungai Kelara"
              name="address"
              onChange={handleChange}
              value={organisation.address}
            />
            <Required
              required="masukkan alamat kampusmu"
              className={`${filteredOrganisation.address === undefined ? "hidden" : ""
                }`}
            />
          </div>
          <div className="space-y-[.5rem]">
            <Label name="Jabatan" />
            <InputField
              placeHolder="Anggota/Ketua/Sekertaris/dll"
              name="type"
              onChange={handleChange}
              value={organisation.type}
            />
            <Required
              required="masukkan type dulu"
              className={`${filteredOrganisation.type === undefined ? "hidden" : ""
                }`}
            />
          </div>
          <div className="space-y-[.5rem]">
            <Label name="Divisi" />
            <InputField
              placeHolder="Humas/dll"
              name="division"
              onChange={handleChange}
              value={organisation.division}
            />
            <Required
              required="masukkan devisimu dulu"
              className={`${filteredOrganisation.division === undefined ? "hidden" : ""
                }`}
            />
          </div>
          <div className="space-y-[.5rem]">
            <div className="flex justify-between">
              <div className="flex items-center">
                <Label name="Tanggung Jawab" />
              </div>
              <div
                className="cursor-pointer group relative flex items-center w-8 h-8 rounded-full border border-gray-200 transition-all duration-300 ease-in-out hover:w-40 overflow-hidden"
                onClick={handleGenerateOrganisationResponsibility}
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
              placeholder={`• Bertanggung jawab dalam menyampaikan informasi kegiatan ke peserta kegiatan`}
              name="responsibility"
              onChange={handleChange}
              value={organisation.responsibility}
            />
            <Required
              required="masukkan tanggung jawab dulu"
              className={`${filteredOrganisation.responsibility === undefined
                ? "hidden"
                : ""
                }`}
            />
          </div>
          <div className="space-y-[.5rem]">
            <Label name="Tanggal Mulai" />
            <InputDate name="start_date" onChange={handleChange} />
            <Required
              required="masukkan tanggal masuk dulu"
              className={`${filteredOrganisation.start_date === undefined ? "hidden" : ""
                }`}
            />
          </div>
          <div className="space-y-[.5rem]">
            <Label name="Tanggal Selesai" />
            <InputDate name="end_date" onChange={handleChange} />
            <Required
              required="masukkan tanggal selesai dulu"
              className={`${filteredOrganisation.end_date === undefined ? "hidden" : ""
                }`}
            />
          </div>
          <Button
            onClick={addNewOrganisation}
            loading={loading}
            className="bg-secondary"
          >
            Tambah
          </Button>
        </div>
      </div>
      <button
        onClick={addingOrganisation}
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
          items={organisations.map((item: any) => item.id)}
          strategy={verticalListSortingStrategy}
        >
          {organisations?.map((item: any, key: any) => (
            <SortableItem
              key={item.id}
              item={item}
              index={key}
              deleteOnList={deleteOnList}
            />
          ))}
        </SortableContext>
      </DndContext>
    </div>
  );
}
