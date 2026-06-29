"use client";
import { useEffect, useRef, useState } from "react";

interface PrivacyPolicyModalProps {
  onAccept: () => void;
}

export default function PrivacyPolicyModal({ onAccept }: PrivacyPolicyModalProps) {
  const [scrolledToBottom, setScrolledToBottom] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const handleScroll = () => {
    const el = scrollRef.current;
    if (!el) return;
    const atBottom = el.scrollTop + el.clientHeight >= el.scrollHeight - 10;
    if (atBottom) setScrolledToBottom(true);
  };

  useEffect(() => {
    // In case content is short enough that no scroll is needed
    const el = scrollRef.current;
    if (!el) return;
    if (el.scrollHeight <= el.clientHeight) {
      setScrolledToBottom(true);
    }
  }, []);

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="bg-white w-full max-w-lg rounded-2xl shadow-2xl flex flex-col overflow-hidden max-h-[90vh]">
        {/* Header */}
        <div className="px-6 py-5 border-b border-gray-100 bg-gradient-to-r from-green-100 to-emerald-100">
          <div className="flex items-center gap-3">
            <div>
              <h2 className="text-base font-bold text-gray-900">Kebijakan Privasi</h2>
              <p className="text-xs text-gray-500">Baca seluruh kebijakan sebelum menyetujui</p>
            </div>
          </div>
        </div>

        {/* Scrollable Content */}
        <div
          ref={scrollRef}
          onScroll={handleScroll}
          className="flex-1 overflow-y-auto px-6 py-4 text-[13px] text-gray-700 leading-relaxed space-y-4"
          style={{ maxHeight: "52vh" }}
        >
          <p className="text-xs text-gray-400 italic">Terakhir diperbarui: 29 Juni 2026</p>

          <p>
            Selamat datang di <strong>BuatCV.id</strong>. Kami menghargai privasi Anda. Kebijakan Privasi ini menjelaskan bagaimana kami mengumpulkan, menggunakan, menyimpan, dan melindungi informasi pribadi Anda saat menggunakan layanan BuatCV.id.
          </p>
          <p>
            Dengan menggunakan BuatCV.id, Anda menyetujui pengumpulan dan penggunaan informasi sesuai dengan Kebijakan Privasi ini.
          </p>

          <div>
            <h3 className="font-semibold text-gray-900 mb-1">1. Informasi yang Kami Kumpulkan</h3>
            <p>Kami dapat mengumpulkan informasi berikut:</p>
            <ul className="list-disc list-inside mt-1 space-y-0.5 text-gray-600">
              <li>Nama lengkap dan alamat email.</li>
              <li>Informasi profil yang Anda isi secara sukarela.</li>
              <li>Data CV atau resume yang Anda buat, termasuk riwayat pendidikan, pengalaman kerja, keahlian, sertifikasi, proyek, dan informasi lain yang Anda masukkan.</li>
              <li>Informasi akun dan proses login.</li>
              <li>Informasi pembayaran yang diproses secara aman melalui penyedia layanan pembayaran kami.</li>
              <li>Informasi perangkat, browser, alamat IP, serta data penggunaan layanan.</li>
            </ul>
          </div>

          <div>
            <h3 className="font-semibold text-gray-900 mb-1">2. Bagaimana Kami Menggunakan Informasi Anda</h3>
            <p>Informasi yang kami kumpulkan digunakan untuk:</p>
            <ul className="list-disc list-inside mt-1 space-y-0.5 text-gray-600">
              <li>Membuat dan mengelola akun Anda.</li>
              <li>Menyimpan serta menghasilkan CV atau resume Anda.</li>
              <li>Memungkinkan Anda mengedit, mengunduh, dan mengelola dokumen.</li>
              <li>Memproses pembayaran layanan premium.</li>
              <li>Memberikan layanan bantuan pelanggan.</li>
              <li>Meningkatkan kualitas produk dan pengalaman pengguna.</li>
              <li>Menjaga keamanan platform dan mencegah penyalahgunaan.</li>
              <li>Memenuhi kewajiban hukum yang berlaku.</li>
            </ul>
          </div>

          <div>
            <h3 className="font-semibold text-gray-900 mb-1">3. Data CV dan Dokumen Pribadi</h3>
            <p>
              Seluruh isi CV, resume, maupun dokumen yang Anda buat atau unggah di BuatCV.id tetap menjadi milik Anda. Kami hanya menggunakan data tersebut untuk menyediakan layanan, seperti menyimpan, mengedit, menghasilkan file PDF, atau membagikan dokumen apabila Anda memilih untuk melakukannya.
            </p>
          </div>

          <div>
            <h3 className="font-semibold text-gray-900 mb-1">4. Cookie dan Analitik</h3>
            <p>
              Kami menggunakan cookie dan teknologi serupa untuk menjaga sesi login, mengingat preferensi pengguna, menganalisis penggunaan website, serta meningkatkan kualitas layanan. Anda dapat mengatur atau menonaktifkan cookie melalui pengaturan browser Anda, namun beberapa fitur mungkin tidak dapat berfungsi dengan baik.
            </p>
          </div>

          <div>
            <h3 className="font-semibold text-gray-900 mb-1">5. Layanan Pihak Ketiga</h3>
            <p>
              Kami dapat menggunakan layanan pihak ketiga untuk mendukung operasional BuatCV.id, seperti layanan autentikasi, cloud storage, analitik, pembayaran, pengiriman email, dan layanan pelanggan. Pihak ketiga tersebut hanya memproses data sesuai kebutuhan untuk memberikan layanan kepada kami.
            </p>
          </div>

          <div>
            <h3 className="font-semibold text-gray-900 mb-1">6. Keamanan Data</h3>
            <p>
              Kami menerapkan langkah-langkah keamanan teknis dan organisasi yang wajar untuk melindungi data pribadi Anda dari akses, perubahan, pengungkapan, maupun penggunaan yang tidak sah. Meskipun demikian, tidak ada metode penyimpanan maupun transmisi data melalui internet yang dapat dijamin 100% aman.
            </p>
          </div>

          <div>
            <h3 className="font-semibold text-gray-900 mb-1">7. Penyimpanan Data</h3>
            <p>
              Kami menyimpan data Anda selama akun masih aktif atau selama diperlukan untuk memberikan layanan. Anda dapat menghapus akun kapan saja. Namun, beberapa data mungkin tetap disimpan apabila diwajibkan oleh peraturan perundang-undangan yang berlaku.
            </p>
          </div>

          <div>
            <h3 className="font-semibold text-gray-900 mb-1">8. Hak Anda</h3>
            <p>Anda memiliki hak untuk:</p>
            <ul className="list-disc list-inside mt-1 space-y-0.5 text-gray-600">
              <li>Mengakses data pribadi yang kami simpan.</li>
              <li>Memperbarui atau memperbaiki informasi yang tidak akurat.</li>
              <li>Meminta penghapusan akun beserta data pribadi Anda.</li>
              <li>Meminta salinan data pribadi yang Anda miliki.</li>
              <li>Menarik persetujuan penggunaan data jika diperlukan.</li>
            </ul>
          </div>

          <div>
            <h3 className="font-semibold text-gray-900 mb-1">9. Privasi Anak</h3>
            <p>
              Layanan BuatCV.id tidak ditujukan untuk anak-anak di bawah usia 13 tahun. Kami tidak dengan sengaja mengumpulkan data pribadi dari anak-anak.
            </p>
          </div>

          <div>
            <h3 className="font-semibold text-gray-900 mb-1">10. Perubahan Kebijakan Privasi</h3>
            <p>
              Kami dapat memperbarui Kebijakan Privasi ini sewaktu-waktu. Setiap perubahan akan dipublikasikan pada halaman ini beserta tanggal pembaruan. Dengan tetap menggunakan layanan BuatCV.id setelah perubahan berlaku, Anda dianggap telah menyetujui Kebijakan Privasi yang telah diperbarui.
            </p>
          </div>

          <div>
            <h3 className="font-semibold text-gray-900 mb-1">11. Hubungi Kami</h3>
            <p><strong>BuatCV.id</strong></p>
            <p>Email: <a href="mailto:agunghaeruddin270@gmail.com" className="text-indigo-600 hover:underline">agunghaeruddin270@gmail.com</a></p>
            <p>Website: <a href="https://buatcv.id" target="_blank" rel="noopener noreferrer" className="text-indigo-600 hover:underline">https://buatcv.id</a></p>
          </div>
        </div>

        {/* Scroll hint */}
        {!scrolledToBottom && (
          <div className="px-6 py-2 bg-green-100 border-t border-green-100 flex items-center gap-2">
            <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 text-green-500 animate-bounce" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
            </svg>
            <p className="text-xs text-green-700">Gulir ke bawah untuk membaca seluruh kebijakan</p>
          </div>
        )}

        {/* Footer: Checkbox + Button */}
        <div className="px-6 py-4 border-t border-gray-100 bg-gray-50 space-y-3">
          <label
            className={`flex items-start gap-3 cursor-pointer group ${!scrolledToBottom ? "opacity-40 cursor-not-allowed" : ""}`}
          >
            <div className="relative mt-0.5 flex-shrink-0">
              <input
                type="checkbox"
                disabled={!scrolledToBottom}
                checked={agreed}
                onChange={(e) => setAgreed(e.target.checked)}
                className="sr-only peer"
              />
              <div
                className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-all duration-200
                  ${agreed ? "bg-green-600 border-green-600" : "bg-white border-gray-300 group-hover:border-green-400"}`}
              >
                {agreed && (
                  <svg xmlns="http://www.w3.org/2000/svg" className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                )}
              </div>
            </div>
            <span className="text-xs text-gray-600 leading-relaxed">
              Saya telah membaca dan menyetujui <strong className="text-gray-800">Kebijakan Privasi</strong> BuatCV.id.
            </span>
          </label>

          <button
            onClick={() => { if (agreed) onAccept(); }}
            disabled={!agreed}
            className={`w-full py-3 rounded-xl text-sm font-semibold transition-all duration-200
              ${agreed
                ? "bg-green-600 hover:bg-green-700 text-white shadow-md hover:shadow-lg active:scale-[0.98]"
                : "bg-gray-200 text-gray-400 cursor-not-allowed"
              }`}
          >
            Setuju & Lanjutkan
          </button>
        </div>
      </div>
    </div>
  );
}
