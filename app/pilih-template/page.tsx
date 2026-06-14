"use client";
import { useEffect, useState } from "react";
import Button from "../component/buttons/Button";
import { addCv } from "../fetch/add/fetch";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { editCv } from "../fetch/edit/fetch";
import UseCv from "../component/modal/UseCv";

import { getTemplates } from "../fetch/template/fetch";

type CvType = {
  type: string | number | null;
};

export default function Page() {
  const [enabled, setEnabled] = useState(false);
  const [selected, setSelected] = useState<string | number | undefined>();
  const [languange, setLanguange] = useState("indonesia");
  const [loading, setLoading] = useState(false);
  const [cv, setCv] = useState<CvType>({
    type: null,
  });
  const [userId, setUserId] = useState<number | null>(null);
  const [isSelect, setIsSelect] = useState(true);
  const [isNew, setIsNew] = useState(true);
  const [isLanguange, setIsLanguange] = useState(false);
  const [dbTemplates, setDbTemplates] = useState<any[]>([]);

  // Fetch db templates
  useEffect(() => {
    const fetchDb = async () => {
      try {
        const res = await getTemplates();
        if (res?.data?.templates) {
          setDbTemplates(res.data.templates);
        }
      } catch (err) {
        console.error("Failed to load templates", err);
      }
    };
    fetchDb();
  }, []);

  useEffect(() => {
    const storedToken = localStorage.getItem("token");
    const storedUser = localStorage.getItem("user");

    if (storedUser) {
      try {
        const userObj = JSON.parse(storedUser);
        setUserId(userObj || null);
      } catch (e) {
        console.error("Invalid user data in localStorage:", e);
      }
    }
  }, []);

  const router = useRouter();

  const select = (e: any) => {
    setSelected(e);
    const data = { type: e };
    setCv(data);
  };

  const selectTemplate = async () => {
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({
      event: "template_selected",
      button_name: "selected the cv button",
      page_path: window.location.pathname,
    });
    localStorage.removeItem("is_new");
    setLoading(true);
    const idCv = localStorage.getItem("cv_new_id");
    try {
      // Custom templates (UUID strings) can't be stored in the integer type column.
      // We use sentinel value 99 in the DB and store the real UUID in localStorage.
      const isCustomTemplate = typeof cv.type === "string" && cv.type.length > 5;
      const dbType = isCustomTemplate ? 99 : cv.type;

      if (isCustomTemplate) {
        localStorage.setItem("custom_template_id", cv.type as string);
      } else {
        localStorage.removeItem("custom_template_id");
      }

      if (!idCv) {
        const data = {
          type: dbType,
          user_id: userId,
          languange,
        };

        const res = await addCv(data);
        if (res?.status === 403) {
          alert(res.data?.message || "Batas pembuatan CV telah tercapai. Silakan upgrade plan Anda.");
          setLoading(false);
          return;
        }
        if (!res?.data?.data?.id) {
          console.error("Failed to create CV", res);
          setLoading(false);
          return;
        }
        localStorage.setItem("cv_id", res.data.data.id);
        // If the user already has PersonalData, auto-link it so step 1 auto-fills
        if (res.data.personal_id) {
          localStorage.setItem("personal_id", String(res.data.personal_id));
        } else {
          localStorage.removeItem("personal_id");
        }
        //set Subscription ID
        localStorage.setItem(
          "subscription_id",
          res?.data?.subscription_id || ""
        );
        router.push("/buat-cv");
      } else {
        const intId = parseInt(idCv);
        const data = {
          cv_id: intId,
          type: dbType,
          languange: languange,
        };

        // Optimistic Navigation: Don't await editCv
        editCv(data).catch((err) => console.error("Edit CV failed", err));

        localStorage.setItem("cv_id", intId.toString());
        router.push("/buat-cv");
        localStorage.removeItem("cv_new_id");
      }
    } catch (err) {
      console.error("SelectTemplate error:", err);
    } finally {
      // Keep loading true if redirecting, otherwise false
      if (!idCv) setLoading(false);
      // For edit case, we redirected, so components typically unmount.
    }
  };

  const handleLanguange = () => {
    setEnabled(!enabled);
  };

  useEffect(() => {
    if (!isLanguange) {
      if (enabled) {
        setLanguange("indonesia");
        localStorage.setItem("languange", "indonesia");
      } else {
        setLanguange("inggris");
        localStorage.setItem("languange", "inggris");
      }
    }
  }, [enabled, isLanguange]);

  useEffect(() => {
    const isHidden = localStorage.getItem("is_new") !== "false";
    setIsNew(isHidden);
  }, []);

  const legacyTemplates = [
    { id: 0, name: "Template One", thumbnail: "/template/1.jpg", isCustom: false },
    { id: 1, name: "Template Two", thumbnail: "/template/2.jpg", isCustom: false },
    { id: 2, name: "Template Three", thumbnail: "/template/3.jpg", isCustom: false },
    { id: 3, name: "Template Four", thumbnail: "/template/4.jpg", isCustom: false },
  ];

  const allTemplates = [
    ...legacyTemplates,
    ...dbTemplates.map((t) => ({
      id: t.id,
      name: t.name,
      thumbnail: t.thumbnail || "/template/4.jpg",
      isCustom: true,
    })),
  ];

  return (
    <div className="relative w-full min-h-screen pt-[2rem] md:pt-[1rem]">
      {/* Gradient background */}
      {/* <div className="absolute top-0 left-0 z-[-2] h-full w-full bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(120,119,198,0.3),rgba(255,255,255,0))]"></div> */}
      <div className={`${isNew ? "hidden" : ""}`}>
        <UseCv
          isOpen={isSelect}
          setIsOpen={setIsSelect}
          languange={languange}
          setIsLanguange={setIsLanguange}
        />
      </div>
      {/* Blur layer */}
      <div className="absolute top-0 left-0 z-[-1] h-full w-full backdrop-blur-xl" />

      {/* Main content */}
      <div className="w-full flex justify-center items-center min-h-screen py-[3rem] relative">
        <div className="w-[80%] space-y-[2rem]">
          <div className="w-full flex justify-center">
            <div className="text-center md:w-[50%] w-full space-y-[1rem]">
              <h1 className="md:text-[3rem] text-[2rem] font-bold text-black">
                Pilih Template
              </h1>
              <p className="md:text-[.8rem] text-[.6rem] text-[#43214E] opacity-60 w-full">
                Silahkan Pilih Template CV yang kamu sukai, semua template
                dibuat dengan format yang memudahkan HRD mencari informasimu
              </p>
            </div>
          </div>
          <div className="space-y-[.5rem] w-full flex justify-center">
            <div className={`space-y-[.5rem] ${isLanguange ? "hidden" : ""}`}>
              <div className={`flex w-full justify-center`}>
                <button
                  onClick={handleLanguange}
                  className={`w-14 h-8 flex items-center rounded-full p-1 transition-colors duration-300 ${enabled ? "bg-green-500" : "bg-gray-300"
                    }`}
                >
                  <div
                    className={`bg-white w-6 h-6 rounded-full shadow-md transform transition-transform duration-300 ${enabled ? "translate-x-6" : "translate-x-0"
                      }`}
                  />
                </button>
              </div>
              <p className="text-[.8rem] text-[#43214E] opacity-60 w-full text-center">
                {languange}
              </p>
            </div>
          </div>

          <div className="grid md:grid-cols-3 gap-[2rem]">
            {allTemplates.map((tmpl) => (
              <button
                onClick={() => select(tmpl.id)}
                key={tmpl.id}
                className={`rounded-[6px] border border-[#a1a1a123] shadow-md p-[1.5rem] flex flex-col justify-between ${
                  selected === tmpl.id ? "bg-green-200 border-green-500 ring-2 ring-green-400" : "bg-white"
                }`}
              >
                <div className="w-full flex-1 flex items-center justify-center">
                  <Image
                    src={tmpl.thumbnail}
                    alt={tmpl.name}
                    width={500}
                    height={500}
                    className="w-full h-auto object-cover rounded"
                  />
                </div>
                <div className="mt-3 text-center w-full">
                  <p className="text-[0.8rem] font-bold text-gray-800">{tmpl.name}</p>
                  {tmpl.isCustom && (
                    <span className="inline-block mt-1 px-2 py-0.5 text-[0.65rem] font-semibold bg-indigo-50 border border-indigo-100 text-indigo-700 rounded">
                      Custom Template
                    </span>
                  )}
                </div>
              </button>
            ))}
          </div>

          <div className="w-full flex justify-center">
            <Button
              className="w-full text-black bg-secondary"
              onClick={selectTemplate}
              loading={loading}
              disabled={selected === undefined} // 👈 disable if `selected` is falsy
            >
              Pilih Template
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
