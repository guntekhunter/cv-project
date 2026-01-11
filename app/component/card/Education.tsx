"use client";
import React, { useEffect, useState } from "react";
import InputField from "../input/InputField";
import Label from "../input/Label";
import InputDate from "../input/Date";
import DropDown from "../input/DropDown";
import {
  closestCenter,
  DndContext,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import { editEdu, editEducationDragable } from "@/app/fetch/edit/fetch";
import { addEducation } from "@/app/fetch/add/fetch";
import { deleteEducation } from "@/app/fetch/delete/fetch";
// getEducations removed
import {
  SortableContext,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import SortableItemEducation from "./sortable/SortableItemEducation";
import Button from "../buttons/Button";
import SuccessAdd from "../modal/SuccessAdd";
import { useCvData } from "@/hook/useCvData";

type EducationType = {
  school_name: string;
  major: string;
  ipk: string;
  education_type: string;
  school_address: string;
  start_date: Date;
  end_date: Date;
  cv_id: number;
};
type FilteredEducationType = {
  school_name: string;
  major: string;
  ipk: string;
  education_type: string;
  school_address: string;
  start_date: Date;
  end_date: Date;
  cv_id: number;
};

type EducationProps = {
  onAddedChange: (val: boolean) => void;
  filtered: FilteredEducationType;
  theData: EducationType;
  adding: boolean;
  onEducationChange: (updatedBiodata: EducationType) => void;
};

export default function Education({
  onAddedChange,
  theData,
  onEducationChange,
}: EducationProps) {
  const [education, setEducation] = useState<EducationType>(theData);
  // Remove local empty init, use SWR sync
  const [added, setAdded] = useState(false);
  const [filteredEducation, setFilteredEducation] = useState<any>({});
  const [status, setStatus] = useState(false);
  const [required, setRequired] = useState(false);
  const [cvId, setCvId] = useState<number>(0);
  const [personalId, setPersonalId] = useState<number>(0);
  const [loading, setLoading] = useState(false);

  // SWR
  const { cvData, mutate } = useCvData(cvId, personalId);
  const [educations, setEducations] = useState<any[]>([]);

  // Sync SWR data to local state for Drag & Drop support
  useEffect(() => {
    if (cvData?.educations) {
      setEducations(cvData.educations);
    }
  }, [cvData]);

  const sensors = useSensors(useSensor(PointerSensor));

  const handleDragEnd = async (event: any) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = educations.findIndex((item: any) => item.id === active.id);
    const newIndex = educations.findIndex((item: any) => item.id === over.id);

    const newOrder = [...educations];
    const [movedItem] = newOrder.splice(oldIndex, 1);
    newOrder.splice(newIndex, 0, movedItem);

    const updatedOrder = newOrder.map((item: any, index: any) => ({
      ...item,
      order_index: index + 1,
    }));

    setEducations(updatedOrder);
    // Optimistic SWR
    if (cvData) {
      mutate({ ...cvData, educations: updatedOrder }, false);
    }

    try {
      await editEducationDragable(updatedOrder);
      mutate();
    } catch (error) {
      console.error("Failed to update order", error);
      mutate();
    }
  };

  useEffect(() => {
    const cvIdString = localStorage.getItem("cv_id");
    if (cvIdString) setCvId(parseInt(cvIdString));

    const pIdString = localStorage.getItem("personal_id");
    if (pIdString) setPersonalId(parseInt(pIdString));
  }, []);

  useEffect(() => {
    if (theData) {
      setEducation(theData);
    }
  }, [theData]);

  const handleChange = (field: string, value: string) => {
    if (!Object.keys(education).includes(field)) return;
    const updatedEducation = {
      ...education,
      [field]: field.includes("date") ? new Date(value) : value,
    };
    setEducation(updatedEducation);
    onEducationChange(updatedEducation);
  };

  const addingEducation = () => {
    setAdded(!added);
    const newAdd = !added;
    onAddedChange(newAdd);
    const updatedEducation = {
      ...theData,
      school_name: "",
      major: "",
      ipk: "",
      education_type: "",
      school_address: "",
    };
    setEducation(updatedEducation);
    onEducationChange(updatedEducation);
  };

  const addNewEducation = async () => {
    setLoading(true);
    let filteredEducation;
    if (
      education?.education_type === "sd" ||
      education?.education_type === "smp"
    ) {
      filteredEducation = Object.fromEntries(
        Object.entries(education).filter(
          ([key, value]) =>
            key !== "major" &&
            key !== "ipk" &&
            key !== "school_address" &&
            value === ""
        )
      );
    } else if (education?.education_type === "sma") {
      filteredEducation = Object.fromEntries(
        Object.entries(education).filter(
          ([key, value]) =>
            key !== "ipk" && key !== "school_address" && value === ""
        )
      );
    } else {
      filteredEducation = Object.fromEntries(
        Object.entries(education).filter(
          ([key, value]) => value === "" && key !== "school_address"
        )
      );
    }

    setFilteredEducation(filteredEducation);

    const hasMissingFields = Object.keys(filteredEducation).length > 0;
    try {
      if (!hasMissingFields) {
        const res = await addEducation({ ...education, cv_id: cvId });

        // OPTIMIZED: Update SWR cache manually by appending
        if (res?.data?.data && cvData) {
          const newEdu = res.data.data;
          const currentEdus = cvData.educations || [];
          await mutate({ ...cvData, educations: [...currentEdus, newEdu] }, false);
        } else {
          await mutate();
        }

        setAdded(!added);
        const newAdd = !added;
        onAddedChange(newAdd);
        // setEducations(res?.data.educations);

        const updatedEducation = {
          ...theData,
          school_name: "",
          major: "",
          ipk: "",
          education_type: "",
          school_address: "",
        };
        setEducation(updatedEducation);
        onEducationChange(updatedEducation);
        setStatus(true);
      } else {
        if (Object.keys(filteredEducation).length >= 5) {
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
    const currentList = [...educations];
    const newList = currentList.filter(e => e.id !== id);
    setEducations(newList);

    // 2. Sync SWR cache
    if (cvData) {
      mutate({ ...cvData, educations: newList }, false);
    }

    try {
      const data = { id, cv };
      await deleteEducation(data);
      // SUCCESS: Optimistic update is final.
    } catch (error) {
      console.error("Delete failed", error);
      mutate();
    }
  };

  const handleFieldSave = async (updated: any) => {
    try {
      const res = await editEdu(updated);
      await mutate();
      // setEducations(res?.data.updatedData || []);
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

  // Removed manual getEducations effect
  // useEffect(() => { ... }, []);

  useEffect(() => {
    if (status) {
      const timer = setTimeout(() => {
        setStatus(false);
      }, 800);

      return () => clearTimeout(timer);
    }
  }, [status]);

  return (
    <div className="space-y-[1rem]">
      <SuccessAdd success={status}>Pendidikan Berhasil Ditambahkan</SuccessAdd>
      <h1 className="font-bold md:text-[1.5rem] w-full md:text-left text-center">
        Riwayat Pendidikan
      </h1>
      <button
        onClick={addingEducation}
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
          items={educations.map((item: any) => item.id)}
          strategy={verticalListSortingStrategy}
        >
          {educations?.map((item: any, key: any) => (
            <SortableItemEducation
              key={item.id}
              item={item}
              index={key}
              editEduName={handleFieldSave}
              deleteOnList={deleteOnList}
            />
          ))}
        </SortableContext>
      </DndContext>
      <div className={`${added ? "" : "hidden"}`}>
        <div className="py-[2rem] md:text-[.9rem] text-[.7rem] space-y-[1rem]">
          <div className="space-y-[.5rem]">
            <Label name="Pilih Jenjang" />
            <DropDown
              name="education_type"
              options={[
                { label: "Pilih", value: "" },
                { label: "SD", value: "sd" },
                { label: "SMP", value: "smp" },
                { label: "SMA", value: "sma" },
                { label: "UNIVERSITAS", value: "universitas" },
              ]}
              onChange={handleChange}
            />
          </div>
          <div className="space-y-[.5rem]">
            <Label name="Nama Sekolah/Universitas" />
            <InputField
              placeHolder="nama sekolah/universitas"
              name="school_name"
              onChange={handleChange}
              value={education.school_name}
            />
          </div>
          {(education.education_type === "sma" ||
            education.education_type === "universitas") && (
              <div className="space-y-[.5rem]">
                <Label name="Jurusan" />
                <InputField
                  placeHolder="Pendidikan Kewarga Negaraan ..."
                  name="major"
                  onChange={handleChange}
                  value={education.major}
                />
              </div>
            )}
          {education.education_type === "universitas" && (
            <div className="space-y-[.5rem]">
              <Label name="Ipk/Nilai" />
              <InputField
                placeHolder="3.80/4.00"
                name="ipk"
                onChange={handleChange}
                value={education.ipk}
              />
            </div>
          )}
          <div className="space-y-[.5rem]">
            <Label name="Alamat Sekolah/Universitas" optional />
            <InputField
              placeHolder="Jl. Pendidikan No. 1..."
              name="school_address"
              onChange={handleChange}
              value={education.school_address}
            />
          </div>
          <div className="space-y-[.5rem]">
            <Label name="Tanggal Mulai" />
            <InputDate name="start_date" onChange={handleChange} />
          </div>
          <div className="space-y-[.5rem]">
            <Label name="Tanggal Selesai" />
            <InputDate name="end_date" onChange={handleChange} />
          </div>
          <Button
            onClick={addNewEducation}
            loading={loading}
            className="bg-secondary"
          >
            Tambah
          </Button>
        </div>
      </div>
    </div>
  );
}
