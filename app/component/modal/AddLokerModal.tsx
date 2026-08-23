"use client";

import { useState } from "react";
import { addAplication } from "@/app/fetch/add/fetch";
import Label from "../input/Label";
import InputField from "../input/InputField";
import TextArea from "../input/TextArea";
import ButtonSubmited from "../buttons/ButtonSubmited";

interface AddLokerModalProps {
  onClose: () => void;
  cvData: any;
  userId: number;
}

export default function AddLokerModal({ onClose, cvData, userId }: AddLokerModalProps) {
  const defaultPosisi =
    cvData?.PersonalData?.[0]?.position ||
    cvData?.PersonalData?.position ||
    "";

  const [form, setForm] = useState({
    job_title: defaultPosisi,
    company: "",
    description: "",
  });

  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const handleChange = (field: string, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");
    setErrors({});

    try {
      let newErrors: { [key: string]: string } = {};
      if (!form.job_title) newErrors.job_title = "Masukkan job title";
      if (!form.company) newErrors.company = "Masukkan nama perusahaan";
      if (!form.description) newErrors.description = "Masukkan deskripsi pekerjaan";

      if (Object.keys(newErrors).length > 0) {
        setErrors(newErrors);
        setLoading(false);
        return;
      }

      const data = {
        user_id: userId,
        job_title: form.job_title,
        company: form.company,
        description: form.description,
        // Since we are also adding from a specific CV, if API supports cv_id, we can pass it.
        // We will pass cv_id anyway in case we decide to handle it in backend.
        cv_id: cvData.id,
      };

      const response = await addAplication(data);
      const newApplicationId = response?.data?.id;

      if (newApplicationId) {
        // Duplicate the CV and link it to the newly created application (job_id)
        const { addNewCv } = await import("@/app/fetch/add/fetch");
        
        const personalData = Array.isArray(cvData.PersonalData) ? cvData.PersonalData[0] : cvData.PersonalData;
        
        const social = personalData?.SocialMedia ?? [];
        const cleanedSocialMedia = social.map(
          ({ personal_data_id, ...rest }: any) => rest
        );
  
        const { SocialMedia, cv_id, id: personalId, ...personal } = personalData ?? {};
  
        const duplicatePayload = {
          user_id: userId,
          PersonalData: personal,
          Education: cvData.Education || [],
          Organisation: cvData.Organisation || [],
          Other: cvData.Other || [],
          WorkExperience: cvData.WorkExperience || [],
          SocialMedia: cleanedSocialMedia,
          job_id: newApplicationId,
          languange: cvData.languange || "indonesia",
        };
  
        await addNewCv(duplicatePayload);
      }

      setMessage("Loker & CV berhasil ditambahkan!");
      
      setTimeout(() => {
        onClose();
      }, 1000);
    } catch (err: any) {
      console.error(err);
      setMessage("Failed to submit application.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-md bg-white rounded-xl shadow-xl overflow-hidden relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
             <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
        
        <div className="p-6">
          <h2 className="text-xl font-bold text-gray-800 mb-4">Tambah Loker dari CV ini</h2>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label name="Posisi / Job Title" />
              <InputField
                placeHolder="Frontend Developer"
                name="job_title"
                value={form.job_title}
                onChange={handleChange}
              />
              {errors.job_title && <p className="text-red-500 text-xs mt-1">{errors.job_title}</p>}
            </div>

            <div>
              <Label name="Perusahaan" />
              <InputField
                placeHolder="Nama Perusahaan"
                name="company"
                value={form.company}
                onChange={handleChange}
              />
              {errors.company && <p className="text-red-500 text-xs mt-1">{errors.company}</p>}
            </div>

            <div>
              <Label name="Deskripsi Pekerjaan" />
              <TextArea
                placeHolder="Deskripsi singkat..."
                name="description"
                value={form.description}
                onChange={handleChange}
              />
              {errors.description && <p className="text-red-500 text-xs mt-1">{errors.description}</p>}
            </div>

            {message && <p className={`text-sm ${message.includes("Failed") ? "text-red-600" : "text-green-600"}`}>{message}</p>}

            <div className="pt-2">
              <ButtonSubmited loading={loading} className="w-full text-sm py-2.5">
                Tambahkan Loker
              </ButtonSubmited>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
