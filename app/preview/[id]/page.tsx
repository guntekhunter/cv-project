"use client";
import { getAllData, getUser } from "@/app/fetch/get/fetch";
import React, { useEffect, useRef, useState } from "react";
import JSConfetti from "js-confetti";
import { usePathname } from "next/navigation";
import Button from "@/app/component/buttons/Button";
import One from "@/app/component/cv-template/One";
import Two from "@/app/component/cv-template/Two";
import { useParams } from "next/navigation";
import { generatePdfTextBased } from "@/app/function/template/generatePdfTextBased";
import { generatePdfTextBased2 } from "@/app/function/template/generatePdfTextBased2";
import { generatePdfTextBased4 } from "@/app/function/template/generatePdfTextBased4";
import GetInsight from "@/app/component/modal/GetInsight";
import Three from "@/app/component/cv-template/Three";
import { generatePdfTextBased3 } from "@/app/function/template/generatePdfTextBased3";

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
  const [modalInsight, setModalInsight] = useState(false);
  const [languange, setLaguange] = useState("indonesia");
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
    if (cvId > 0) {
      const getAllTheData = async () => {
        const personalIdString = localStorage.getItem("personal_id");
        const personalId =
          personalIdString !== null ? parseInt(personalIdString) : 0;
        console.log(personalId, cvId, "inimi");

        const res = await getAllData(cvId, personalId);

        if (res && res.data && res.data.cvData) {
          const cvOwnerId = res.data.cvData.user_id;

          if (cvOwnerId) {
            const storedUser = localStorage.getItem("user");
            let currentUserId = null;
            if (storedUser) {
              try {
                const userObj = JSON.parse(storedUser);
                currentUserId = typeof userObj === "object" ? userObj.id : userObj;
              } catch (e) {
                console.error("Invalid user data in localStorage:", e);
              }
            }

            if (!currentUserId || Number(currentUserId) !== Number(cvOwnerId)) {
              alert("Anda tidak memiliki akses ke CV ini.");
              window.location.href = "/dashboard";
              return;
            }
          }
        }

        setType(res?.data.cvData.type);

        if (res?.data?.biodata?.photo) {
          setImage(res?.data.biodata.photo ?? "");
        }

        if (res) {
          setBiodata(res?.data.biodata);
          if (res?.data.socialMedias) {
            setSocialMedia(res?.data.socialMedias);
          }

          setSkills(res?.data.others);
          setJobs(res?.data.jobs);
          setEducation(res?.data.educations);
          setOrganisations(res?.data.organisations);
          setLaguange(res?.data.cv);
          setLaguange(res?.data.cvData.languange);

          const theLanguange = res?.data.cvData.languange;
          setLaguange(theLanguange);

          // 🔹 Group "others" data safely
          const data = res?.data.others ?? [];
          const grouped: Record<string, Record<string, string[]>> = {};

          data.forEach(
            ({
              name,
              type,
              year,
            }: {
              name: string;
              type: string | null | undefined;
              year?: string;
            }) => {
              if (!name) return; // skip invalid entries
              const safeYear = year && year !== "undefined" ? year : ""; // ✅ normalize year
              const safeType = (type ?? "").toString().toLowerCase() || "other"; // ✅ guard null/undefined type
              if (!grouped[safeYear]) grouped[safeYear] = {};
              if (!grouped[safeYear][safeType]) grouped[safeYear][safeType] = [];
              grouped[safeYear][safeType].push(name);
            }
          );

          const typeLabels: Record<string, string> = {
            // Legacy DB typo versions
            hard_skils:
              theLanguange === "inggris" ? "Hard Skills" : "Keahlian Teknis",
            soft_skils:
              theLanguange === "inggris" ? "Soft Skills" : "Keahlian Nonteknis",
            // Corrected spellings
            hard_skills:
              theLanguange === "inggris" ? "Hard Skills" : "Keahlian Teknis",
            soft_skills:
              theLanguange === "inggris" ? "Soft Skills" : "Keahlian Nonteknis",
            certificate:
              theLanguange === "inggris" ? "Certificate" : "Sertifikat",
            hoby: theLanguange === "inggris" ? "Hobby" : "Hobi",
            other: theLanguange === "inggris" ? "Other" : "Lainnya",
          };

          // 🔹 Generate groupedSkills (text format)
          const output: string[] = [];

          Object.keys(grouped)
            .sort()
            .forEach((yearKey) => {
              const types = grouped[yearKey];
              const year =
                yearKey && yearKey !== "undefined" && yearKey !== "null"
                  ? yearKey
                  : "";

              Object.entries(types).forEach(([type, names]) => {
                const label = typeLabels[type.toLowerCase()] || type;
                const yearText = year ? ` (${year})` : ""; // ✅ only show if valid year
                const nameList = Array.isArray(names)
                  ? names.join(", ")
                  : String(names);

                output.push(`${label}${yearText}: ${nameList}`);
              });
            });

          setGroupedSkills(output);

          // 🔹 Generate groupedSkillsUi (UI format)
          const outputUi: { title: string; items: string }[] = [];

          Object.keys(grouped)
            .sort()
            .forEach((yearKey) => {
              const types = grouped[yearKey];
              const year =
                yearKey && yearKey !== "undefined" && yearKey !== "null"
                  ? yearKey
                  : "";

              Object.entries(types).forEach(([type, names]) => {
                const label = typeLabels[type.toLowerCase()] || type;
                const title = year ? `${label} (${year})` : label; // ✅ hide () if no year

                outputUi.push({
                  title,
                  items: names.join(", "),
                });
              });
            });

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

    const getBase64FromUrl = async (url: string): Promise<string> => {
      const res = await fetch(url);
      const blob = await res.blob();

      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(blob);
        reader.onloadend = () => resolve(reader.result as string);
        reader.onerror = reject;
      });
    };

    try {
      // 🖼 Templates 1 & 2 (require image)
      if ((type === 0 || type === 1) && image) {
        const base64Image = await getBase64FromUrl(image);

        if (type === 0) {
          generatePdfTextBased({
            biodata: { ...biodata, photo: base64Image },
            socialMedia,
            groupedSkills: groupedSkillsUi,
            jobs,
            educations,
            organisations,
            languange,
          });
        } else if (type === 1) {
          generatePdfTextBased2({
            biodata: { ...biodata, photo: base64Image },
            socialMedia,
            groupedSkills: groupedSkillsUi,
            jobs,
            educations,
            organisations,
            languange,
          });
        }
      }

      // 📄 Template 3 (no image needed)
      if (type === 2) {
        generatePdfTextBased3({
          biodata: { ...biodata },
          socialMedia,
          groupedSkills: groupedSkillsUi,
          jobs,
          educations,
          organisations,
          languange,
        });
      }

      if (type === 3) {
        await generatePdfTextBased4({
          biodata: { ...biodata },
          socialMedia,
          groupedSkills: groupedSkillsUi,
          jobs,
          educations,
          organisations,
          languange,
        });
      }

      // 🔍 Check user insight
      const personalIdString = localStorage.getItem("user");
      const personalId =
        personalIdString !== null ? parseInt(personalIdString) : 0;

      const res = await getUser(personalId);
      if (!res?.data.user.insight) {
        setModalInsight(true);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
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

  return (
    <div className="w-full flex justify-center items-center min-h-screen relative pt-[9%] pb-[10%]">
      <GetInsight
        isOpen={modalInsight}
        setOpenModal={setModalInsight}
        onTriggerParent={handleDownloadPDF}
      />
      <div className="md:bg-white md:w-[90%] rounded-[10px] md:p-[3rem] md:border-color-[#F6F6F6] md:border-[1px] text-[#777777]">
        <div className="w-full relative mt-[5rem]">
          <Button
            loading={loading}
            onClick={handleDownloadPDF}
            className={`top-[5rem] right-4 z-[1] w-auto px-4 py-2 bg-secondary text-accent rounded transition-opacity duration-500 delay-300 opacity-100 hover:bg-secondary hover:opacity-80 shadow-lg text-[.8rem] z-100`}
          >
            Download PDF
          </Button>
        </div>
        <div className="md:bg-[#F6F6F6] w-full min-h-screen flex flex-col items-center justify-center py-[1rem] md:p-8 relative text-black">
          <div
            className="w-[330px] md:w-[794px] bg-white space-y-4"
            style={{
              background: "white",
            }}
            ref={pdfRef}
          >
            {type === 0 ? (
              <One
                biodata={biodata}
                step={7}
                image={image}
                socialMedia={socialMedia}
                groupedSkills={groupedSkillsUi}
                jobs={jobs}
                educations={educations}
                organisations={organisations}
                languange={languange}
              />
            ) : type === 0 ? (
              <Two
                biodata={biodata}
                step={7}
                image={image}
                socialMedia={socialMedia}
                groupedSkills={groupedSkillsUi}
                jobs={jobs}
                educations={educations}
                organisations={organisations}
                languange={languange}
              />
            ) : (
              <Three
                biodata={biodata}
                step={7}
                image={image}
                socialMedia={socialMedia}
                groupedSkills={groupedSkillsUi}
                jobs={jobs}
                educations={educations}
                organisations={organisations}
                languange={languange}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
