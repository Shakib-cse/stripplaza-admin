"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { useLogoutMutation } from "@/for-redux/api/authApi";

const navItems = [
  { label: "NIEUWS", href: "/news" },
  { label: "AGENDA", href: "/events" },
  // { label: "STRIPDATABASE", href: "/stripdatabase" },
  // { label: "ONLINESTRIPBEURS", href: "/onlinestripbeurs" },
  { label: "INFO", href: "/info" },
  { label: "USERS", href: "/users" },
  { label: "OVERVIEW", href: "/dashboard" },
];

export default function Header() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const [logout] = useLogoutMutation();

  const isActiveRoute = (href: string) => {
    if (href === "/news") {
      return pathname === "/news" || pathname === "/";
    }
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const handleLogout = async () => {
    try {
      await logout().unwrap();
    } catch {
      // Ignore network error on logout
    } finally {
      if (typeof window !== "undefined") {
        localStorage.removeItem("token");
      }
      router.push("/login");
    }
  };

  return (
    <nav
      className="relative z-10 pt-6 pb-8 md:pb-12"
      style={{
        backgroundImage: `url("/icons/commonLayout/headerBg.png")`,
        backgroundSize: "cover",
        backgroundPosition: "bottom",
        backgroundRepeat: "no-repeat",
      }}
    >
      <div className="relative flex items-center justify-between container mx-auto px-4">
        {/* Logo */}
        <Link href="/news" className="relative group flex-shrink-0">
          <Image
            src="/icons/commonLayout/bernyLogo.png"
            alt="Strip Plaza Logo"
            width={130}
            height={65}
            priority
            loading="eager"
            className="transition-transform duration-300 group-hover:scale-105"
          />
        </Link>

        {/* CENTERED DESKTOP NAV */}
        <div className="hidden lg:flex items-center gap-3 absolute left-1/2 -translate-x-1/2">
          {navItems.map((item) => {
            const active = isActiveRoute(item.href);
            return (
              <Link
                key={item.label}
                href={item.href}
                className="flex items-center justify-center px-3 md:px-4 pb-3 pt-1 font-comic text-xs md:text-sm lg:text-base hover:brightness-110 transition-transform hover:scale-105"
                style={{
                  color: active ? "var(--primary)" : "#FFFFFF",
                  backgroundImage: `url("/icons/commonLayout/navberBg.png")`,
                  backgroundSize: "100% 100%",
                  backgroundRepeat: "no-repeat",
                  backgroundPosition: "center",
                }}
              >
                <h1 className="drop-shadow-[2px_2px_0_#000,-1px_1px_0_#000,1px_-1px_0_#000,-1px_-1px_0_#000]">
                  {item.label}
                </h1>
              </Link>
            );
          })}
        </div>

        {/* LOGOUT BUTTON */}
        <div className="hidden lg:block">
          <button
            onClick={handleLogout}
            className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-comic text-sm font-bold border-2 border-black rounded shadow-[3px_3px_0_#000] uppercase"
          >
            LOGOUT
          </button>
        </div>

        {/* Mobile Toggle Button */}
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="lg:hidden p-2 bg-white border-2 border-black rounded shadow-[2px_2px_0_#000]"
          aria-label="Toggle navigation"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            {mobileOpen ? (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            ) : (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            )}
          </svg>
        </button>
      </div>

      {/* Mobile Drawer */}
      <div
        className={`container mx-auto px-4 lg:hidden transition-all duration-300 ease-out ${mobileOpen ? "-mt-12 max-h-[600px] opacity-100" : "mt-0 max-h-0 opacity-0 pointer-events-none overflow-hidden"
          }`}
      >
        <div className="flex flex-col items-center gap-0.5 pt-0 pb-4">
          {navItems.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className="inline-flex w-fit items-center justify-center px-4 pb-2.5 pt-0.5 font-comic text-xs"
              style={{
                color: isActiveRoute(item.href) ? "var(--primary)" : "#FFFFFF",
                backgroundImage: `url("/icons/commonLayout/navberBg.png")`,
                backgroundSize: "100% 100%",
                backgroundRepeat: "no-repeat",
                backgroundPosition: "center",
              }}
            >
              <h1 className="drop-shadow-[1px_1px_0_#000,-1px_1px_0_#000,1px_-1px_0_#000,-1px_-1px_0_#000]">
                {item.label}
              </h1>
            </Link>
          ))}
          <button
            onClick={handleLogout}
            className="mt-1 px-5 py-1 bg-[#E63946] hover:bg-[#d62839] text-white font-comic text-xs font-bold border-2 border-black rounded shadow-[2px_2px_0_#000] uppercase"
          >
            LOGOUT
          </button>
        </div>
      </div>
    </nav>
  );
}
