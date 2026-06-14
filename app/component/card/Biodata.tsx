"use client";
import React, { useEffect, useState, useRef } from "react";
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
  position?: string;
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
  position?: string;
};

type BiodataProps = {
  theData: BiodataType;
  onBiodataChange: (updatedBiodata: BiodataType) => void;
  filtered: FilteredBiodataType;
  languange: string;
  type?: number;
};

export default function Biodata({
  theData: biodata,
  onBiodataChange,
  filtered,
  languange,
  type,
}: BiodataProps) {
  const [loadingImage, setLoadingImage] = useState(false);
  const [internetDisconnected, setInternetDisconnected] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [loadingGenerate, setLoadingGenerate] = useState(false);
  const [token, setToken] = useState("");
  const [modalIsOpen, setModalIsOpen] = useState(false);
  const [modalSubscriptionUpgrade, setModalSubscriptionUpgrade] = useState(false);
  const [userId, setUserId] = useState<number | null>(null);

  const dataRef = useRef(biodata);

  useEffect(() => {
    dataRef.current = biodata;
  }, [biodata]);

  const cancelImage = async () => {
    const url = biodata.photo;
    if (!url) return;

    const afterUpload = url.split("/upload/")[1];
    if (!afterUpload) return; // Safety check
    const parts = afterUpload.split("/");

    // cek apakah ada "v123456" di depan
    const versionIsPresent = parts[0].startsWith("v");
    const cleanParts = versionIsPresent ? parts.slice(1) : parts;

    const filenameWithExt = cleanParts.pop() || "";
    const filename = filenameWithExt.split(".")[0];
    const folder = cleanParts.join("/");

    const publicId = folder ? `${folder}/${filename}` : filename;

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

    onBiodataChange({ ...biodata, photo: "" });
  };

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

  useEffect(() => {
    const tokenCookes = getCookie("token");
    if (tokenCookes) {
      setToken(tokenCookes);
    }
  }); // Using default useEffect behavior? Should probably trigger on mount/cookies change. Leaving as is to minimize diff.

  const handleChange = async (field: string, value: string) => {
    if (!Object.keys(biodata).includes(field)) return;
    const updatedBiodata = { ...biodata, [field]: value };
    onBiodataChange(updatedBiodata);
  };

  const handleGenerateSummary = async () => {
    const res = await getSubscriptionLimit({ user_id: userId });
    if (!token) {
      localStorage.setItem("is_generated", "true");
      await new Promise((r) => setTimeout(r, 0));
      setModalIsOpen(true);
    } else {
      const isUnlimited =
        Number(res?.data?.subscription?.plan_id) === 3 ||
        Number(res?.data?.plan?.id) === 3;

      if (res?.data?.status && !isUnlimited && res.data.limits?.update_limit?.needUpgrade) {
        setModalSubscriptionUpgrade(true);
        return;
      }
      setLoadingGenerate(true);
      const personal = biodata.professional_summary;
      const requirenment = localStorage.getItem("requirenment") || "";
      const receivedChunks: string[] = [];

      onBiodataChange({ ...biodata, professional_summary: "" });

      await generateSummary(
        personal,
        requirenment,
        languange,
        (chunk: any) => {
          receivedChunks.push(chunk);

          const currentSummary = receivedChunks.join("");
          onBiodataChange({
            ...dataRef.current,
            professional_summary: currentSummary,
          });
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

      onBiodataChange({
        ...dataRef.current,
        professional_summary: receivedChunks.join(""),
      });
      setLoadingGenerate(false);
    }
  };

  return (
    <div className="space-y-[1rem]">
      {modalIsOpen && <LoginModal />}
      {modalSubscriptionUpgrade && (
        <ModalSubscriptionUpgrade setOpenModal={setModalSubscriptionUpgrade} />
      )}
      <h1 className="font-bold md:text-[1.5rem] text-[1rem]">Isi Biodata</h1>
      <div className="md:py-[2rem] md:text-[.9rem] text-[.6rem] space-y-[1rem]">
        {type !== 2 && (
          <div className="space-y-[.5rem]">
            <Label name="Foto" />
            {biodata.photo ? (
              <div className="relative group w-40 h-40 md:w-56 md:h-56">
                <button
                  type="button"
                  className="absolute top-2 right-2 bg-red-500 hover:bg-red-600 text-white rounded-full p-2 shadow-lg transition-all duration-300 z-10 hover:scale-110 flex items-center justify-center"
                  onClick={cancelImage}
                  title="Hapus Foto"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    strokeWidth={2.5}
                    stroke="currentColor"
                    className="w-3.5 h-3.5"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                </button>
                <img
                  src={biodata.photo}
                  alt="Uploaded preview"
                  className="w-full h-full object-cover rounded-2xl shadow-md border border-gray-100 group-hover:shadow-lg transition-all duration-300"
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
                  <div className="md:w-[35%] md:h-[12rem] w-full h-[10rem] rounded-[1rem] border-2 border-dashed border-gray-200 flex flex-col items-center justify-center relative bg-gray-50/30">
                    <div className="flex flex-col items-center gap-3">
                      <div className="w-10 h-10 border-4 border-t-transparent border-secondary rounded-full animate-spin"></div>
                      <p className="text-xs text-gray-500 font-medium">Mengunggah & Memproses...</p>
                    </div>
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
          <Label name="Posisi" />
          <InputField
            placeHolder="Posisi yang dituju ..."
            name="position"
            value={biodata.position ?? ""}
            onChange={handleChange}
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
            className={`${filtered.professional_summary === undefined ? "hidden" : ""
              }`}
          />
        </div>
      </div>
    </div>
  );
}
