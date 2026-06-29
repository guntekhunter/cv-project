"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function Footer() {
  const route = useRouter();
  return (
    <div className="w-full flex justify-center py-[2rem] bg-white border-t border-t-[#d4d4d4]">
      <div className="md:w-[80%] w-[90%] grid md:grid-cols-4 grid-cols-2 gap-[2rem] md:gap-0">
        <div
          className="font-bold text-accent md:text-[1rem] text-[.8rem] cursor-pointer flex items-start space-x-[.5rem]"
          onClick={() => route.push("/")}
        >
          <Image
            src="/logo.png"
            alt="Logo"
            width={40}
            height={40}
            className="w-[1.2rem]"
            loading="lazy"
          />
          <p>BuatCv.Id</p>
        </div>
        <div className="space-y-[.5rem]">
          <h4 className="text-[.8rem] duration-300 ease-out font-bold">
            Halaman
          </h4>
          <div className="block">
            <Link
              href={"/buat-cv"}
              className="text-[.8rem] hover:text-secondary duration-300 ease-out"
            >
              Buat cv
            </Link>
          </div>
          <div className="block">
            <Link
              href={"/login"}
              className="text-[.8rem] hover:text-secondary duration-300 ease-out"
            >
              Masuk
            </Link>
          </div>
          <div className="block">
            <Link
              href={"/signup"}
              className="text-[.8rem] hover:text-secondary duration-300 ease-out"
            >
              Daftar
            </Link>
          </div>
          <div className="block">
            <Link
              href={"/blog"}
              className="text-[.8rem] hover:text-secondary duration-300 ease-out"
            >
              Blog
            </Link>
          </div>
        </div>
        <div className="space-y-[.5rem]">
          <h4 className="text-[.8rem] duration-300 ease-out font-bold">
            Dibuat oleh
          </h4>
          <div className="block">
            <Link
              href={
                "https://portfolio-git-main-guntekhunters-projects.vercel.app/"
              }
              className="text-[.8rem] hover:text-secondary duration-300 ease-out"
              target="_blank"
              rel="noopener noreferrer"
            >
              Founder
            </Link>
          </div>
        </div>
        <div className="space-y-[.5rem]">
          <h4 className="text-[.8rem] duration-300 ease-out font-bold">
            Ingin Bertanya?
          </h4>
          <div className="block">
            <Link
              href={
                "https://api.whatsapp.com/send?phone=6285241944648&text=Halo,%20saya%20mau%20bertanya%20tentang%20buatcv.id%20"
              }
              className="text-[.8rem] hover:text-secondary duration-300 ease-out"
              target="_blank"
              rel="noopener noreferrer"
            >
              tanya disini
            </Link>
          </div>
          <Link
            href={"/privacy-policy"}
            className="text-[.8rem] hover:text-secondary duration-300 ease-out"
          >
            Privacy Policy
          </Link>
        </div>
      </div>
    </div>
  );
}
