"use client";
import React, { useEffect, useState } from "react";
import InputField from "../input/InputField";
import Label from "../input/Label";
import DropDown from "../input/DropDown";
import {
  closestCenter,
  DndContext,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import { editSocialMediaDragable } from "@/app/fetch/edit/fetch";
import { addSocialMedia } from "@/app/fetch/add/fetch";
import { deleteSocialMedia } from "@/app/fetch/delete/fetch";
// getSocialMedias removed
import {
  SortableContext,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import SortableItemSocialMedia from "./sortable/SortableItemSocialMedia";
import Button from "../buttons/Button";
import SuccessAdd from "../modal/SuccessAdd";
import { useCvData } from "@/hook/useCvData";

type SocialMediaType = {
  name: string;
  link_or_number: string;
  personal_data_id: number;
};

type SocialMediaProps = {
  onAddedChange: (val: boolean) => void;
  theData: SocialMediaType;
  adding: boolean;
  onSocialMediaChange: (updatedSocialMedia: SocialMediaType) => void;
};

export default function SocialMedia({
  onAddedChange,
  theData,
  onSocialMediaChange,
}: SocialMediaProps) {
  const [socialMedia, setSocialMedia] = useState<SocialMediaType>(theData);
  const [added, setAdded] = useState(false);
  const [status, setStatus] = useState(false);
  const [required, setRequired] = useState(false);
  const [userId, setUserId] = useState<number>();
  const [cvId, setCvId] = useState<number>(0); // needed for hook
  const [loading, setLoading] = useState(false);

  // SWR Hook
  const { cvData, mutate } = useCvData(cvId, userId || 0);
  const [socialMedias, setSocialMedias] = useState<any[]>([]);

  // Sync SWR data to local state for Drag & Drop
  useEffect(() => {
    if (cvData?.socialMedias) {
      setSocialMedias(cvData.socialMedias);
    }
  }, [cvData]);

  const sensors = useSensors(useSensor(PointerSensor));

  const handleDragEnd = async (event: any) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = socialMedias.findIndex(
      (item: any) => item.id === active.id
    );
    const newIndex = socialMedias.findIndex((item: any) => item.id === over.id);

    const newOrder = [...socialMedias];
    const [movedItem] = newOrder.splice(oldIndex, 1);
    newOrder.splice(newIndex, 0, movedItem);

    const updatedOrder = newOrder.map((item: any, index: any) => ({
      ...item,
      order_index: index + 1,
    }));

    setSocialMedias(updatedOrder);
    // Optimistic Update order in cache
    if (cvData) {
      mutate({ ...cvData, socialMedias: updatedOrder }, false);
    }

    try {
      await editSocialMediaDragable(updatedOrder);
      mutate();
    } catch (error) {
      console.error("Failed to update order", error);
      mutate();
    }
  };

  useEffect(() => {
    if (typeof window !== "undefined") {
      const storedId = localStorage.getItem("personal_id");
      if (storedId) setUserId(parseInt(storedId));

      const storedCvId = localStorage.getItem("cv_id");
      if (storedCvId) setCvId(parseInt(storedCvId));
    }
  }, []);

  useEffect(() => {
    if (theData) {
      setSocialMedia(theData);
    }
  }, [theData]);

  const handleChange = (field: string, value: string) => {
    if (!Object.keys(socialMedia).includes(field)) return;
    const updatedSocialMedia = { ...socialMedia, [field]: value };
    setSocialMedia(updatedSocialMedia);
    onSocialMediaChange(updatedSocialMedia);
  };

  const addingMediaSocial = () => {
    setAdded(!added);
    const newAdd = !added;
    onAddedChange(newAdd);
    const updatedSocialMedia = {
      ...theData,
      name: "",
      link_or_number: "",
    };
    setSocialMedia(updatedSocialMedia);
    onSocialMediaChange(updatedSocialMedia);
  };

  const addNewSocialMedia = async () => {
    setLoading(true);
    // Filter out unwanted keys like 'major'/'ipk' if they exist in state but not social types
    const filteredSocialMedia = Object.fromEntries(
      Object.entries(socialMedia).filter(
        ([key, value]) => key !== "major" && key !== "ipk" && value === ""
      )
    );

    const hasMissingFields = Object.keys(filteredSocialMedia).length > 0;

    try {
      if (!hasMissingFields) {
        const res = await addSocialMedia(socialMedia, userId);

        // OPTIMIZED: Update SWR cache manually by appending
        if (res?.data?.data && cvData) {
          const newSocial = res.data.data;
          const currentList = cvData.socialMedias || [];
          // If it was an update (id exists) we replace, if new we push.
          // API logic handles upsert, but typically returns the new/updated item.
          // Check if item with same ID exists in list
          const index = currentList.findIndex((i: any) => i.id === newSocial.id);
          let newList;
          if (index !== -1) {
            // update existing
            newList = [...currentList];
            newList[index] = newSocial;
          } else {
            // add new
            newList = [...currentList, newSocial];
          }
          await mutate({ ...cvData, socialMedias: newList }, false);
        } else {
          // Fallback
          await mutate();
        }


        setAdded(!added);
        const newAdd = !added;
        onAddedChange(newAdd);

        // setSocialMedias(...) removed, handled by SWR

        const updatedSocialMedias = {
          ...theData,
          name: "",
          link_or_number: "",
        };
        setSocialMedia(updatedSocialMedias);
        onSocialMediaChange(updatedSocialMedias);
        setStatus(true);
      } else {
        if (Object.keys(filteredSocialMedia).length >= 3) {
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
    const currentList = [...socialMedias];
    const newList = currentList.filter(e => e.id !== id);
    setSocialMedias(newList);

    // 2. Sync SWR cache
    if (cvData) {
      mutate({ ...cvData, socialMedias: newList }, false);
    }

    try {
      const data = {
        id,
        cv,
        personalId: userId,
      };
      await deleteSocialMedia(data);
      // SUCCESS: Optimistic update is final. No mutate.
    } catch (error) {
      console.error("Delete failed", error);
      mutate();
    }
  };

  useEffect(() => {
    const timeout = setTimeout(() => {
      setRequired(false);
    }, 800);
    return () => clearTimeout(timeout);
  }, [required]);

  // Removed manual fetch
  // useEffect(() => { ... }, []);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      e.preventDefault();
      addNewSocialMedia();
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
    <div className="space-y-[1rem]">
      <SuccessAdd success={status}>Social Media Berhasil Ditambah</SuccessAdd>
      <h1 className="font-bold md:text-[1.5rem] w-full text-center md:text-left">
        Isi Sosial Media
      </h1>
      <div className={`${added ? "" : "hidden"}`}>
        <div className="py-[2rem] md:text-[.9rem] text-[.7rem] space-y-[1rem]">
          <div className="space-y-[.5rem]">
            <Label name="Nama Media Sosial" />
            <DropDown
              name="name"
              options={[
                { label: "Pilih", value: "pilih" },
                { label: "LinkedIn", value: "linkedin" },
                { label: "Instagram", value: "instagram" },
                { label: "Facebook", value: "facebook" },
                { label: "Tiktok", value: "tiktok" },
                { label: "Youtube", value: "youtube" },
                { label: "X", value: "x" },
                { label: "Website", value: "website" },
              ]}
              onChange={handleChange}
            />
          </div>
          <div className="space-y-[.5rem]">
            <Label name="Link Atau Akun" />
            <InputField
              placeHolder="@agung_guntek"
              name="link_or_number"
              onChange={handleChange}
              value={socialMedia?.link_or_number}
              onKeyDown={handleKeyDown}
            />
          </div>
          <Button
            onClick={addNewSocialMedia}
            loading={loading}
            className="bg-secondary"
          >
            Tambah
          </Button>
        </div>
      </div>
      <button
        onClick={addingMediaSocial}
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
          items={socialMedias.map((item: any) => item.id)}
          strategy={verticalListSortingStrategy}
        >
          {socialMedias?.map((item: any, key: any) => (
            <SortableItemSocialMedia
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
