"use client";

import { useState } from "react";
import { CheckCircle2, AlertCircle } from "lucide-react";
import InputField from "./InputField";
import TextArea from "./TextArea";
import Label from "./Label";
import Button from "../buttons/Button";
import BulletsTextArea from "./BulletsTextArea";

type AddJobFormProps = {
  onSuccess?: () => void;
};

const initialForm = {
  title: "",
  company: "",
  location: "",
  employment_type: "full_time",
  salary_min: "",
  salary_max: "",
  currency: "IDR",
  application_url: "",
  expires_at: "",
  description: "",
  condition: "",
};

export default function AddJobForm({ onSuccess }: AddJobFormProps) {
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleFieldChange = (field: string, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!form.title.trim() || !form.application_url.trim()) {
      setError("Judul lowongan dan URL lamaran wajib diisi.");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch("/api/add/add-loker", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const result = await response.json();

      if (!response.ok || !result.status) {
        throw new Error(result.error || "Gagal menambahkan lowongan.");
      }

      setSuccess("Lowongan berhasil ditambahkan ke database.");
      setForm(initialForm);
      onSuccess?.();
    } catch (err: any) {
      setError(err.message || "Terjadi kesalahan saat menyimpan lowongan.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm md:p-8"
    >
      <div className="mb-6 border-b border-gray-100 pb-4">
        <h2 className="text-xl font-bold text-gray-900">
          Tambah Lowongan Baru
        </h2>
        <p className="mt-1 text-sm text-gray-500">
          Lengkapi informasi lowongan di bawah ini untuk dipublikasikan.
        </p>
      </div>

      {error && (
        <div className="mb-5 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="mb-5 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{success}</span>
        </div>
      )}

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <div>
          <Label
            name="Judul Lowongan"
            className="mb-1.5 block text-sm font-medium text-gray-700"
          />
          <InputField
            name="title"
            placeHolder="Contoh: Frontend Developer"
            value={form.title}
            onChange={handleFieldChange}
          />
        </div>

        <div>
          <Label
            name="Perusahaan"
            optional
            className="mb-1.5 block text-sm font-medium text-gray-700"
          />
          <InputField
            name="company"
            placeHolder="Contoh: PT Teknologi Maju"
            value={form.company}
            onChange={handleFieldChange}
          />
        </div>

        <div>
          <Label
            name="Lokasi"
            optional
            className="mb-1.5 block text-sm font-medium text-gray-700"
          />
          <InputField
            name="location"
            placeHolder="Contoh: Jakarta / Remote"
            value={form.location}
            onChange={handleFieldChange}
          />
        </div>

        <div>
          <Label
            name="Tipe Pekerjaan"
            optional
            className="mb-1.5 block text-sm font-medium text-gray-700"
          />
          <select
            value={form.employment_type}
            onChange={(e) =>
              handleFieldChange("employment_type", e.target.value)
            }
            className="w-full rounded-[10px] border border-gray-200 bg-white px-4 py-2 text-sm text-gray-700 outline-none focus:border-accent"
          >
            <option value="full_time">Full Time</option>
            <option value="part_time">Part Time</option>
            <option value="contract">Contract</option>
            <option value="internship">Internship</option>
            <option value="freelance">Freelance</option>
          </select>
        </div>

        <div>
          <Label
            name="Gaji Minimum"
            optional
            className="mb-1.5 block text-sm font-medium text-gray-700"
          />
          <InputField
            name="salary_min"
            type="number"
            placeHolder="Contoh: 5000000"
            value={form.salary_min}
            onChange={handleFieldChange}
          />
        </div>

        <div>
          <Label
            name="Gaji Maksimum"
            optional
            className="mb-1.5 block text-sm font-medium text-gray-700"
          />
          <InputField
            name="salary_max"
            type="number"
            placeHolder="Contoh: 10000000"
            value={form.salary_max}
            onChange={handleFieldChange}
          />
        </div>

        <div>
          <Label
            name="Mata Uang"
            optional
            className="mb-1.5 block text-sm font-medium text-gray-700"
          />
          <InputField
            name="currency"
            placeHolder="Contoh: IDR"
            value={form.currency}
            onChange={handleFieldChange}
          />
        </div>

        <div>
          <Label
            name="Tanggal Kedaluwarsa"
            optional
            className="mb-1.5 block text-sm font-medium text-gray-700"
          />
          <InputField
            name="expires_at"
            type="date"
            placeHolder="YYYY-MM-DD"
            value={form.expires_at}
            onChange={handleFieldChange}
          />
        </div>

        <div className="md:col-span-2">
          <Label
            name="URL Lamaran"
            className="mb-1.5 block text-sm font-medium text-gray-700"
          />
          <InputField
            name="application_url"
            type="url"
            placeHolder="https://perusahaan.com/karir/frontend-developer"
            value={form.application_url}
            onChange={handleFieldChange}
          />
        </div>

        <div className="md:col-span-2">
          <Label
            name="Deskripsi Pekerjaan"
            optional
            className="mb-1.5 block text-sm font-medium text-gray-700"
          />
          <BulletsTextArea
            name="description"
            placeHolder="Tuliskan deskripsi pekerjaan, kualifikasi, dan tanggung jawab..."
            value={form.description}
            onChange={handleFieldChange}
          />
        </div>
        <div className="md:col-span-2">
          <Label
            name="Persyaratan Pekerjaan"
            optional
            className="mb-1.5 block text-sm font-medium text-gray-700"
          />
          <BulletsTextArea
            name="condition"
            placeHolder="Tuliskan persyaratan pekerjaan..."
            value={form.condition}
            onChange={handleFieldChange}
          />
        </div>
      </div>

      <div className="mt-6 flex justify-end">
        <div className="w-full sm:w-56">
          <Button
            type="submit"
            loading={loading}
            className="border-accent bg-accent font-semibold text-white hover:opacity-90"
          >
            Simpan Lowongan
          </Button>
        </div>
      </div>
    </form>
  );
}
