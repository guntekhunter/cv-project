"use client";

import { getSubscription, getUser } from "@/app/fetch/get/fetch";
import getCookie from "@/app/function/GetCookies";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import Cookies from "js-cookie";

export default function SideBar() {
  const [tokeni, setTokeni] = useState<string | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<any>(null); // more specific type than []
  const [userType, setUserType] = useState<string | null>(null);
  const pathname = usePathname();

  // ✅ Only run once on mount (fixed missing [])
  useEffect(() => {
    const tokenCookies = getCookie("token");
    if (tokenCookies) setTokeni(tokenCookies);

    const storedToken = localStorage.getItem("token");
    if (storedToken && tokenCookies) setToken(storedToken);

    const storedUserType =
      localStorage.getItem("userType") || getCookie("userType");
    if (storedUserType) setUserType(storedUserType);
  }, [pathname]);

  // ✅ Fetch user and subscription once when mounted
  useEffect(() => {
    const fetchUser = async () => {
      const storedUser = localStorage.getItem("user");
      if (!storedUser) return;

      try {
        const parsed = JSON.parse(storedUser);
        const userId =
          typeof parsed === "object" && parsed !== null ? parsed.id : parsed;

        if (userId) {
          const numericId = Number(userId);

          // 1. Fetch Subscription
          const resSub = await getSubscription({ user_id: numericId });
          setUser(resSub);

          // 2. Fetch User Profile to keep userType in sync
          const resUser = await getUser(numericId);
          if (resUser?.data?.user) {
            const dbUserType = resUser.data.user.type || "user";
            const currentCachedType =
              localStorage.getItem("userType") || getCookie("userType");

            if (dbUserType !== currentCachedType) {
              setUserType(dbUserType);
              localStorage.setItem("userType", dbUserType);
              Cookies.set("userType", dbUserType, { path: "/", expires: 1 });
            }
          }
        }
      } catch (error) {
        console.error("Failed to fetch user in sidebar:", error);
      }
    };

    fetchUser();
  }, [pathname]);

  // ✅ Page visibility logic (safe to place after hooks)
  const showOnPages = [
    "/dashboard",
    "/skor-cv",
    "/admin",
    "/admin/create-template",
    "/monitor-loker",
    "/create-new-job",
    "/monitor-loker/detail",
    "/pembayaran",
    "/price",
  ];

  const shouldShow =
    showOnPages.includes(pathname) ||
    pathname.startsWith("/monitor-loker/detail/");

  if (!shouldShow) return null;

  // ✅ Reusable link class function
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
        <aside className="hidden md:flex w-[20%] bg-white px-[.8rem] min-h-screen py-[6rem] border-r">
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
            <Link href="/pembayaran" className={linkClass("/pembayaran")}>
              <Image src="/bag.png" alt="Pembayaran" width={16} height={16} />
              Pembayaran
            </Link>
            {user?.data?.data?.plan_id === 3 && (
              <Link
                href="/monitor-loker"
                className={linkClass("/monitor-loker")}
              >
                <Image
                  src="/icons/monitor.png"
                  alt="Blog"
                  width={16}
                  height={16}
                />
                Monitor Loker
              </Link>
            )}
            {userType === "admin" && (
              <Link
                href="/admin/create-template"
                className={linkClass("/admin/create-template")}
              >
                <Image
                  src="/icons/plus.png"
                  alt="Create Template"
                  width={16}
                  height={16}
                />
                Create Template
              </Link>
            )}
          </nav>
        </aside>
      )}
    </>
  );
}
