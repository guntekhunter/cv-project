"use client";

import { editPersonalData } from "@/app/fetch/edit/fetch";
import React, { useState, useCallback, useRef } from "react";
import Cropper from "react-easy-crop";
import { getCroppedImg } from "@/app/utils/cropImage";

interface InputPhotoProps {
  name: string;
  onChange: (field: string, value: string) => void;
  id: number;
  setLoadingImage: (val: boolean) => void;
  setInternetDisconnected: (val: boolean) => void;
}

export default function InputPhoto({
  name,
  onChange,
  id,
  setLoadingImage,
  setInternetDisconnected,
}: InputPhotoProps) {
  const [imageSrc, setImageSrc] = useState<string | null>(null);
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState<{
    x: number;
    y: number;
    width: number;
    height: number;
  } | null>(null);
  const [showCropper, setShowCropper] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Inline preview state — shown after crop, while uploading in background
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  const onCropComplete = useCallback(
    (
      croppedArea: any,
      croppedAreaPixels: { x: number; y: number; width: number; height: number }
    ) => {
      setCroppedAreaPixels(croppedAreaPixels);
    },
    []
  );

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.addEventListener("load", () => {
        setImageSrc(reader.result as string);
        setShowCropper(true);
        setZoom(1);
        setCrop({ x: 0, y: 0 });
      });
      reader.readAsDataURL(file);
    }
  };

  // Save crop → close modal → show preview inline → upload in background
  const handleSaveAndUpload = async () => {
    if (!imageSrc || !croppedAreaPixels) return;

    try {
      // 1. Generate the cropped blob + preview URL
      const blob = await getCroppedImg(imageSrc, croppedAreaPixels, 500, 500);
      const objectUrl = URL.createObjectURL(blob);

      // 2. Immediately close modal and show preview inline
      setPreviewUrl(objectUrl);
      setShowCropper(false);
      setImageSrc(null);
      setIsUploading(true);
      setLoadingImage(true);

      // 3. Upload to Cloudinary in background
      const formData = new FormData();
      formData.append("file", blob, "profile_photo.jpg");
      formData.append("upload_preset", "pevesindo");
      formData.append("folder", "cv-app");
      formData.append("cloud_name", "unm");

      const response = await fetch(
        "https://api.cloudinary.com/v1_1/unm/upload",
        {
          method: "POST",
          body: formData,
        }
      );

      if (!response.ok) {
        throw new Error("Failed to upload image to Cloudinary");
      }

      const result = await response.json();
      const data = { id, photo: result.secure_url };

      await editPersonalData(data);
      onChange(name, result.secure_url);

      // Clean up blob URL
      URL.revokeObjectURL(objectUrl);
      setPreviewUrl(null);
    } catch (error) {
      console.error("Upload failed:", error);
      if (!navigator.onLine) {
        setInternetDisconnected(true);
      }
      // On error, clear preview so user can try again
      if (previewUrl) URL.revokeObjectURL(previewUrl);
      setPreviewUrl(null);
    } finally {
      setIsUploading(false);
      setLoadingImage(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const handleCancelCrop = () => {
    setShowCropper(false);
    setImageSrc(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleRemovePreview = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  // If we have a cropped preview, show it inline instead of the upload box
  if (previewUrl) {
    return (
      <div className="relative group w-40 h-40 md:w-56 md:h-56">
        <img
          src={previewUrl}
          alt="Cropped preview"
          className="w-full h-full object-cover rounded-2xl shadow-md border border-gray-100 group-hover:shadow-lg transition-all duration-300"
        />
        {/* Uploading overlay */}
        {isUploading && (
          <div className="absolute inset-0 bg-black/40 rounded-2xl flex flex-col items-center justify-center gap-2">
            <div className="w-8 h-8 border-3 border-t-transparent border-white rounded-full animate-spin"></div>
            <p className="text-white text-xs font-medium">Mengunggah...</p>
          </div>
        )}
        {/* Remove button (only when not uploading) */}
        {!isUploading && (
          <button
            type="button"
            onClick={handleRemovePreview}
            className="absolute top-2 right-2 bg-red-500 hover:bg-red-600 text-white rounded-full p-1.5 shadow-lg transition-all duration-300 z-10 hover:scale-110 opacity-0 group-hover:opacity-100"
            title="Hapus & Ganti Foto"
          >
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-3.5 h-3.5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        )}
      </div>
    );
  }

  return (
    <>
      {/* Upload Box Selector */}
      <div className="md:w-[35%] md:h-[12rem] w-full h-[10rem] rounded-[1rem] border-2 border-dashed border-gray-300 hover:border-secondary transition-colors duration-300 flex flex-col items-center justify-center relative bg-gray-50/50 cursor-pointer overflow-hidden group">
        <input
          type="file"
          accept="image/*"
          ref={fileInputRef}
          className="absolute opacity-0 w-full h-full cursor-pointer z-10"
          onChange={handleFileChange}
        />
        <div className="flex flex-col items-center gap-3 text-center p-4">
          <div className="w-12 h-12 rounded-full bg-secondary/10 flex items-center justify-center text-secondary group-hover:scale-110 transition-transform duration-300">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={1.5}
              stroke="currentColor"
              className="w-6 h-6"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M6.827 6.175A2.31 2.31 0 0 1 5.186 7.23c-.38.054-.757.112-1.134.175C2.999 7.58 2.25 8.507 2.25 9.574V18a2.25 2.25 0 0 0 2.25 2.25h15A2.25 2.25 0 0 0 21.75 18V9.574c0-1.067-.75-1.994-1.802-2.169a47.865 47.865 0 0 0-1.134-.175 2.31 2.31 0 0 1-1.64-1.055l-.822-1.316a2.192 2.192 0 0 0-1.736-1.039 48.774 48.774 0 0 0-5.232 0 2.192 2.192 0 0 0-1.736 1.039l-.821 1.316Z"
              />
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M16.5 12.75a4.5 4.5 0 1 1-9 0 4.5 4.5 0 0 1 9 0ZM18.75 10.5h.008v.008h-.008V10.5Z"
              />
            </svg>
          </div>
          <div>
            <p className="font-semibold text-gray-700 text-sm md:text-base">
              Unggah Foto
            </p>
            <p className="text-xs text-gray-500 mt-1">
              JPG, PNG (Max 10MB). Bisa dicrop & otomatis diperkecil agar super cepat!
            </p>
          </div>
        </div>
      </div>

      {/* ===== Cropper Modal ===== */}
      {showCropper && imageSrc && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 backdrop-blur-md bg-black/75">
          <div className="bg-white w-full max-w-lg rounded-2xl shadow-2xl overflow-y-auto flex flex-col border border-gray-100 max-h-[90vh]">
            
            {/* Modal Header */}
            <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-white flex-shrink-0">
              <div>
                <h3 className="text-lg font-bold text-gray-800">
                  Sesuaikan Foto Profil
                </h3>
                <p className="text-xs text-gray-500 mt-0.5">
                  Geser dan zoom foto agar posisinya pas di tengah.
                </p>
              </div>
              <button
                onClick={handleCancelCrop}
                className="text-gray-400 hover:text-gray-600 transition-colors p-1.5 hover:bg-gray-100 rounded-full"
              >
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Cropper Container */}
            <div className="relative w-full h-[320px] md:h-[360px] bg-slate-950 flex-shrink-0">
              <Cropper
                image={imageSrc}
                crop={crop}
                zoom={zoom}
                aspect={1}
                onCropChange={setCrop}
                onCropComplete={onCropComplete}
                onZoomChange={setZoom}
                cropShape="rect"
                showGrid={true}
              />
            </div>

            {/* Zoom Slider */}
            <div className="px-6 py-5 bg-gray-50/80 border-b border-gray-100 flex flex-col gap-4 flex-shrink-0">
              <div className="flex items-center gap-3">
                <span className="text-xs font-semibold text-gray-500">ZOOM</span>
                <button
                  onClick={() => setZoom(Math.max(1, zoom - 0.2))}
                  className="p-1 hover:bg-gray-200 rounded text-gray-600 transition-colors"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-4 h-4">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 12h-15" />
                  </svg>
                </button>
                <input
                  type="range"
                  min={1}
                  max={3}
                  step={0.05}
                  value={zoom}
                  onChange={(e) => setZoom(Number(e.target.value))}
                  className="flex-1 h-1.5 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-secondary focus:outline-none"
                />
                <button
                  onClick={() => setZoom(Math.min(3, zoom + 0.2))}
                  className="p-1 hover:bg-gray-200 rounded text-gray-600 transition-colors"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-4 h-4">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                  </svg>
                </button>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="px-6 py-4 flex items-center justify-end gap-3 bg-white flex-shrink-0">
              <button
                type="button"
                onClick={handleCancelCrop}
                className="px-4 py-2 text-sm font-medium text-gray-500 hover:text-gray-700 hover:bg-gray-50 rounded-lg transition-all duration-200"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleSaveAndUpload}
                className="px-5 py-2.5 text-sm font-semibold text-white bg-secondary hover:bg-secondary/90 rounded-lg shadow-md hover:shadow-lg transition-all duration-200 flex items-center gap-2"
              >
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                </svg>
                Simpan
              </button>
            </div>

          </div>
        </div>
      )}
    </>
  );
}
