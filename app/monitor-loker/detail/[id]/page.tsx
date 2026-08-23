"use client";
import Button from "@/app/component/buttons/Button";
import MainButton from "@/app/component/buttons/MainButton";
import LoadingSkeleton from "@/app/component/loading/LoadingSkeleton";
import { addNewCv } from "@/app/fetch/add/fetch";
import { editAplications } from "@/app/fetch/edit/fetch";
import {
  getAiStreaming,
  getAplication,
  getAplicationCv,
  getUserCv,
} from "@/app/fetch/get/fetch";
import { generatePdfTextBased } from "@/app/function/template/generatePdfTextBased";
import { generatePdfTextBased2 } from "@/app/function/template/generatePdfTextBased2";
import { generatePdfTextBased3 } from "@/app/function/template/generatePdfTextBased3";
import Image from "next/image";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { FileText } from "lucide-react";
import One from "@/app/component/cv-template/One";
import Two from "@/app/component/cv-template/Two";
import Three from "@/app/component/cv-template/Three";
import dynamic from "next/dynamic";
import { useCvs } from "@/hook/useCvs";

const AssignCvModal = dynamic(() => import("@/app/component/modal/AssignCvModal"), {
  ssr: false,
});

export default function Page(props: any) {
  const [biodata, setBiodata] = useState<any>(null);
  const [data, setData] = useState<any>({});
  const [job, setJob] = useState<any>({});
  const [openModal, setOpenModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState<string | null>(null);
  const [chunkProgress, setChunkProgress] = useState<number>(0);
  const [message, setMessage] = useState("");
  const [required, setRequired] = useState("");
  const [pdfString, setPdfString] = useState("");
  const [userId, setUserId] = useState<number>(0);
  const [type, setType] = useState(0 || null);
  const [isCv, setIsCv] = useState(false);
  const [skills, setSkills] = useState<any>([]);
  const [jobs, setJobs] = useState<any>([]);
  const [educations, setEducation] = useState<any>([]);
  const [organisations, setOrganisations] = useState<any>([]);
  const [groupedSkills, setGroupedSkills] = useState<string[]>([]);
  const [groupedSkillsUi, setGroupedSkillsUi] = useState<
    { title: string; items: string }[]
  >([]);
  const [languange, setLaguange] = useState("indonesia");
  const [socialMedia, setSocialMedia] = useState<any>([]);
  const [image, setImage] = useState<string | null>(null);
  const [cvId, setCvId] = useState<number | null>(null);
  const [enabled, setEnabled] = useState(false);
  const [isLanguange, setIsLanguange] = useState(false);
  const [loadingDownload, setLoadingDownload] = useState(false);
  const [openAssignCv, setOpenAssignCv] = useState(false);
  const [debugInfo, setDebugInfo] = useState<any>(null);
  const param = useParams();

  const { cvs } = useCvs(userId, 1);

  const route = useRouter();

  const fetchData = async () => {
    try {
      const aplication_id = Array.isArray(param.id) ? param.id[0] : param.id;
      if (!aplication_id) return;

      const res = await getAplicationCv({ aplication_id });
      const apiData = res?.data;
      setDebugInfo({ aplication_id, apiData, timestamp: new Date().toISOString() });
      console.log("[fetchData] getAplicationCv response:", apiData);

      if (!apiData?.status) {
        console.warn("[fetchData] no CV found for aplication_id:", aplication_id, "error:", apiData?.error);
        return;
      }

      if (!res) return;

      const data = res.data;
      const cv = data.cv ?? {};
      const biodata = data.biodata ?? {};
      const others = data.others ?? [];
      const languange = cv.languange ?? "indonesia";

      // 🧩 Group skills more efficiently
      const grouped: Record<string, Record<string, string[]>> = Object.create(
        null
      );

      for (const { name, type, year } of others) {
        const safeYear = year && year !== "undefined" ? year : "";
        if (!grouped[safeYear]) grouped[safeYear] = {};
        if (!grouped[safeYear][type]) grouped[safeYear][type] = [];
        grouped[safeYear][type].push(name);
      }

      const typeLabels: Record<string, string> = {
        hard_skils: languange === "inggris" ? "Hard Skills" : "Keahlian Teknis",
        soft_skils: languange === "inggris" ? "Soft Skills" : "Keahlian Nonteknis",
        certificate: languange === "inggris" ? "Certificate" : "Sertifikat",
        hoby: languange === "inggris" ? "Hobby" : "Hobi",
      };

      // 🔹 Single pass to generate both text and UI outputs
      const sortedYears = Object.keys(grouped).sort();
      const output: string[] = [];
      const outputUi: { title: string; items: string }[] = [];

      for (const yearKey of sortedYears) {
        const types = grouped[yearKey];
        const year =
          yearKey && yearKey !== "undefined" && yearKey !== "null"
            ? yearKey
            : "";

        for (const [type, names] of Object.entries(types)) {
          const label = typeLabels[type.toLowerCase()] || type;
          const yearText = year ? ` (${year})` : "";
          const nameList = Array.isArray(names)
            ? names.join(", ")
            : String(names);

          output.push(`${label}${yearText}: ${nameList}`);
          outputUi.push({
            title: `${label}${yearText}`,
            items: nameList,
          });
        }
      }

      // ⚡️ Batch all state updates at once to reduce re-renders
      setIsCv(data.status);
      setCvId(cv.id ?? 0);
      setType(cv.type ?? 0);
      setImage(biodata.photo ?? "");
      setBiodata(biodata);
      setSocialMedia(data.socialMedias ?? []);
      setSkills(others);
      setJobs(data.jobs ?? []);
      setEducation(data.educations ?? []);
      setOrganisations(data.organisations ?? []);
      setLaguange(languange);
      setGroupedSkills(output);
      setGroupedSkillsUi(outputUi);
    } catch (error) {
      console.error("Error fetching CV data:", error);
    }
  };


  useEffect(() => {
    fetchData();
  }, [param.id]);


  useEffect(() => {
    const fetch = async () => {
      try {
        const storedUser = localStorage.getItem("user");
        if (!storedUser) {
          setMessage("User not logged in");
          return;
        }
        const userIds = parseInt(storedUser, 10);
        setUserId(userIds);

        const data = {
          user_id: userIds,
        };
        console.log(data, "datanya");
        const res = await getUserCv(data);

        console.log(res?.data, "ini resnya");
        const d = res?.data;
        const b = d?.biodata;
        const j = d?.jobs || [];
        const o = d?.organisations || [];
        const e = d?.educations || [];
        const sk = d?.others || [];
        const s = d?.socialMedias || [];

        let txt = `
BIODATA
Nama: ${b?.name || "-"}
Deskripsi: ${b?.professional_summary || "-"}
Email: ${b?.myemail || "-"}
Alamat: ${b?.address || "-"}
Nomor HP: ${b?.no_hp || "-"}

PENGALAMAN KERJA
${
  j.length
    ? j
        .map(
          (
            x: any,
            i: any
          ) => `${i + 1}. ${x.job_name} di ${x.company_name} (${x.job_type})
Alamat: ${x.company_address}
Deskripsi: ${x.company_description}
Tanggung Jawab: ${x.responsibility}`
        )
        .join("\n\n")
    : "Tidak ada"
}

ORGANISASI
${
  o.length
    ? o
        .map(
          (x: any, i: any) => `${i + 1}. ${x.organisation_name} (${x.type})
Divisi: ${x.division}
Alamat: ${x.address}
Tanggung Jawab: ${x.responsibility}
Periode: ${x.start_date}-${x.end_date}`
        )
        .join("\n\n")
    : "Tidak ada"
}

PENDIDIKAN
${
  e.length
    ? e
        .map(
          (x: any, i: any) => `${i + 1}. ${x.school_name} (${x.education_type})
Jurusan: ${x.major}
IPK: ${x.ipk}
Alamat: ${x.school_address}
Periode: ${x.start_date}-${x.end_date}`
        )
        .join("\n\n")
    : "Tidak ada"
}

KEAHLIAN
${
  sk.length
    ? sk
        .map(
          (x: any, i: any) => `${i + 1}. ${x.name}
Jenis: ${x.type}
Tahun: ${x.year}
Penyelenggara: ${x.profider}`
        )
        .join("\n\n")
    : "Tidak ada"
}

MEDIA SOSIAL
${s.length ? s.map((x: any, i: any) => `${i + 1}. ${x.name}: ${x.link_or_number}`).join("\n") : "Tidak ada"}
`;

        setPdfString(txt);
      } catch (error) {
        console.log(error);
      } finally {
        console.log("uhhuy");
      }
    };
    fetch();
  }, []);

  useEffect(() => {
    const fetch = async () => {
      const idParam = param.id;

      // ✅ Safely handle id type
      if (!idParam) return; // prevent running if undefined

      const id = Array.isArray(idParam) ? idParam[0] : idParam; // ensure it's a string
      const res = await getAplication(id);

      setData(res?.data.data);
      setJob(res?.data.data.job);
      setRequired(
        `perusahaan:${res?.data.data.job.company} , deskripsi pekerjaan: ${res?.data.data.job.description}, posisi: ${res?.data.data.job.title}`
      );
    };

    fetch();
  }, [param.id]);

  const changeStatus = async (id: string, status: string) => {
    setLoading(true);
    const payload = {
      id,
      status,
    };
    try {
      const res = await editAplications(payload);
      setData(res?.data.updated);
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
      setOpenModal(false);
    }
  };

  console.log(languange, "berbahasalah");

  const generateCV = async () => {
    try {
      setLoadingStep("Mengambil data CV...");

      const receivedChunks = [];
      const totalExpectedChunks = 1000;

      console.log(languange, "ini bahasanya");

      const fullResponse = await getAiStreaming(
        pdfString,
        required,
        languange,
        (chunk) => {
          receivedChunks.push(chunk);
          const progress = Math.min(
            (receivedChunks.length / totalExpectedChunks) * 100,
            100
          );
          setChunkProgress(Math.floor(progress));
          setLoadingStep(`Tunggu Sebentar... ${Math.floor(progress)}%`);
        }
      );

      setLoadingStep("Menyiapkan CV...");

      let parsed;
      try {
        parsed = JSON.parse(fullResponse);
      } catch (err) {
        console.error("Gagal memproses JSON:", err);
        return;
      }

      const merged = {
        ...parsed,
        user_id: userId,
        job_id: param.id,
        cvData: {
          ...parsed.cvData,
          languange: languange,
          type: 2,
        },
      };

      setLoadingStep("Menyimpan data ke database...");
      let id = null;

      try {
        const res = await addNewCv(merged);
        id = String(res?.data.cv_id);
        localStorage.setItem("cv_new_id", id);
        localStorage.setItem("is-create-by-ai", "true");
      } catch (err) {
        console.error("Gagal menyimpan CV:", err);
      } finally {
        setIsCv(true);
      }

      setLoadingStep("Selamat CVmu jadi ....");
      // props.setIsOpen(false);
    } catch (err) {
      console.error("Error creating CV:", err);
    } finally {
      setLoadingStep(null);
      console.log("Selesai");
    }
  };

  const handleDownloadPDF = async () => {
    setLoadingDownload(true);
    const getBase64FromUrl = async (url: string): Promise<string> => {
      const res = await fetch(url);
      const blob = await res.blob();
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result as string);
        reader.onerror = reject;
        reader.readAsDataURL(blob);
      });
    };

    try {
      // 🧩 Fetch data once
      const res = await getAplicationCv({ aplication_id: param.id });
      if (!res) return;

      const data = res.data;
      const cv = data.cv ?? {};
      const biodata = data.biodata ?? {};
      const image = biodata.photo ?? "";
      const languange = cv.languange ?? "indonesia";

      // 🧠 Precompute everything in local variables (no re-renders yet)
      const socialMedias = data.socialMedias ?? [];
      const others = data.others ?? [];
      const jobs = data.jobs ?? [];
      const educations = data.educations ?? [];
      const organisations = data.organisations ?? [];

      // Group skills
      const grouped: Record<string, Record<string, string[]>> = {};
      for (const { name, type, year } of others) {
        const safeYear = year && year !== "undefined" ? year : "";
        grouped[safeYear] ||= {};
        grouped[safeYear][type] ||= [];
        grouped[safeYear][type].push(name);
      }

      const typeLabels: Record<string, string> = {
        hard_skils: languange === "inggris" ? "Hard Skills" : "Keahlian Teknis",
        soft_skils:
          languange === "inggris" ? "Soft Skills" : "Keahlian Nonteknis",
        certificate: languange === "inggris" ? "Certificate" : "Sertifikat",
        hoby: languange === "inggris" ? "Hobby" : "Hobi",
      };

      const groupedSkills = Object.keys(grouped)
        .sort()
        .flatMap((yearKey) => {
          const year =
            yearKey && yearKey !== "undefined" && yearKey !== "null"
              ? ` (${yearKey})`
              : "";
          return Object.entries(grouped[yearKey]).map(([type, names]) => {
            const label = typeLabels[type.toLowerCase()] || type;
            return `${label}${year}: ${names.join(", ")}`;
          });
        });

      // 🧩 Generate PDF directly (skip re-render until done)
      const cvType = cv.type ?? 0;
      let base64Image = "";

      if ((cvType === 0 || cvType === 1) && image) {
        base64Image = await getBase64FromUrl(image);
      }

      const pdfData = {
        biodata: base64Image ? { ...biodata, photo: base64Image } : biodata,
        socialMedia: socialMedias,
        groupedSkills,
        jobs,
        educations,
        organisations,
        languange,
      };

      // Choose generator based on cvType
      switch (cvType) {
        case 0:
          await generatePdfTextBased(pdfData);
          break;
        case 1:
          await generatePdfTextBased2(pdfData);
          break;
        case 2:
          await generatePdfTextBased3(pdfData);
          break;
        default:
          await generatePdfTextBased(pdfData);
          break;
      }

      // ✅ Only now update React state once
      setIsCv(data.status);
      setType(cvType);
      setBiodata(biodata);
      setSocialMedia(socialMedias);
      setSkills(others);
      setJobs(jobs);
      setEducation(educations);
      setOrganisations(organisations);
      setLaguange(languange);
      setGroupedSkills(groupedSkills);
    } catch (error) {
      console.error("Error during PDF generation:", error);
    } finally {
      setLoadingDownload(false);
    }
  };

  const handleEdit = (e: any) => {
    localStorage.setItem("cv_id", e);
    console.log(cvId, "coba");
    localStorage.setItem("cv_new_id", `${cvId}`);
    route.push("/pilih-template");
  };

  const handleLanguange = () => {
    setEnabled(!enabled);
  };

  useEffect(() => {
    if (!isLanguange) {
      if (enabled) {
        setLaguange("indonesia");
        localStorage.setItem("languange", "indonesia");
      } else {
        setLaguange("inggris");
        localStorage.setItem("languange", "inggris");
      }
    }
  }, [enabled, isLanguange]);

  return (
    <div className="w-full flex flex-col items-center min-h-screen bg-white md:py-[6rem] py-[4rem] text-black">
      {loadingStep && (
        <LoadingSkeleton
          loadingStep={loadingStep}
          chunkProgress={chunkProgress}
        />
      )}
      <div className="w-full rounded-lg p-6 space-y-[1rem]">
        <h1 className="font-medium text-[1rem] w-full text-center">
          Detail Loker
        </h1>
        <div className="space-y-[1rem] p-[1rem] border-gray-300 border rounded-md">
          <div>
            <p className="md:text-[1.5rem] text-[1rem] font-medium">
              {job?.company}
            </p>
            <p className="text-[.6rem] italic">{job?.title}</p>
          </div>
          <p className="text-[.6rem]">{job?.description}</p>
          <MainButton
            onClick={() => setOpenModal(!openModal)}
            className={`px-6 py-1 ring-1 ring-accent text-accent text-[.7rem] relative rounded-md ${
              data.status === "dikirim"
                ? "bg-blue-200"
                : data.status === "interview"
                  ? "bg-yellow-200"
                  : data.status === "ditolak"
                    ? "bg-red-200"
                    : data.status === "digosting"
                      ? "bg-gray-200"
                      : "bg-secondary"
            }`}
          >
            {data.status}
          </MainButton>

          {/* {openModal && ( */}
          {openModal && (
            // <div className="absolute right-0 top-full mt-1 w-[10rem] text-[.7rem] bg-white rounded-md shadow-lg ring-1 ring-accent ring-opacity-5 z-20">
            <div className="absolute w-[10rem] text-[.7rem] bg-white rounded-md shadow-lg ring-1 ring-accent ring-opacity-5 z-20">
              <div className="py-1 flex flex-col">
                {["dikirim", "interview", "ditolak", "digosting"].map(
                  (statusOption) => (
                    <MainButton
                      key={statusOption}
                      onClick={() => {
                        changeStatus(data.id, statusOption);
                        setLoading(true);
                      }}
                      className={`flex items-center gap-2 w-full text-left px-4 py-2 hover:bg-gray-100 text-[.6rem] ${
                        statusOption === "Ditolak"
                          ? "text-red-600"
                          : "text-gray-700"
                      }`}
                    >
                      {statusOption}
                    </MainButton>
                  )
                )}
              </div>
            </div>
          )}
        </div>
        <div className="rounded-md px-[1rem] py-[1rem] text-[.6rem] space-y-[1rem] border-gray-300 border">
          <h1 className="font-medium text-[1rem]">CV</h1>
          <div className="space-y-[.5rem] w-full flex">
            <div className={`space-y-[.5rem] ${isLanguange ? "hidden" : ""}`}>
              <div className={`flex w-full justify-center`}>
                <button
                  onClick={handleLanguange}
                  className={`w-14 h-8 flex items-center rounded-full p-1 transition-colors duration-300 ${
                    enabled ? "bg-green-500" : "bg-gray-300"
                  }`}
                >
                  <div
                    className={`bg-white w-6 h-6 rounded-full shadow-md transform transition-transform duration-300 ${
                      enabled ? "translate-x-6" : "translate-x-0"
                    }`}
                  />
                </button>
              </div>
              <p className="text-[.8rem] text-[#43214E] opacity-60 w-full text-center">
                {languange}
              </p>
            </div>
          </div>
          {isCv && (
            <div className="flex flex-col gap-[1rem] w-full">
              <div className="grid grid-cols-2 gap-[1rem]">
                <div className="p-[.5rem] border-gray-300 border rounded-md space-y-[.5rem]">
                  <div className="bg-[#F5FAF2] rounded-md flex items-center justify-center py-[1rem]">
                    <FileText className="w-12 h-12 text-green-400" />
                  </div>
                  <p className="text-[.6rem]">CV</p>
                  <div className="grid grid-cols-2 gap-[.5rem]">
                    <MainButton
                      loading={loadingDownload}
                      className="py-1 rounded-md bg-secondary border-accent border-[1px] px-[.4rem]"
                      onClick={handleDownloadPDF}
                    >
                      Download
                    </MainButton>
                    <MainButton
                      className="py-1 rounded-md bg-[#FFE331] border-accent border-[1px] px-[.4rem]"
                      onClick={() => handleEdit(cvId)}
                    >
                      Edit
                    </MainButton>
                  </div>
                </div>
              </div>
              
              <div className="w-full flex flex-col items-center justify-center py-[2rem] bg-gray-50 rounded-lg overflow-x-auto border border-gray-200">
                <div
                  className="w-[330px] md:w-[794px] bg-white shadow-lg"
                  style={{
                    transform: "scale(0.8)",
                    transformOrigin: "top center",
                    marginBottom: "-20%"
                  }}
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
                  ) : type === 1 ? (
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
          )}

          {!isCv && (
            <div className="flex space-x-[1rem]">
              <MainButton
                className="py-1 rounded-md bg-secondary border-accent border-[1px] px-[1rem]"
                onClick={() => setOpenAssignCv(true)}
              >
                Pilih CV
              </MainButton>
              <MainButton
                className="py-1 rounded-md bg-secondary border-accent border-[1px]"
                onClick={generateCV}
              >
                Buat CV
              </MainButton>
            </div>
          )}
        </div>
      </div>
      {openAssignCv && (
        <AssignCvModal
          userId={userId}
          jobId={Array.isArray(param.id) ? param.id[0] : param.id}
          onClose={() => setOpenAssignCv(false)}
          onSuccess={(cvItem: any) => {
            setOpenAssignCv(false);

            if (!cvItem) {
              // Fallback: re-fetch from API
              fetchData();
              return;
            }

            // Directly update page state from the selected CV item
            // so the CV preview shows immediately without another API call
            const personalData = Array.isArray(cvItem.PersonalData)
              ? cvItem.PersonalData[0]
              : cvItem.PersonalData;

            const social = personalData?.SocialMedia ?? [];
            const others = cvItem.Other ?? [];
            const lang = cvItem.languange || "indonesia";

            // Build grouped skills for the CV template
            const grouped: Record<string, Record<string, string[]>> = {};
            for (const { name, type, year } of others) {
              const safeYear = year && year !== "undefined" ? year : "";
              if (!grouped[safeYear]) grouped[safeYear] = {};
              if (!grouped[safeYear][type]) grouped[safeYear][type] = [];
              grouped[safeYear][type].push(name);
            }

            const typeLabels: Record<string, string> = {
              hard_skils: lang === "inggris" ? "Hard Skills" : "Keahlian Teknis",
              soft_skils: lang === "inggris" ? "Soft Skills" : "Keahlian Nonteknis",
              certificate: lang === "inggris" ? "Certificate" : "Sertifikat",
              hoby: lang === "inggris" ? "Hobby" : "Hobi",
            };

            const output: string[] = [];
            const outputUi: { title: string; items: string }[] = [];
            for (const yearKey of Object.keys(grouped).sort()) {
              const yearText =
                yearKey && yearKey !== "undefined" && yearKey !== "null"
                  ? ` (${yearKey})`
                  : "";
              for (const [type, names] of Object.entries(grouped[yearKey])) {
                const label = typeLabels[type.toLowerCase()] || type;
                const nameList = (names as string[]).join(", ");
                output.push(`${label}${yearText}: ${nameList}`);
                outputUi.push({ title: `${label}${yearText}`, items: nameList });
              }
            }

            // Update all CV-related state at once
            setIsCv(true);
            setCvId(cvItem.id);
            setType(cvItem.type ?? 0);
            setImage(personalData?.photo ?? "");
            setBiodata(personalData);
            setSocialMedia(social);
            setSkills(others);
            setJobs(cvItem.WorkExperience ?? []);
            setEducation(cvItem.Education ?? []);
            setOrganisations(cvItem.Organisation ?? []);
            setLaguange(lang);
            setGroupedSkills(output);
            setGroupedSkillsUi(outputUi);
          }}
        />
      )}
    </div>
  );
}
