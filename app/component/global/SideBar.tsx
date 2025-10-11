"use client";

import { getUser } from "@/app/fetch/get/fetch";
import getCookie from "@/app/function/GetCookies";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

export default function SideBar() {
  const [tokeni, setTokeni] = useState<string | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState([]);
  const pathname = usePathname();

  // ✅ run hooks first — always
  useEffect(() => {
    const tokenCookes = getCookie("token");
    if (tokenCookes) {
      setTokeni(tokenCookes);
    }
    const storedToken = localStorage.getItem("token");
    if (storedToken && tokenCookes) setToken(storedToken);
  }, []); // ✅ added missing dependency array

  // useEffect(() => {
  //   const fetchUser = async () => {
  //     const storedUserId = localStorage.getItem("user");
  //     if (!storedUserId) return;
  //     const userId = parseInt(storedUserId, 10);

  //     try {
  //       const res = await getUser(userId);
  //       setUser(res); // optional
  //     } catch (error) {
  //       console.error("Failed to fetch user:", error);
  //     }
  //   };

  //   fetchUser();
  // }, []);

  // ✅ after all hooks
  const showOnPages = [
    "/dashboard",
    "/skor-cv",
    "/admin",
    "/monitor-loker",
    "/create-new-job",
    "/monitor-loker/detail",
  ];

  const shouldShow =
    showOnPages.includes(pathname) ||
    pathname.startsWith("/monitor-loker/detail/");

  // ✅ now it’s safe to conditionally return
  if (!shouldShow) return null;

  const linkClass = (href: string) =>
    `flex items-center gap-2 text-[.8rem] font-medium rounded-md py-[.3rem] px-[1rem] cursor-pointer transition-colors duration-200
     ${
       pathname === href
         ? "bg-gray-300 text-gray-900 shadow-sm"
         : "text-accent hover:bg-gray-100 hover:text-gray-900"
     }`;

  return (
    <>
      {(token || tokeni) && (
        <aside className="hidden md:flex w-[20%] bg-white px-[.8rem] min-h-screen py-[6rem] border-r-[1px]">
          <nav className="space-y-[.8rem]">
            <Link href="/dashboard" className={linkClass("/dashboard")}>
              <Image
                src="/icons/home.png"
                alt="Dashboard"
                width={16}
                height={16}
              />
              Dashboard
            </Link>

            <Link href="/skor-cv" className={linkClass("/skor-cv")}>
              <Image
                src="/icons/speedometer.png"
                alt="Skor CV"
                width={16}
                height={16}
              />
              Skor CV
            </Link>

            <Link href="/blog" className={linkClass("/blog")}>
              <Image src="/icons/paper.png" alt="Blog" width={16} height={16} />
              Blog
            </Link>
          </nav>
        </aside>
      )}
    </>
  );
}
