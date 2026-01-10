"use client";
import { getAllData, getCv } from "@/app/fetch/get/fetch";
import BulletList from "@/app/function/BulletPointFormatter";
import { DateFormater } from "@/app/function/DateFormater";
import React, { useEffect, useRef, useState } from "react";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import JSConfetti from "js-confetti";
import Image from "next/image";
import { usePathname } from "next/navigation";
import Button from "@/app/component/buttons/Button";
import LoginModal from "@/app/component/modal/LoginModal";
import One from "@/app/component/cv-template/One";
import Two from "@/app/component/cv-template/Two";
import Three from "@/app/component/cv-template/Three";
import { useParams } from "next/navigation";
import { generatePdfTextBased } from "@/app/function/template/generatePdfTextBased";
import { generatePdfTextBased2 } from "@/app/function/template/generatePdfTextBased2";
import { generatePdfTextBased3 } from "@/app/function/template/generatePdfTextBased3";
import { generatePdfTextBased4 } from "@/app/function/template/generatePdfTextBased4";
import ResumeSkeleton from "../loading/ResumeSkeleton";
import Four from "../cv-template/Four";

export default function Page(props: any) {
  const [biodata, setBiodata] = useState<any>(null);
  const [socialMedia, setSocialMedia] = useState<any>([]);
  const [skills, setSkills] = useState<any>([]);
  const [jobs, setJobs] = useState<any>([]);
  const [educations, setEducation] = useState<any>([]);
  const [organisations, setOrganisations] = useState<any>([]);
  const step = props.step;
  const [cvId, setCvId] = useState<number>(0);
  const sectionRef = useRef<HTMLDivElement>(null);
  const [groupedSkills, setGroupedSkills] = useState<string[]>([]);
  const [groupedSkillsUi, setGroupedSkillsUi] = useState<
    { title: string; items: string }[]
  >([]);
  const [sectionHeight, setSectionHeight] = useState<number>(0);
  const pdfRef = useRef<HTMLDivElement>(null);
  const [loading, setLoading] = useState(false);
  const [image, setImage] = useState<string | null>(null);
  const [openModal, setOpenModal] = useState(false);
  const [token, setToken] = useState<string | null>(null);
  const [type, setType] = useState(0 || null);
  const [languange, setLanguange] = useState("");
  const params = useParams(); // from `next/navigation`
  const userId = params.id;

  const pathname = usePathname();

  useEffect(() => {
    const storedToken = localStorage.getItem("token");
    if (storedToken) setToken(storedToken);
  }, [pathname]);

  useEffect(() => {
    if (sectionRef.current) {
      const { height } = sectionRef.current.getBoundingClientRect();
      setSectionHeight(height);
    }
  }, [biodata, socialMedia]);

  useEffect(() => {
    if (typeof window !== "undefined") {
      let id = 0;

      if (typeof userId === "string") {
        id = parseInt(userId);
      } else {
        const cvIdString = localStorage.getItem("cv_id");
        id = cvIdString !== null ? parseInt(cvIdString) : 0;
      }

      setCvId(id);
    }
  }, [userId]);

  useEffect(() => {
    const fetchCv = async () => {
      try {
        const res = await getCv(cvId);
        setType(res?.data.cv.type);
        setLanguange(res?.data.cv.languange);
      } catch (error) {
        console.log(error);
      }
    };
    fetchCv();
  }, [cvId]);

  console.log(type, "ini typenya");

  useEffect(() => {
    if (cvId > 0) {
      const getAllTheData = async () => {
        const personalIdString = localStorage.getItem("personal_id");
        const personalId =
          personalIdString !== null ? parseInt(personalIdString) : 0;

        const res = await getAllData(cvId, personalId);

        if (res?.data?.biodata?.photo) {
          setImage(res?.data.biodata.photo ?? "");
        }

        if (res) {
          setBiodata(res?.data.biodata);
          if (res?.data.socialMedias) setSocialMedia(res.data.socialMedias);

          setSkills(res?.data.others);
          setJobs(res?.data.jobs);
          setEducation(res?.data.educations);
          setOrganisations(res?.data.organisations);

          const data = res?.data.others ?? [];

          // Grouping by year → provider → type
          const grouped: Record<
            string,
            Record<string, Record<string, string[]>>
          > = {};

          data.forEach(
            ({
              name,
              type,
              year,
              profider,
            }: {
              name: string;
              type: string | null;
              year: string;
              profider?: string | null;
            }) => {
              if (!year || !name) return; // skip invalid entries

              const safeProfider = (profider ?? "").trim();
              const safeType = (type ?? "").toString().toLowerCase();

              if (!grouped[year]) grouped[year] = {};
              if (!grouped[year][safeProfider])
                grouped[year][safeProfider] = {};
              if (!grouped[year][safeProfider][safeType])
                grouped[year][safeProfider][safeType] = [];

              grouped[year][safeProfider][safeType].push(name);
            }
          );

          const typeLabels: Record<string, string> = {
            hard_skils:
              languange === "indonesia" ? "Keahlian Teknis" : "Hard Skills",
            soft_skils:
              languange === "indonesia" ? "Keahlian Nonteknis" : "Soft Skills",
            certificate:
              languange === "indonesia" ? "Sertifikat" : "Certificate",
            hoby: languange === "indonesia" ? "Hobi" : "Hobby",
          };

          // Generate summary string output
          const output: string[] = [];
          const outputUi: { title: string; items: string }[] = [];

          Object.keys(grouped)
            .sort()
            .forEach((year) => {
              const profiders = grouped[year];

              Object.keys(profiders).forEach((profider) => {
                const types = profiders[profider];

                Object.entries(types).forEach(([type, names]) => {
                  const safeType = (type ?? "").toString().toLowerCase();
                  const label = typeLabels[safeType] || type || "Unknown";

                  const profiderLabel = profider
                    ? ` ${languange === "indonesia" ? "dari" : "from"} ${profider}`
                    : "";

                  const profiderYear = year ? `(${year})` : "";

                  output.push(
                    `${label}${profiderLabel} ${profiderYear}: ${names.join(", ")}`
                  );

                  outputUi.push({
                    title: `${label}${profiderLabel} ${profiderYear}`,
                    items: names.join(", "),
                  });
                });
              });
            });

          setGroupedSkills(output);
          setGroupedSkillsUi(outputUi);
        }
      };

      getAllTheData();
    }
  }, [step, cvId]);

  useEffect(() => {
    return () => {
      if (image) URL.revokeObjectURL(image);
    };
  }, [image]);

  const handleDownloadPDF = async () => {
    if (!token) {
      setOpenModal(true);
      return;
    }

    const getBase64FromUrl = (url: string): Promise<string> => {
      return fetch(url)
        .then((res) => {
          if (!res.ok) {
            throw new Error(
              `Failed to fetch image: ${res.status} ${res.statusText}`
            );
          }
          return res.blob();
        })
        .then((blob) => {
          return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onloadend = () => resolve(reader.result as string);
            reader.onerror = reject;
            reader.readAsDataURL(blob);
          });
        });
    };

    let base64Image: string | undefined;

    // ✅ Only fetch if image exists and is not empty
    if (image && image.trim() !== "") {
      try {
        base64Image = await getBase64FromUrl(image);
      } catch (error) {
        console.warn("Skipping photo because it could not be fetched:", error);
        base64Image = undefined;
      }
    }

    console.log(type, "ini typenya");
    if (type === 0) {
      generatePdfTextBased({
        biodata: { ...biodata, photo: base64Image || "" }, // fallback empty
        socialMedia,
        groupedSkills,
        jobs,
        educations,
        organisations,
        languange: props.languange,
      });
    } else if (type === 1) {
      generatePdfTextBased2({
        biodata: { ...biodata, photo: base64Image || "" },
        socialMedia,
        groupedSkills,
        jobs,
        educations,
        organisations,
        languange: props.languange,
      });
    } else if (type === 2) {
      generatePdfTextBased3({
        biodata: { ...biodata, photo: base64Image || "" },
        socialMedia,
        groupedSkills,
        jobs,
        educations,
        organisations,
        languange: props.languange,
      });
    } else if (type === 3) {
      generatePdfTextBased4({
        biodata: { ...biodata, photo: base64Image || "" },
        socialMedia,
        groupedSkills,
        jobs,
        educations,
        organisations,
        languange: props.languange,
      });
    }
    localStorage.setItem("create_cv", "true");
    localStorage.setItem("id_cv", `${cvId}`);
    setLoading(false);
  };

  useEffect(() => {
    const fetch = () => {
      const jsConfetti = new JSConfetti();
      jsConfetti.addConfetti({
        confettiColors: ["#1FC578", "#00371A", "#00FF89", "#338F64"],
      });
    };
    if (step === 7) {
      fetch();
    }
  }, [step]);

  console.log(languange, "ini bahasanya");

  return (
    <div
      className={`bg-[#F6F6F6] w-full min-h-screen flex flex-col p-[2rem] justify-around relative ${
        step !== 7 ? "text-[.5rem]" : "text-[1rem]"
      }  relative text-black`}
    >
      <div className="w-full relative">
        <Button
          loading={loading}
          onClick={handleDownloadPDF}
          className={`top-[5rem] right-4 z-[1] w-auto px-4 py-2 bg-secondary text-accent rounded transition-opacity duration-500 delay-300 opacity-100 hover:bg-secondary hover:opacity-80 shadow-lg text-[.8rem] ${
            step !== 7 ? "hidden" : "block"
          } z-100`}
        >
          Download PDF
        </Button>
      </div>
      <LoginModal step={step} isOpen={openModal} setOpenModal={setOpenModal} />

      {/* <div className="bg-[#F6F6F6] w-full min-h-screen flex flex-col items-center justify-center p-[2rem] relative text-black"> */}
      <div
        // className="w-full mx-[1rem] my-[1rem] bg-white px-[2rem] py-[2rem] space-y-[1rem] h-auto overflow-visible"
        className="w-full md:mx-[1rem] md:my-[1rem] bg-white space-y-[1rem]"
        style={{
          minHeight: "100vh", // allow full height
          height: "auto",
          overflow: "visible",
        }}
        ref={pdfRef}
      >
        {type === 0 ? (
          <One
            biodata={biodata}
            step={step}
            image={image}
            socialMedia={socialMedia}
            groupedSkills={groupedSkillsUi}
            jobs={jobs}
            educations={educations}
            organisations={organisations}
            languange={languange}
          />
        ) : type === 1 ? (
          <Two
            biodata={biodata}
            step={step}
            image={image}
            socialMedia={socialMedia}
            groupedSkills={groupedSkillsUi}
            jobs={jobs}
            educations={educations}
            organisations={organisations}
            languange={languange}
          />
        ) : type === 2 ? (
          <Three
            biodata={biodata}
            step={step}
            image={image}
            socialMedia={socialMedia}
            groupedSkills={groupedSkillsUi}
            jobs={jobs}
            educations={educations}
            organisations={organisations}
            languange={languange}
          />
        ) : type === 3 ? (
          <Four
            biodata={biodata}
            step={step}
            image={image}
            socialMedia={socialMedia}
            groupedSkills={groupedSkillsUi}
            jobs={jobs}
            educations={educations}
            organisations={organisations}
            languange={languange}
          />
        ) : (
          <ResumeSkeleton />
        )}
      </div>
    </div>
  );
}
