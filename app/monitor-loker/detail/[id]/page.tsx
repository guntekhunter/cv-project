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
  const param = useParams();

  const route = useRouter();

  useEffect(() => {
    const fetchData = async () => {
      const data = {
        aplication_id: param.id,
      };

      try {
        const res = await getAplicationCv(data);

        if (!res) return;

        console.log(res?.data.status);
        setIsCv(res?.data.status);

        setCvId(res?.data.cv.id);

        setType(res?.data.cv.type);

        if (res?.data?.biodata?.photo) {
          setImage(res?.data.biodata.photo ?? "");
        }

        setBiodata(res?.data.biodata);

        if (res?.data.socialMedias) {
          setSocialMedia(res?.data.socialMedias);
        }

        setSkills(res?.data.others);
        setJobs(res?.data.jobs);
        setEducation(res?.data.educations);
        setOrganisations(res?.data.organisations);
        setLaguange(res?.data.cv.languange);

        const theLanguange = res?.data.cv.languange;

        // 🔹 Group "others" data safely
        const othersData = res?.data.others ?? [];
        const grouped: Record<string, Record<string, string[]>> = {};

        othersData.forEach(
          ({
            name,
            type,
            year,
          }: {
            name: string;
            type: string;
            year?: string;
          }) => {
            const safeYear = year && year !== "undefined" ? year : "";
            if (!grouped[safeYear]) grouped[safeYear] = {};
            if (!grouped[safeYear][type]) grouped[safeYear][type] = [];
            grouped[safeYear][type].push(name);
          }
        );

        const typeLabels: Record<string, string> = {
          hard_skils:
            theLanguange === "inggris" ? "Hard Skills" : "Keahlian Teknis",
          soft_skils:
            theLanguange === "inggris" ? "Soft Skills" : "Keahlian Nonteknis",
          certificate:
            theLanguange === "inggris" ? "Certificate" : "Sertifikat",
          hoby: theLanguange === "inggris" ? "Hobby" : "Hobi",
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
              const yearText = year ? ` (${year})` : "";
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
              const title = year ? `${label} (${year})` : label;

              outputUi.push({
                title,
                items: names.join(", "),
              });
            });
          });

        setGroupedSkillsUi(outputUi);
      } catch (error) {
        console.error(error);
      }
    };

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
        const res = await getUserCv(data);
        console.log(res, "coba ini");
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

  const generateCV = async () => {
    try {
      setLoadingStep("Mengambil data CV...");

      const receivedChunks = [];
      const totalExpectedChunks = 1000;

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
      setLoading(true);

      // 🧩 Fetch fresh CV data first
      const data = { aplication_id: param.id };
      const res = await getAplicationCv(data);
      console.log(res, "cobaaaaa");
      if (!res) return;

      // ✅ Extract data
      setIsCv(res?.data.status);
      const cvType = res?.data.cv?.type ?? 0;
      setType(cvType);

      const biodata = res?.data.biodata ?? {};
      const image = biodata?.photo ?? "";
      const socialMedias = res?.data.socialMedias ?? [];
      const others = res?.data.others ?? [];
      const jobs = res?.data.jobs ?? [];
      const educations = res?.data.educations ?? [];
      const organisations = res?.data.organisations ?? [];
      const languange = res?.data.cv?.languange ?? "indonesia";

      // 🧠 Group skills data (same logic from your useEffect)
      const grouped: Record<string, Record<string, string[]>> = {};
      others.forEach(
        ({
          name,
          type,
          year,
        }: {
          name: string;
          type: string;
          year?: string;
        }) => {
          const safeYear = year && year !== "undefined" ? year : "";
          if (!grouped[safeYear]) grouped[safeYear] = {};
          if (!grouped[safeYear][type]) grouped[safeYear][type] = [];
          grouped[safeYear][type].push(name);
        }
      );

      const typeLabels: Record<string, string> = {
        hard_skils: languange === "inggris" ? "Hard Skills" : "Keahlian Teknis",
        soft_skils:
          languange === "inggris" ? "Soft Skills" : "Keahlian Nonteknis",
        certificate: languange === "inggris" ? "Certificate" : "Sertifikat",
        hoby: languange === "inggris" ? "Hobby" : "Hobi",
      };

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
            const yearText = year ? ` (${year})` : "";
            const nameList = Array.isArray(names)
              ? names.join(", ")
              : String(names);
            output.push(`${label}${yearText}: ${nameList}`);
          });
        });

      // ✅ Set states (optional if used elsewhere)
      setBiodata(biodata);
      setSocialMedia(socialMedias);
      setSkills(others);
      setJobs(jobs);
      setEducation(educations);
      setOrganisations(organisations);
      setLaguange(languange);
      setGroupedSkills(output);

      // 🧩 Generate PDF based on type
      if ((cvType === 0 || cvType === 1) && image) {
        const base64Image = await getBase64FromUrl(image);

        if (cvType === 0) {
          generatePdfTextBased({
            biodata: { ...biodata, photo: base64Image },
            socialMedia: socialMedias,
            groupedSkills: output,
            jobs,
            educations,
            organisations,
            languange,
          });
        } else if (cvType === 1) {
          generatePdfTextBased2({
            biodata: { ...biodata, photo: base64Image },
            socialMedia: socialMedias,
            groupedSkills: output,
            jobs,
            educations,
            organisations,
            languange,
          });
        }
      } else if (cvType === 2) {
        generatePdfTextBased3({
          biodata,
          socialMedia: socialMedias,
          groupedSkills: output,
          jobs,
          educations,
          organisations,
          languange,
        });
      }
    } catch (error) {
      console.error("Error during PDF generation:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (e: any) => {
    localStorage.setItem("cv_id", e);
    console.log(cvId, "coba");
    localStorage.setItem("cv_new_id", `${cvId}`);
    route.push("/pilih-template");
  };

  console.log(cvId, "COBA YANG INI");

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
          <h1 className="font-medium text-[1rem]">CV dan Surat Lamaran</h1>
          {isCv && (
            <div className="grid grid-cols-2 gap-[1rem]">
              <div className="p-[.5rem] border-gray-300 border rounded-md space-y-[.5rem]">
                <div className="bg-[#F5FAF2] rounded-md flex items-center justify-center py-[1rem]">
                  <Image
                    src="/icons/pdf.png"
                    alt="pdf"
                    width={500}
                    height={500}
                    className="w-[3rem]"
                  />
                </div>
                <p className="text-[.6rem]">CV</p>
                <div className="grid grid-cols-2 gap-[.5rem]">
                  <MainButton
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
              {/* <div className="p-[.5rem] border-gray-300 border rounded-md space-y-[.5rem]">
                <div className="bg-[#F5FAF2] rounded-md flex items-center justify-center py-[1rem]">
                  <Image
                    src="/icons/pdf.png"
                    alt="pdf"
                    width={500}
                    height={500}
                    className="w-[3rem]"
                  />
                </div>
                <p className="text-[.6rem]">Surat Lamaran</p>
                <div className="grid grid-cols-2 gap-[.5rem]">
                  <MainButton className="py-1 rounded-md bg-secondary border-accent border-[1px] px-[.4rem]">
                    Download
                  </MainButton>
                  <MainButton className="py-1 rounded-md bg-[#FFE331] border-accent border-[1px] px-[.4rem]">
                    Edit
                  </MainButton>
                </div>
              </div> */}
            </div>
          )}
          <div className="flex space-x-[1rem]">
            <MainButton
              className="py-1 rounded-md bg-secondary border-accent border-[1px]"
              onClick={generateCV}
            >
              Buat CV & Surat Lamaran
            </MainButton>
          </div>
        </div>
      </div>
    </div>
  );
}
