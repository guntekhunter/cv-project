"use client";
import React, { useEffect, useState } from "react";
import InputField from "../input/InputField";
import InputPhoto from "../input/InputPhoto";
import Label from "../input/Label";
import TextArea from "../input/TextArea";
import Required from "../error/Required";
import { deleteImage } from "@/app/fetch/delete/fetch";
import { editPersonalData, editSubscription } from "@/app/fetch/edit/fetch";
import Image from "next/image";
import {
  generateSummary,
  getSubscription,
  getSubscriptionLimit,
} from "@/app/fetch/get/fetch";
import getCookie from "@/app/function/GetCookies";
import ModalSubscriptionUpgrade from "../modal/ModalSubscriptionUpgrade";
import LoginModal from "../modal/LoginModal";

type BiodataType = {
  id?: number;
  address: string;
  professional_summary: string;
  photo: string;
  name: string;
  cv_id: number;
  myemail: string;
  no_hp: number;
};

type FilteredBiodataType = {
  link: string;
  portfolio: string;
  address: string;
  professional_summary: string;
  photo: string;
  name: string;
  myemail: string;
  no_hp: number;
  cv_id: number;
};

type BiodataProps = {
  theData: BiodataType;
  onBiodataChange: (updatedBiodata: BiodataType) => void;
  filtered: FilteredBiodataType;
  languange: string;
  type?: number;
};

export default function Biodata({
  theData,
  onBiodataChange,
  filtered,
  languange,
  type,
}: BiodataProps) {
  const [biodata, setBiodata] = useState<BiodataType>(theData);
  const [image, setImage] = useState("");
  const [loadingImage, setLoadingImage] = useState(false);
  const [internetDisconnected, setInternetDisconnected] = useState(false);
  const [summary, setSummary] = useState(""); // text shown as streaming
  const [isGenerating, setIsGenerating] = useState(false);
  const [loadingGenerate, setLoadingGenerate] = useState(false);
  const [token, setToken] = useState("");
  const [modalIsOpen, setModalIsOpen] = useState(false);
  const [userId, setUserId] = useState<number | null>(null);

  const cancelImage = async () => {
    const url = biodata.photo;
    console.log(url, "url gambarnya");

    const afterUpload = url.split("/upload/")[1];
    const parts = afterUpload.split("/");

    // cek apakah ada "v123456" di depan
    const versionIsPresent = parts[0].startsWith("v");
    const cleanParts = versionIsPresent ? parts.slice(1) : parts;

    const filenameWithExt = cleanParts.pop() || "";
    const filename = filenameWithExt.split(".")[0];
    const folder = cleanParts.join("/");

    const publicId = folder ? `${folder}/${filename}` : filename;
    console.log("publicId final >>>", publicId);

    if (biodata.id) {
      await deleteImage({
        public_id: publicId,
        id: biodata.id,
      });
    }

    await editPersonalData({
      id: biodata.id!,
      photo: "",
    });

    setImage("");
  };

  useEffect(() => {
    const storedToken = localStorage.getItem("token");
    const storedUser = localStorage.getItem("user");

    if (storedToken) setToken(storedToken);

    if (storedUser) {
      try {
        const userObj = JSON.parse(storedUser);
        console.log("objnya", userObj);
        setUserId(userObj || null);
      } catch (e) {
        console.error("Invalid user data in localStorage:", e);
      }
    }
  }, []);

  useEffect(() => {
    if (theData) {
      setBiodata(theData);
      setImage(theData.photo);
    }
  }, [theData]);

  useEffect(() => {
    return () => {
      if (image) URL.revokeObjectURL(image);
    };
  }, [image]);

  const handleChange = async (field: string, value: string) => {
    if (!Object.keys(biodata).includes(field)) return; // Mencegah field yang tidak valid
    // Check if the field is empty and set error
    const updatedBiodata = { ...biodata, [field]: value };
    setBiodata(updatedBiodata);
    onBiodataChange(updatedBiodata);
  };

  useEffect(() => {
    const tokenCookes = getCookie("token");
    if (tokenCookes) {
      setToken(tokenCookes);
    }
  });

  const handleGenerateSummary = async () => {
    const res = await getSubscriptionLimit({ user_id: userId });
    if (!token) {
      // localStorage.setItem("is_scor", "true");
      localStorage.setItem("is_generated", "true");
      await new Promise((r) => setTimeout(r, 0)); // flush event loop
      setModalIsOpen(true);
    } else {
      if (res?.data.limits.score_limit.needUpgrade) {
        setModalIsOpen(true);
        return;
      }

      setLoadingGenerate(true);
      const personal = biodata.professional_summary;
      const requirenment = localStorage.getItem("requirenment") || "";
      const receivedChunks: string[] = [];
      const totalExpectedChunks = 1000;

      // Assuming biodata is a state
      setBiodata((prev) => ({ ...prev, professional_summary: "" }));

      const fullResponse = await generateSummary(
        personal,
        requirenment,
        languange,
        (chunk: any) => {
          console.log("Streaming chunk:", chunk);
          receivedChunks.push(chunk);

          // Update biodata.professional_summary in real-time like ChatGPT typing
          setBiodata((prev) => ({
            ...prev,
            professional_summary: (prev.professional_summary || "") + chunk,
          }));

          // progress calculation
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
      // When finished, ensure the final summary is stored
      setBiodata((prev) => ({
        ...prev,
        professional_summary: receivedChunks.join(""),
      }));
      setLoadingGenerate(false);
    }
  };

  return (
    <div className="space-y-[1rem]">
      {modalIsOpen && <LoginModal />}
      <h1 className="font-bold md:text-[1.5rem] text-[1rem]">Isi Biodata</h1>
      <div className="md:py-[2rem] md:text-[.9rem] text-[.6rem] space-y-[1rem]">
        {type !== 2 && (
          <div className="space-y-[.5rem]">
            <Label name="Foto" />
            {image ? (
              <div>
                <button
                  className="w-[1rem] transition-transform duration-300 hover:scale-110"
                  onClick={cancelImage}
                >
                  <img src="/close.png" alt="" className="w-1rem" />
                </button>
                <img
                  src={image}
                  alt="Uploaded preview"
                  className="md:w-64 md:h-64 w-full h-50 object-cover rounded-lg"
                />
              </div>
            ) : (
              <>
                {!loadingImage ? (
                  <InputPhoto
                    name="photo"
                    onChange={handleChange}
                    id={biodata.id ?? 0}
                    setLoadingImage={setLoadingImage}
                    setInternetDisconnected={setInternetDisconnected}
                  />
                ) : (
                  <div className="md:w-[30%] md:h-[10rem] w-full h-[10rem] rounded-[1rem] border-[1px] flex items-center justify-center relative">
                    <div className="w-8 h-8 border-4 border-t-transparent border-secondary rounded-full animate-spin"></div>
                  </div>
                )}
              </>
            )}
            <Required
              required="Periksa koneksi internet!!"
              className={`${!internetDisconnected ? "hidden" : ""}`}
            />
            <Required
              required="masukkan foto dulu"
              className={`${filtered.photo === undefined ? "hidden" : ""}`}
            />
          </div>
        )}
        <div className="space-y-[.5rem]">
          <Label name="Nama" />
          <InputField
            placeHolder="Burhan ..."
            name="name"
            value={biodata.name ?? ""}
            onChange={handleChange}
          />
          <Required
            required="masukkan nama dulu"
            className={`${filtered.name === undefined ? "hidden" : ""}`}
          />
        </div>
        <div className="space-y-[.5rem]">
          <Label name="Email" />
          <InputField
            placeHolder="burhan@gmail.com"
            name="myemail"
            value={biodata.myemail ?? ""}
            onChange={handleChange}
          />
          <Required
            required="masukkan email dulu"
            className={`${filtered.myemail === undefined ? "hidden" : ""}`}
          />
        </div>
        <div className="space-y-[.5rem]">
          <Label name="No Hp" />
          <InputField
            placeHolder="085241944648"
            name="no_hp"
            value={biodata.no_hp?.toString() ?? ""}
            onChange={handleChange}
          />

          <Required
            required="masukkan no_hp"
            className={`${filtered.myemail === undefined ? "hidden" : ""}`}
          />
        </div>
        <div className="space-y-[.5rem]">
          <Label name="Alamat" />
          <InputField
            placeHolder="Jl. jalan kepasar malam ..."
            name="address"
            value={biodata.address ?? ""}
            onChange={handleChange}
          />
          <Required
            required="Professional summary"
            className={`${filtered.address === undefined ? "hidden" : ""}`}
          />
        </div>
        <div className="space-y-[.5rem]">
          <div className="flex justify-between">
            <div className="flex items-center">
              <Label name="Deskripsi Diri *" />
            </div>
            <div
              className="cursor-pointer group relative flex items-center w-8 h-8 rounded-full border border-gray-200 transition-all duration-300 ease-in-out hover:w-40 overflow-hidden"
              onClick={handleGenerateSummary}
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
          <TextArea
            name="professional_summary"
            value={biodata.professional_summary ?? ""}
            onChange={handleChange}
          />
          <Required
            required="Professional summary"
            className={`${
              filtered.professional_summary === undefined ? "hidden" : ""
            }`}
          />
        </div>
      </div>
    </div>
  );
}
