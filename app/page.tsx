import Image from "next/image";
import Button from "./component/buttons/Button";
import { getCategorisedArticles } from "@/lib/article";
import HeroSection from "./component/landing/HeroSection";
import FAQSection from "./component/landing/FAQSection";
import ArticleSection from "./component/landing/ArticleSection";
import HomeNavbar from "./component/landing/HomeNavbar";
import type { Metadata } from "next";

export const revalidate = 3600; // revalidate every hour

export const metadata: Metadata = {
  title: "Buat CV Profesional Gratis dalam 5 Menit | BuatCV.id",
  description:
    "Buat CV profesional, menarik, dan ATS-friendly secara gratis hanya dalam 5 menit. Tanpa ribet, langsung download PDF siap kirim ke perusahaan impian.",
  keywords: [
    "buat cv gratis",
    "cv profesional",
    "cv ats friendly",
    "contoh cv",
    "buat cv online",
    "cv lamaran kerja",
  ],
  openGraph: {
    title: "Buat CV Profesional Gratis dalam 5 Menit | BuatCV.id",
    description:
      "Platform paling mudah untuk membuat CV ATS-friendly secara gratis. Dilengkapi dengan masukan AI dan template modern.",
    images: ["/hero.png"],
  },
};

export default function Home() {
  const allArticles = getCategorisedArticles();

  // Trim articles to top 3 per category to minimize payload size
  const articles = Object.keys(allArticles).reduce(
    (acc, category) => {
      acc[category] = allArticles[category].slice(0, 3);
      return acc;
    },
    {} as Record<string, (typeof allArticles)[string]>,
  );

  const faqData = [
    {
      question: "Kenapa CV Penting?",
      answer:
        "CV penting karena menjadi dokumen pertama yang dilihat oleh recruiter. CV yang baik meningkatkan peluang dipanggil interview.",
    },
    {
      question: "Apakah bisa bikin CV di PDF",
      answer:
        "Kamu bisa buat CV di word dan simpan dalam format PDF atau tinggal lengkapi informasi diri di website ini (buatcv.id) tinggal download, formatnya sudah PDF",
    },
    {
      question: "Bikin CV pakai aplikasi apa?",
      answer:
        "Beberapa aplikasi yang sering dipakai untuk buat CV di HP adalah Canva dan Microsoft Word, tapi dengan adanya buatcv.id kamu bisa buat cv lebih mudah lagi, karena tidak perlu skill desain dan skill mengetik di word kamu bisa buat CV dengan lebih cepat, tinggal lengkapi data diri lalu download",
    },
    {
      question: "Di mana saya bisa menulis CV gratis?",
      answer:
        "Kebanyakan orang menggunakan canva dan word, tapi kami punya alternatif lain yaitu buatcv.id, aplikasi website yang lebih mudah digunakan daripada canva dan word karena khusus dibuat untuk memudahkan teman-teman membuat CV yang terarah dan ramah ATS (sistem yang digunakan HR untuk mengsortir CV secara otomatis)",
    },
  ];

  return (
    <div className="min-h-screen relative px-[1rem]">
      {/* ── Navbar ─────────────────────────────────────────────────────────── */}
      <HomeNavbar />

      {/* section one */}
      <HeroSection />

      {/* section 3 - Fitur */}
      <section className="w-full py-[3rem] relative text-accent ">
        <div className="space-y-[1rem] flex justify-center">
          <div className="space-y-[.7rem]">
            <div className="w-full justify-center flex">
              <div className="w-[50%] bg-white text-[.8rem] border-[1px] rounded-full py-[.5rem] px-[1rem] text-accent text-center">
                Fitur
              </div>
            </div>
            <h2 className="md:text-[1.8rem] text-[1.3rem]  text-accent tracking-tighter font-medium ">
              Manfaat Aplikasi Ini
            </h2>
          </div>
        </div>
        <div className="w-full justify-center flex md:py-[3.5rem] py-[1rem]">
          <div className="w-[80%]">
            <div className="grid md:grid-cols-2 text-[.8rem] gap-[2rem] items-center">
              <div className="w-full h-auto order-1 md:order-2">
                <Image
                  src="/landing-page/4.png"
                  alt="Fitur BuatCV.id"
                  width={500}
                  height={500}
                  className="w-full h-auto"
                  sizes="(max-width: 768px) 100vw, 500px"
                  loading="lazy"
                />
              </div>
              <div className="space-y-[2.5rem] order-2 md:order-1">
                <div className="flex space-x-[1rem]">
                  <div className="w-4 h-4 border border-[#E9E9E9] flex items-center justify-center rounded-sm text-xs text-green-600">
                    ✓
                  </div>
                  <p>Buat Banyak CV Dengan Mudah dan Cepat</p>
                </div>
                <div className="flex space-x-[1rem]">
                  <div className="w-4 h-4 border border-[#E9E9E9] flex items-center justify-center rounded-sm text-xs text-green-600">
                    ✓
                  </div>
                  <p>Pilih Template Yang ATS Friendly</p>
                </div>
                <div className="flex space-x-[1rem]">
                  <div className="w-4 h-4 border border-[#E9E9E9] flex items-center justify-center rounded-sm text-xs text-green-600">
                    ✓
                  </div>
                  <p>Simpan DAN Edit CV Kapan Saja</p>
                </div>
                <div className="flex space-x-[1rem]">
                  <div className="w-4 h-4 border border-[#E9E9E9] flex items-center justify-center rounded-sm text-xs text-green-600">
                    ✓
                  </div>
                  <p>Diberi Masukan Oleh AI</p>
                </div>
                <div className="flex space-x-[1rem]">
                  <div className="w-4 h-4 border border-[#E9E9E9] flex items-center justify-center rounded-sm text-xs text-green-600">
                    ✓
                  </div>
                  <p>Upload CV Lama Langsung Edit</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* section 3 - Founder */}
      <section className="w-full py-[3rem] relative text-accent ">
        <div className="space-y-[1rem] flex justify-center w-full ">
          <div className="space-y-[.7rem]">
            <div className="w-full md:justify-left flex justify-center">
              <div className="w-[50%] bg-white text-[.8rem] border-[1px] rounded-full py-[.5rem] px-[1rem] text-accent text-center">
                Founder
              </div>
            </div>
            <h2 className="md:text-[1.8rem] text-[1.3rem] text-accent tracking-tighter font-medium pb-[2rem] md:pb-0">
              Muh. Agung Haeruddin
            </h2>
          </div>
        </div>
        <div className="w-full justify-center flex">
          <div className="w-[80%]">
            <div className="md:flex space-x-[2rem] text-[.8rem] ">
              <div className="md:w-[30%] w-full">
                <Image
                  src="/founder.png"
                  alt="Founder BuatCV.id"
                  width={500}
                  height={500}
                  className="w-full h-auto object-cover rounded-2xl"
                  sizes="(max-width: 768px) 100vw, 30vw"
                  loading="lazy"
                />
              </div>

              <div className="flex-1 max-w-2xl md:py-[1rem] space-y-[2.5rem] md:pl-[1.7rem] md:text-[.8rem] text-[.6rem]">
                <div>
                  <p className="text-gray-700 leading-relaxed">
                    <span>
                      Berawal dari pengalaman pribadi sering ditolak interview
                      karena CV yang kurang menarik, saya sadar banyak pencari
                      kerja di Indonesia mengalami hal yang sama. Dari situlah
                      lahir buatcv.id — sebuah platform yang membantu siapa saja
                      membuat CV profesional dengan cara yang lebih mudah.
                    </span>
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* section 2 - Masalah */}
      <section className="w-full py-[3rem] relative text-accent ">
        <div className="space-y-[1rem] flex justify-center">
          <div className="space-y-[.7rem]">
            <div className="w-full justify-center flex">
              <div className="w-[50%] bg-white md:text-[.8rem] text-[.6rem] border-[1px] rounded-full py-[.5rem] px-[1rem] text-accent text-center">
                Pertanyaan
              </div>
            </div>
            <h2 className="md:text-[1.8rem] text-[1.3rem] text-accent tracking-tighter font-medium text-center">
              Pernah Rasakan Masalah Ini?
            </h2>
          </div>
        </div>
        <div className="w-full justify-center flex py-[2rem]">
          <div className="w-[80%] grid md:grid-cols-3 grid-cols-1 gap-[1.5rem]">
            <div className=" py-[1.5rem] px-[1.8rem] rounded-[20px] border-[#E9E9E9] border-[1px] bg-white">
              <h3 className="md:text-[1.3rem] text-[.8rem] tracking-tighter">
                Kirim Banyak CV Ke Banyak Perusahaan
              </h3>
              <Image
                src="/landing-page/1.png"
                alt="Masalah 1"
                width={300}
                height={300}
                className="py-[2rem] w-full h-auto"
                sizes="(max-width: 768px) 100vw, 300px"
                loading="lazy"
              />
              <p className="text-[.5rem]">
                Ada Peluang Kerjaan Baru Tapi CV Belum Update
              </p>
            </div>
            <div className="py-[1.5rem] px-[1.8rem] rounded-[20px] border-[#E9E9E9] border-[1px] bg-white">
              <h3 className="md:text-[1.3rem] text-[.8rem] tracking-tighter">
                Mau Update CV Tapi Tidak Punya Waktu
              </h3>
              <Image
                src="/landing-page/3.png"
                alt="Masalah 2"
                width={300}
                height={300}
                className="py-[2rem] w-full h-auto"
                sizes="(max-width: 768px) 100vw, 300px"
                loading="lazy"
              />
              <p className="text-[.5rem]">
                Sudah Kirim Banyak CV Tapi Belum Dipanggil Interview
              </p>
            </div>
            <div className="py-[1.5rem] px-[1.8rem] rounded-[20px] border-[#E9E9E9] border-[1px] bg-white">
              <h3 className="md:text-[1.3rem] text-[.8rem] tracking-tighter">
                Mau Buat CV Tapi Bingung Diisi Apa
              </h3>
              <Image
                src="/landing-page/2.png"
                alt="Masalah 3"
                width={300}
                height={300}
                className="py-[2rem] w-full h-auto"
                sizes="(max-width: 768px) 100vw, 300px"
                loading="lazy"
              />
              <p className="text-[.5rem]">
                Mau mulai buat CV tapi bingung mau isi apa, susunan kalimat yang
                menarik.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* section template */}
      <section className="w-full py-[3rem] relative text-accent ">
        <div className="space-y-[1rem] flex justify-center">
          <div className="space-y-[.7rem]">
            <div className="w-full justify-center flex">
              <div className="w-[50%] bg-white text-[.8rem] border-[1px] rounded-full py-[.5rem] px-[1rem] text-accent text-center">
                Template
              </div>
            </div>
            <h2 className="md:text-[1.8rem] text-[1.3rem] text-accent tracking-tighter font-medium ">
              Berikut Template Kami
            </h2>
          </div>
        </div>
        <div className="w-full justify-center flex md:py-[3.5rem] py-[1rem]">
          <div className="w-[80%]">
            <div className="grid md:grid-cols-2 text-[.8rem] gap-[2rem]">
              <div className="p-[1rem] bg-white bg-opacity-5 border rounded-[20px] shadow-md overflow-hidden group">
                <Image
                  src="/template/1.jpg"
                  alt="Template Preview 1"
                  width={500}
                  height={700}
                  className="w-full h-auto rounded-[20px] object-cover md:block transform transition-transform duration-300 ease-in-out group-hover:scale-110"
                  sizes="(max-width: 768px) 100vw, 500px"
                  loading="lazy"
                />
              </div>
              <div className="p-[1rem] bg-white bg-opacity-5 border rounded-[20px] shadow-md overflow-hidden group">
                <Image
                  src="/template/2.jpg"
                  alt="Template Preview 2"
                  width={500}
                  height={700}
                  className="w-full h-auto rounded-[20px] object-cover md:block transform transition-transform duration-300 ease-in-out group-hover:scale-110"
                  sizes="(max-width: 768px) 100vw, 500px"
                  loading="lazy"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <FAQSection faqData={faqData} />

      {/* section Article */}
      <ArticleSection articles={articles} />

      {/* CTA Section */}
      <section className="bg-gradient-to-t from-[#b3ffdb] background-opacity-0 to-[#E6FBF1] px-[2rem] flex justify-center py-[5rem] rounded-md mb-[.1rem]">
        <div>
          <div className="w-full md:justify-left justify-center flex">
            <div className="md:w-[25%] bg-white text-[.8rem] border-[1px] rounded-full py-[.5rem] px-[1rem] text-accent text-center">
              Mulai buat CV
            </div>
          </div>
          <div className="py-[2rem] w-full flex justify-center">
            <h2 className="md:text-[1.8rem] text-[1.5rem] text-accent tracking-tighter font-medium text-center md:w-[70%]">
              Dapatkan Pekerjaan Impianmu Dengan CV Yang Lebih Siap
            </h2>
          </div>
          <div className="w-full justify-center flex">
            <Button
              className="font-medium px-[5rem] py-[.6rem] bg-secondary"
              // Interactive part: This button will need client-side logic if we want to handle loading/navigation here.
              // For simplicity, let's keep it basic or move to a client component if needed.
              // Actually, children buttons in Server Components can still have onClick if they are Client Components themselves.
              // Button is a Client Component, so this is fine.
            >
              Coba Dulu
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
