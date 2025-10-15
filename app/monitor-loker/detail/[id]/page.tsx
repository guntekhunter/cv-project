"use client";
import Button from "@/app/component/buttons/Button";
import MainButton from "@/app/component/buttons/MainButton";
import LoadingSkeleton from "@/app/component/loading/LoadingSkeleton";
import { addNewCv } from "@/app/fetch/add/fetch";
import { editAplications } from "@/app/fetch/edit/fetch";
import {
  getAiStreaming,
  getAplication,
  getUserCv,
} from "@/app/fetch/get/fetch";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export default function Page(props: any) {
  const [data, setData] = useState<any>({});
  const [job, setJob] = useState<any>({});
  const [openModal, setOpenModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState<string | null>(null);
  const [chunkProgress, setChunkProgress] = useState<number>(0);
  const [message, setMessage] = useState("");
  const [required, setRequired] = useState("");
  const [languange, setLanguange] = useState("indonesia");
  const [pdfString, setPdfString] = useState("");
  const [userId, setUserId] = useState<number>(0);
  const param = useParams();

  const route = useRouter();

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

      //       const fullResponse = `{
      //   "status": true,
      //   "biodata": {
      //     "name": "Agung Haeruddin",
      //     "professional_summary": "Seorang desainer interior dengan ketertarikan pada desain modern minimalis dan pengalaman dalam proyek residensial serta komersial.",
      //     "myemail": "agung@example.com",
      //     "address": "Jl. Perintis Kemerdekaan No. 45, Makassar",
      //     "no_hp": "08123456789"
      //   },
      //   "cvData": {
      //     "id": 1277,
      //     "cv_name": "CV_Interior_Designer",
      //     "user_id": 3,
      //     "languange": "indonesia"
      //   },
      //   "educations": [
      //     {
      //       "school_name": "Universitas Muslim Indonesia",
      //       "major": "Teknik Informatika",
      //       "ipk": "3.85",
      //       "education_type": "S1",
      //       "school_address": "Makassar, Sulawesi Selatan",
      //       "start_date": "2019-08-01",
      //       "end_date": "2023-07-15"
      //     }
      //   ],
      //   "jobs": [
      //     {
      //       "company_name": "PT Pevesindo Bone",
      //       "company_address": "Makassar",
      //       "job_name": "UI/UX Designer",
      //       "job_type": "Full-Time",
      //       "company_description": "Perusahaan material interior yang fokus pada inovasi plafon PVC dan panel dinding.",
      //       "responsibility": "Merancang antarmuka aplikasi internal dan mengembangkan pengalaman pengguna."
      //     }
      //   ],
      //   "organisations": [
      //     {
      //       "organisation_name": "Himpunan Mahasiswa Teknik Informatika",
      //       "address": "Makassar",
      //       "division": "Kreatif",
      //       "type": "Organisasi Mahasiswa",
      //       "responsibility": "Mengatur acara desain dan pelatihan teknologi.",
      //       "start_date": "2020-01-01",
      //       "end_date": "2022-12-31"
      //     }
      //   ],
      //   "others": [
      //     {
      //       "type": "Sertifikasi",
      //       "name": "UI/UX Design Essentials",
      //       "year": "2023",
      //       "profider": "Dicoding Indonesia"
      //     },
      //     {
      //       "type": "Keahlian",
      //       "name": "Adobe Photoshop",
      //       "year": "2022",
      //       "profider": "Self-taught"
      //     }
      //   ],
      //   "socialMedias": [
      //     {
      //       "name": "LinkedIn",
      //       "link_or_number": "linkedin.com/in/agunghaeruddin"
      //     },
      //     {
      //       "name": "WhatsApp",
      //       "link_or_number": "08123456789"
      //     }
      //   ]
      // }
      // `;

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
        },
      };

      console.log(merged, "ini gabungan sebelum ke database");

      setLoadingStep("Menyimpan data ke database...");
      let id = null;

      try {
        const res = await addNewCv(merged);
        id = String(res?.data.cv_id);
        localStorage.setItem("cv_new_id", id);
        localStorage.setItem("is-create-by-ai", "true");
      } catch (err) {
        console.error("Gagal menyimpan CV:", err);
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
          job_id: param.id,
        };
        const res = await getUserCv(data);
      } catch (error) {
        console.log(error);
      } finally {
      }
    };
  }, []);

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
          <div className="fleassd"></div>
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
