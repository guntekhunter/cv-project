"use client";
import React, { useEffect, useState } from "react";
import InputField from "../input/InputField";
import Label from "../input/Label";
import DropDown from "../input/DropDown";
import Button from "../buttons/Button";
import { addOther } from "@/app/fetch/add/fetch";
import { deleteOther } from "@/app/fetch/delete/fetch";
import LitleCard from "./cardLoops/LitleCard";
import DatePickerYear from "../input/DatePickerYear";
import Required from "../error/Required";
import SuccessAdd from "../modal/SuccessAdd";
import { useCvData } from "@/hook/useCvData";

type OtherType = {
  type: string;
  name: string;
  year: string;
  cv_id: number;
  profider: string;
};

type OtherProps = {
  theData: OtherType;
  onOtherChange: (updatedOtherMedia: OtherType) => void;
  onAddedChange: (val: boolean) => void;
  // We allow passing IDs optionally, but we'll try to get them from storage/hook if missing
  cvId?: number;
};

export default function Other({
  theData,
  onOtherChange,
  onAddedChange,
}: OtherProps) {
  const [other, setOther] = useState<OtherType>(theData);
  // Remove local 'others' state, strictly use SWR data
  const [filteredOther, setFilteredOther] = useState<any>({});
  const [added, setAdded] = useState(false);
  const [status, setStatus] = useState(false);
  const [required, setRequired] = useState(false);

  // IDs state
  const [cvId, setCvId] = useState<number>(0);
  const [personalId, setPersonalId] = useState<number>(0);

  const [loading, setLoading] = useState(false);

  // --- SWR Integration ---
  // We need both IDs to fetch using the shared hook
  const { cvData, mutate } = useCvData(cvId, personalId);
  const others = cvData?.others || [];

  useEffect(() => {
    if (typeof window !== "undefined") {
      const cvIdString = localStorage.getItem("cv_id");
      const parsedCvId = cvIdString !== null ? parseInt(cvIdString) : 0;
      setCvId(parsedCvId);

      const pIdString = localStorage.getItem("personal_id");
      const parsedPId = pIdString !== null ? parseInt(pIdString) : 0;
      setPersonalId(parsedPId);
    }
  }, []);

  useEffect(() => {
    if (theData) {
      setOther(theData);
    }
  }, [theData]);

  const handleChange = (field: string, value: string) => {
    if (!Object.keys(other).includes(field)) return;
    const updatedOther = { ...other, [field]: value };
    setOther(updatedOther);
    onOtherChange(updatedOther);
  };

  useEffect(() => {
    onAddedChange(added);
  }, [added, onAddedChange]);

  const addNewOther = async () => {
    setLoading(true);

    const requiredFields = ["name"];
    if (other.type === "certificate") {
      requiredFields.push("profider");
    }

    const filteredOther = Object.fromEntries(
      Object.entries(other).filter(
        ([key, value]) =>
          requiredFields.includes(key) && String(value).trim() === ""
      )
    );

    setFilteredOther(filteredOther);
    const hasMissingFields = Object.keys(filteredOther).length > 0;

    try {
      if (!hasMissingFields) {
        const payload = { ...other, cv_id: cvId };

        const res = await addOther(payload);

        if (res?.data?.data && cvData) {
          // OPTIMIZED: Update cache manually by appending single item
          const newOther = res.data.data;
          const currentOthers = cvData.others || [];
          await mutate({ ...cvData, others: [...currentOthers, newOther] }, false);
        } else {
          await mutate(); // Fallback
        }

        setAdded((prev) => !prev);

        const updatedOther: OtherType = {
          ...other,
          name: "",
          profider: "",
        };
        setOther(updatedOther);
        onOtherChange(updatedOther);

        setStatus(true);
      } else {
        setStatus(false);
        setRequired(true);
      }
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };


  // --- Optimistic Delete ---
  const deleteOnList = async (id: number, cv_id: number) => {
    // Immediate UI update attempt
    const currentOthers = [...others];
    const newOthers = currentOthers.filter((item: any) => item.id !== id);

    // 1. Optimistic update: Update SWR cache locally immediately
    // We construct the new data shape. Assuming cvData structure.
    if (cvData) {
      mutate({ ...cvData, others: newOthers }, false);
    }

    try {
      const data = { id, cv_id: cv_id };
      await deleteOther(data);
      // SUCCESS: Optimistic update is final.
    } catch (error) {
      console.error("Delete failed", error);
      // Rollback if needed
      mutate();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      e.preventDefault();
      addNewOther();
    }
  };

  useEffect(() => {
    if (status) {
      const timer = setTimeout(() => {
        setStatus(false);
      }, 800);
      return () => clearTimeout(timer);
    }
  }, [status]);

  return (
    <div className="md:space-y-[1rem]">
      <SuccessAdd success={status}>
        Keahlian/sertifikat Berhasil Ditambah
      </SuccessAdd>
      <h1 className="font-bold md:text-[1.5rem] w-full text-center md:text-left">
        Isi Keahlian/Sertifikat
      </h1>
      <div className="flex flex-wrap gap-2">
        {/* Render from SWR data */}
        {others?.map((item: any, index: any) => (
          <LitleCard
            key={index}
            index={item.id}
            deleteOnList={deleteOnList}
            name={item.name}
            cv_id={item.cv_id}
          />
        ))}
      </div>
      <div className="py-[2rem] md:text-[.9rem] text-[.7rem] space-y-[1rem]">
        <div className="space-y-[.5rem]">
          <Label name="Skill/Hobi/Sertifikat" />
          <DropDown
            name="type"
            options={[
              { label: "pilih type", value: "pilih" },
              { label: "Hard Skills", value: "hard_skils" },
              { label: "Soft Skills", value: "soft_skils" },
              { label: "Sertifikat", value: "certificate" },
              { label: "Hobi", value: "hoby" },
            ]}
            onChange={handleChange}
          />
        </div>
        <>
          {other.type !== "hoby" && other.type !== "soft_skils" && (
            <div className="space-y-[.5rem]">
              <Label name="Tahun" />
              <DatePickerYear name="year" onChange={handleChange} />
            </div>
          )}
        </>

        {other.type === "certificate" && (
          <div className="space-y-[.5rem]">
            <Label name="Instansi" />
            <InputField
              placeHolder=" kemendikbud ..."
              name="profider"
              onChange={handleChange}
              value={other.profider}
              onKeyDown={handleKeyDown}
            />
          </div>
        )}
        <div className="space-y-[.5rem]">
          <Label name="Nama Skill" />
          <InputField
            placeHolder="canva, word, excel ..."
            name="name"
            onChange={handleChange}
            value={other.name}
            onKeyDown={handleKeyDown}
          />
          <Required
            required="masukkan Nama Skill/Sertifikat"
            className={`${filteredOther.name === undefined ? "hidden" : ""}`}
          />
        </div>

        <Button
          onClick={addNewOther}
          loading={loading}
          className="bg-secondary "
        >
          Tambah
        </Button>
      </div>
    </div>
  );
}
