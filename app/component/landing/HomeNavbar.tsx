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
        {/* Plain img for SVG logo — avoids Next/Image JS overhead */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/logo.svg"
          alt="Rapi Studio"
          width={200}
          height={60}
          className="w-[40%] md:w-[160px] h-auto"
          fetchPriority="high"
        />

        {/* Login button — only on / and /home */}
        {showLoginButton && (
          <Button
            className="bg-secondary w-auto px-[1.5rem] py-[.45rem] text-[.75rem] font-medium rounded-[8px]"
            onClick={handleLogin}
            loading={loading}
          >
            Masuk
          </Button>
        )}
      </div>
    </div>
  );
}
