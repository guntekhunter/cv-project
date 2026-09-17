"use client";
import React, { useEffect, useRef, useState, useMemo } from "react";
import JSConfetti from "js-confetti";
import { usePathname, useParams } from "next/navigation";
import Button from "@/app/component/buttons/Button";
import LoginModal from "@/app/component/modal/LoginModal";
import One from "@/app/component/cv-template/One";
import Two from "@/app/component/cv-template/Two";
import Three from "@/app/component/cv-template/Three";
import Four from "../cv-template/Four";
import ResumeSkeleton from "../loading/ResumeSkeleton";
import { generatePdfTextBased } from "@/app/function/template/generatePdfTextBased";
import { generatePdfTextBased2 } from "@/app/function/template/generatePdfTextBased2";
import { generatePdfTextBased3 } from "@/app/function/template/generatePdfTextBased3";
import { generatePdfTextBased4 } from "@/app/function/template/generatePdfTextBased4";
import { getCv } from "@/app/fetch/get/fetch"; // Keep for manual specific checks if needed
import { normalizeImage } from "../../function/imagePreprocessing";
import { useCvData } from "@/hook/useCvData";
import html2canvas from "html2canvas";
import { updatePreviewImage } from "@/app/fetch/edit/fetch";
// ─── New JSON-Driven Template Engine ──────────────────────────────────────
import TemplateRenderer from "@/app/template-engine/TemplateRenderer";
import { generatePdfFromConfig } from "@/app/template-engine/PDFRenderer";
import { getTemplateById } from "@/app/fetch/template/fetch";
import { TemplateConfig } from "@/types/template";
import { CVData } from "@/types/cv-data";

export default function Page(props: any) {
  const step = props.step;
  const cvId = props.cvId;
  const personalId = props.personalId;
  const pdfRef = useRef<HTMLDivElement>(null);
  const [loading, setLoading] = useState(false);
  const [openModal, setOpenModal] = useState(false);
  const [token, setToken] = useState<string | null>(null);
  const [type, setType] = useState<string | number | null>(null);
  const [languange, setLanguange] = useState("");
  const params = useParams(); // from `next/navigation`
  const userId = params.id;
  const pathname = usePathname();
  const updateTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    const storedToken = localStorage.getItem("token");
    if (storedToken) setToken(storedToken);
  }, [pathname]);

  // Use Shared Data Hook
  const { cvData, isLoading } = useCvData(cvId, personalId);

  // Sync specific fields if needed or derive directly
  useEffect(() => {
    if (typeof window !== "undefined" && cvId > 0) {
      // We might still need getCv for 'type' and 'languange' if not in getAllData
      const fetchCvSettings = async () => {
        try {
          const res = await getCv(cvId);
          setType(res?.data.cv.type);
          setLanguange(res?.data.cv.languange);
        } catch (error) {
          console.log(error);
        }
      };
      fetchCvSettings();
    }
  }, [cvId, step]);


  // Derive state from cvData
  let biodata = cvData?.biodata || null;
  let socialMedia = cvData?.socialMedias || [];
  let skills = cvData?.others || [];
  let jobs = cvData?.jobs || [];
  let educations = cvData?.educations || [];
  let organisations = cvData?.organisations || [];
  const image = biodata?.photo || null;

  // Dynamic template config state (for new engine)
  const [dynamicTemplateConfig, setDynamicTemplateConfig] = useState<TemplateConfig | null>(null);

  // Fetch dynamic template config when type is a UUID string OR sentinel 99
  useEffect(() => {
    if (!type) return;
    // Sentinel value 99 = custom dynamic template; UUID is stored in localStorage
    const isCustomSentinel = type === 99 || type === "99";
    const isUuidType = typeof type === "string" && type.includes("-");

    if (isCustomSentinel || isUuidType) {
      const templateId = isCustomSentinel
        ? (typeof window !== "undefined" ? localStorage.getItem("custom_template_id") : null)
        : (type as string);

      if (!templateId) return;

      getTemplateById(templateId).then((res) => {
        if (res?.data?.template?.config) {
          setDynamicTemplateConfig(res.data.template.config as TemplateConfig);
        }
      });
    }
  }, [type]);

  // --- Realtime Draft Merging ---
  // If draft data exists, we overlay/append it for preview
  if (props.draft) {
    if (step === 1 && props.draft.biodata) {
      biodata = { ...biodata, ...props.draft.biodata };
      // Note: Photo changes (base64) might behave differently, assumes draft has string path or base64
    }
    if (step === 2 && props.draft.socialMedia) {
      const draftItem = props.draft.socialMedia;
      if (draftItem.name || draftItem.link_or_number) {
        socialMedia = [...socialMedia, { ...draftItem, id: "draft" }];
      }
    }
    if (step === 3 && props.draft.other) {
      const draftItem = props.draft.other;
      if (draftItem.name || draftItem.profider) {
        skills = [...skills, { ...draftItem, id: "draft" }];
      }
    }
    if (step === 4 && props.draft.job) {
      const draftItem = props.draft.job;
      // Only show if there's some content
      if (draftItem.company_name || draftItem.job_name) {
        jobs = [...jobs, { ...draftItem, id: "draft" }];
      }
    }
    if (step === 5 && props.draft.education) {
      const draftItem = props.draft.education;
      if (draftItem.school_name || draftItem.major) {
        educations = [...educations, { ...draftItem, id: "draft" }];
      }
    }
    if (step === 6 && props.draft.organisation) {
      const draftItem = props.draft.organisation;
      if (draftItem.organisation_name) {
        organisations = [...organisations, { ...draftItem, id: "draft" }];
      }
    }
  }


  // Memoize complex calculations
  const groupedSkillsUi = useMemo(() => {
    if (!skills || skills.length === 0) return [];

    // Safety check for skills to avoid errors with draft items
    const safeSkills = skills.map((s: any) => ({
      ...s,
      year: s.year || "Now", // Draft might not have year
    }));

    const grouped: Record<string, Record<string, Record<string, string[]>>> = {};

    safeSkills.forEach(
      ({ name, type, year, profider }: { name: string; type: string | null; year: string; profider?: string | null }) => {
        if (!name) return; // skip invalid entries

        const safeProfider = (profider ?? "").trim();
        const safeType = (type ?? "").toString().toLowerCase() || "other"; // ✅ guard null/undefined type

        // Draft check
        const safeYear = year.toString();

        if (!grouped[safeYear]) grouped[safeYear] = {};
        if (!grouped[safeYear][safeProfider]) grouped[safeYear][safeProfider] = {};
        if (!grouped[safeYear][safeProfider][safeType]) grouped[safeYear][safeProfider][safeType] = [];

        grouped[safeYear][safeProfider][safeType].push(name);
      }
    );

    const typeLabels: Record<string, string> = {
      // Legacy DB typo versions
      hard_skils: languange === "indonesia" ? "Keahlian Teknis" : "Hard Skills",
      soft_skils: languange === "indonesia" ? "Keahlian Nonteknis" : "Soft Skills",
      // Corrected spellings
      hard_skills: languange === "indonesia" ? "Keahlian Teknis" : "Hard Skills",
      soft_skills: languange === "indonesia" ? "Keahlian Nonteknis" : "Soft Skills",
      certificate: languange === "indonesia" ? "Sertifikat" : "Certificate",
      hoby: languange === "indonesia" ? "Hobi" : "Hobby",
      other: languange === "indonesia" ? "Lainnya" : "Other",
    };

    const outputUi: { title: string; items: string }[] = [];

    Object.keys(grouped).sort().reverse().forEach((year) => {
      const profiders = grouped[year];
      Object.keys(profiders).forEach((profider) => {
        const types = profiders[profider];
        Object.entries(types).forEach(([type, names]) => {
          const safeType = (type ?? "").toString().toLowerCase();
          const label = typeLabels[safeType] || safeType || "Other"; // ✅ never "undefined"
          const profiderLabel = profider ? ` ${languange === "indonesia" ? "dari" : "from"} ${profider}` : "";
          const profiderYear = year !== "Now" ? `(${year})` : "";

          outputUi.push({
            title: `${label}${profiderLabel} ${profiderYear}`,
            items: names.join(", "),
          });
        });
      });
    });

    return outputUi;
  }, [skills, languange, step]);

  // Confetti on finish
  useEffect(() => {
    if (step === 7) {
      const jsConfetti = new JSConfetti();
      jsConfetti.addConfetti({
        confettiColors: ["#1FC578", "#00371A", "#00FF89", "#338F64"],
      });
    }
  }, [step]);


  const handleDownloadPDF = async () => {
    if (!token) {
      setOpenModal(true);
      return;
    }
    setLoading(true);

    const getBase64FromUrl = (url: string): Promise<string> => {
      return fetch(url)
        .then((res) => {
          if (!res.ok) throw new Error(`Failed to fetch image`);
          const contentType = res.headers.get("content-type");
          if (contentType && !contentType.startsWith("image/")) {
            throw new Error(`Unsupported image format: ${contentType}`);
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

    if (image && image.trim() !== "") {
      try {
        const result = await getBase64FromUrl(image);
        // Additional double check for data:image
        if (result.startsWith("data:image")) {
          base64Image = await normalizeImage(result);
        } else {
          console.warn("Skipping photo: invalid base64 format", result.substring(0, 30));
          base64Image = undefined;
        }
      } catch (error) {
        console.warn("Skipping photo because it could not be fetched or is unsupported:", error);
        base64Image = undefined;
      }
    }

    const pdfGenerator =
      type === 0 ? generatePdfTextBased :
        type === 1 ? generatePdfTextBased2 :
          type === 2 ? generatePdfTextBased3 :
            type === 3 ? generatePdfTextBased4 : null;

    if (pdfGenerator) {
      await pdfGenerator({
        biodata: { ...biodata, photo: base64Image || "" },
        socialMedia,
        groupedSkills: groupedSkillsUi,
        jobs,
        educations,
        organisations,
        languange: props.languange,
      });
    } else if (dynamicTemplateConfig) {
      await generatePdfFromConfig({
        config: dynamicTemplateConfig,
        data: {
          biodata,
          socialMedias: socialMedia,
          others: skills,
          jobs,
          educationHistory: educations,
          organisations,
        } as CVData,
        languange,
        image: base64Image || null,
        fileName: `${biodata?.name || "cv"}.pdf`,
      });
    }

    localStorage.setItem("create_cv", "true");
    localStorage.setItem("id_cv", `${cvId}`);
    setLoading(false);
  };

  // --- Automated Preview Update ---
  useEffect(() => {
    // Only run if we have a CV ID and we are in the editing flow (not just viewing)
    if (!cvId || cvId === 0 || pathname.includes("/preview/")) return;

    const captureAndUploadPreview = async () => {
      if (!pdfRef.current) return;

      try {
        // Wait a bit for images and content to settle
        await new Promise((resolve) => setTimeout(resolve, 1000));

        const canvas = await html2canvas(pdfRef.current, {
          useCORS: true,
          scale: 0.5, // Lower scale for preview to save space/bandwidth
          logging: false,
          backgroundColor: "#ffffff",
        });

        canvas.toBlob(async (blob) => {
          if (!blob) return;

          const formData = new FormData();
          formData.append("file", blob, `preview_${cvId}.png`);
          formData.append("cvId", cvId.toString());

          await updatePreviewImage(formData);
          console.log("CV Preview updated");
        }, "image/png");
      } catch (error) {
        console.error("Failed to capture CV preview:", error);
      }
    };

    // Debounce the update
    if (updateTimeoutRef.current) {
      clearTimeout(updateTimeoutRef.current);
    }

    updateTimeoutRef.current = setTimeout(() => {
      captureAndUploadPreview();
    }, 3000); // 3 seconds delay after last change

    return () => {
      if (updateTimeoutRef.current) {
        clearTimeout(updateTimeoutRef.current);
      }
    };
  }, [cvId, step, cvData, props.draft]);


  return (
    <div
      className={`bg-[#F6F6F6] w-full min-h-screen flex flex-col p-[2rem] justify-around relative ${step !== 7 ? "text-[.5rem]" : "text-[1rem]"
        }  relative text-black`}
    >
      <div className="w-full relative">
        <Button
          loading={loading}
          onClick={handleDownloadPDF}
          className={`top-[5rem] right-4 z-[1] w-auto px-4 py-2 bg-secondary text-accent rounded transition-opacity duration-500 delay-300 opacity-100 hover:bg-secondary hover:opacity-80 shadow-lg text-[.8rem] ${step !== 7 ? "hidden" : "block"
            } z-100`}
        >
          Download PDF
        </Button>
      </div>
      <LoginModal step={step} isOpen={openModal} setOpenModal={setOpenModal} />

      <div
        className="w-full md:mx-[1rem] md:my-[1rem] bg-white space-y-[1rem] outline-none"
        style={{
          minHeight: "100vh",
          height: "auto",
          overflow: "visible",
        }}
        ref={pdfRef}
        contentEditable={true}
        suppressContentEditableWarning={true}
      >
        {isLoading && !biodata ? (
          <ResumeSkeleton />
        ) : type === 0 ? (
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
        ) : dynamicTemplateConfig ? (
          // ─── New JSON-Driven Template Engine ──────────────────────────
          <TemplateRenderer
            config={dynamicTemplateConfig}
            data={{
              biodata,
              socialMedias: socialMedia,
              others: skills,
              jobs,
              educationHistory: educations,
              organisations,
            } as CVData}
            languange={languange}
            image={image}
            step={step}
          />
        ) : (
          <ResumeSkeleton />
        )}
      </div>
    </div>
  );
}

