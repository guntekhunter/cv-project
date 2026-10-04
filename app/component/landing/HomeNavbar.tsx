"use client";

import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import Button from "../buttons/Button";

export default function HomeNavbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  // Only render on "/" and "/home"
  const allowedPaths = ["/", "/home"];
  if (!allowedPaths.includes(pathname)) return null;

  const showLoginButton = pathname === "/";

  const handleLogin = () => {
    setLoading(true);
    router.push("/login");
  };

  return (
    <div className="w-full py-3 px-3 border-b border-b-[#E5E5E5] md:px-8">
      <div className="max-w-6xl mx-auto flex items-center justify-between">
        {/* Removed Rapi Studio logo and large Masuk button */}
      </div>
    </div>
  );
}
