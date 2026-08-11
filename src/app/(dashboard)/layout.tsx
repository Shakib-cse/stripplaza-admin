"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Header from "@/components/commonalayout/Header";
import Footer from "@/components/commonalayout/Footer";
import { useGetProfileQuery } from "@/for-redux/api/authApi";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { data: profile, isLoading, isError } = useGetProfileQuery();

  useEffect(() => {
    if (!isLoading && (isError || !profile)) {
      if (typeof window !== "undefined") {
        localStorage.removeItem("token");
      }
      router.push("/login");
    }
  }, [profile, isLoading, isError, router]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center font-comic font-bold text-xl text-primary">
        Verifying Session...
      </div>
    );
  }

  return (
    <div
      className="min-h-screen flex flex-col font-sans"
      style={{
        backgroundImage: `url("/icons/commonLayout/bodyBg.png")`,
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
        backgroundAttachment: "fixed",
        backgroundColor: "#e5edb8",
      }}
    >
      {/* FRONTEND HEADER */}
      <Header />

      {/* CENTERED MAIN CONTAINER */}
      <div className="flex-1 container mx-auto px-4 pb-12 mt-2 md:mt-4 max-w-6xl">
        <main className="p-6 md:p-10 min-h-[650px] relative bg-[#EAEAEA] shadow-[4px_4px_0_rgba(0,0,0,0.2)]">
          {/* right side image */}
          <Image
            src="/icons/commonLayout/Main - Side bar.png"
            alt="Page Background"
            width={500}
            height={800}
            className="absolute -right-3 w-[15px] pointer-events-none top-1/2 -translate-y-1/2 h-[102%]"
          />

          {/* top image */}
          <Image
            src="/icons/commonLayout/Main 2.png"
            alt="Page Background"
            width={500}
            height={800}
            className="absolute -top-4 h-[30px] pointer-events-none left-1/2 -translate-x-1/2 w-[100%]"
          />

          {/* left image */}
          <Image
            src="/icons/commonLayout/asdfas.png"
            alt="Page Background"
            width={500}
            height={800}
            className="absolute -left-3 w-[15px] pointer-events-none top-1/2 -translate-y-1/2 h-[102%]"
          />

          {/* bottom image */}
          <Image
            src="/icons/commonLayout/aaaaaaa 2.png"
            alt="Page Background"
            width={500}
            height={800}
            className="absolute -bottom-7 h-[30px] pointer-events-none left-1/2 -translate-x-1/2 w-[100%]"
          />

          {children}
        </main>
      </div>

      {/* FRONTEND FOOTER */}
      <Footer />
    </div>
  );
}
