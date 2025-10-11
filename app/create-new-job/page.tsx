"use client";

import { useState } from "react";
import { addAplication } from "../fetch/add/fetch";
import { getAllCv } from "../fetch/get/fetch";
import Label from "../component/input/Label";
import InputField from "../component/input/InputField";
import Required from "../component/error/Required";
import TextArea from "../component/input/TextArea";
import ButtonSubmited from "../component/buttons/ButtonSubmited";
import { useRouter } from "next/navigation";

export default function Page() {
  const [form, setForm] = useState({
    description: "",
    job_title: "",
    company: "",
  });

  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const route = useRouter();

  const handleChange = (field: string, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");
    setErrors({});
    console.log("uhhuy");

    try {
      // Validation
      let newErrors: { [key: string]: string } = {};
      if (!form.description)
        newErrors.myemail = "Masukkan Deskripsi Perusahaan dulu";
      if (!form.job_title) newErrors.job_title = "Masukkan job title";
      if (!form.company) newErrors.company = "Masukkan nama perusahaan";

      if (Object.keys(newErrors).length > 0) {
        setErrors(newErrors);
        setLoading(false);
        return;
      }

      const storedUser = localStorage.getItem("user");
      if (!storedUser) {
        setMessage("User not logged in");
        return;
      }

      const userId = parseInt(storedUser, 10);
      if (isNaN(userId)) {
        setMessage("Invalid user ID");
        return;
      }

      const data = {
        user_id: userId,
        job_title: form.job_title,
        company: form.company,
        description: form.description,
      };

      const res = await addAplication(data);

      console.log("Application added:", res);

      setMessage("Application submitted!");
      setForm({ description: "", job_title: "", company: "" });
    } catch (err: any) {
      console.error(err);
      setMessage("Failed to submit application.");
    } finally {
      route.push("/monitor-loker");
    }
  };

  return (
    <div className="w-full flex flex-col items-center min-h-screen bg-white py-[6rem] text-black">
      <div className="w-[95%] rounded-lg p-6 space-y-[1rem]">
        <h1 className="font-medium text-[.9rem] mb-4">Tambah Loker</h1>

        <form onSubmit={handleSubmit} className="space-y-6 text-[.6rem]">
          {/* Job Title */}
          <div className="space-y-[.7rem]">
            <Label name="Posisi" />
            <InputField
              placeHolder="Frontend Developer"
              name="job_title"
              value={form.job_title}
              onChange={handleChange}
            />
            <Required
              required={errors.job_title}
              className={`${!errors.job_title ? "hidden" : ""}`}
            />
          </div>

          {/* Company */}
          <div className="space-y-[.7rem]">
            <Label name="Perusahaan" />
            <InputField
              placeHolder="Google"
              name="company"
              value={form.company}
              onChange={handleChange}
            />
            <Required
              required={errors.company}
              className={`${!errors.company ? "hidden" : ""}`}
            />
          </div>
          {/* Company */}
          <div className="space-y-[.7rem]">
            <Label name="Deskripsi Pekerjaan" />
            <TextArea
              placeHolder="Dibutuhkan ...."
              name="description"
              value={form.description}
              onChange={handleChange}
            />
            <Required
              required={errors.company}
              className={`${!errors.company ? "hidden" : ""}`}
            />
          </div>

          {/* Submit */}
          <ButtonSubmited loading={loading} className="text-[.6rem]">
            Tambahkan
          </ButtonSubmited>
        </form>

        {message && <p className="mt-4 text-sm text-green-600">{message}</p>}
      </div>
    </div>
  );
}
