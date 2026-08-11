"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { useLoginMutation } from "@/for-redux/api/authApi";
import { Lock, Mail, AlertCircle, LogIn } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const [login, { isLoading }] = useLoginMutation();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");

    if (!email || !password) {
      setErrorMsg("Please enter both email and password.");
      return;
    }

    try {
      const res = await login({ email, password }).unwrap();
      const token = res?.data?.token || res?.token;
      if (token) {
        localStorage.setItem("token", token);
        router.push("/news");
      } else {
        setErrorMsg("Login succeeded but no access token was returned.");
      }
    } catch (err: any) {
      console.error(err);
      setErrorMsg(
        err?.data?.message || err?.message || "Invalid credentials. Please try again."
      );
    }
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center p-4 font-sans"
      style={{
        backgroundImage: `url("/icons/commonLayout/bodyBg.png")`,
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
        backgroundAttachment: "fixed",
        backgroundColor: "#e5edb8",
      }}
    >
      <div className="w-full max-w-md bg-[#FFFBEA] border-2 border-black shadow-[6px_6px_0_#000] p-6 md:p-8 rounded-lg relative">
        {/* LOGO */}
        <div className="flex justify-center mb-6">
          <Image
            src="/icons/commonLayout/bernyLogo.png"
            alt="Strip Plaza Logo"
            width={140}
            height={70}
            priority
            loading="eager"
            className="h-auto w-auto"
          />
        </div>

        {/* HEADER BADGE */}
        <div className="mb-6 text-center">
          <span className="inline-block bg-primary text-primary-foreground border-2 border-black px-4 py-1 font-comic text-lg font-bold uppercase shadow-[2px_2px_0_#000]">
            ADMIN DASHBOARD LOGIN
          </span>
          <p className="text-gray-700 font-sans text-xs mt-2">
            Enter your admin credentials to access news and content management.
          </p>
        </div>

        {errorMsg && (
          <div className="mb-4 p-3 bg-red-100 border-2 border-black text-primary rounded text-xs font-bold flex items-center gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0 text-primary" />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block font-comic font-bold text-xs text-black mb-1 uppercase">
              EMAIL ADDRESS
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-500">
                <Mail className="w-4 h-4" />
              </span>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@bernyboer.com"
                className="w-full pl-9 pr-3 py-2 border-2 border-black rounded bg-white text-black font-sans text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
          </div>

          <div>
            <label className="block font-comic font-bold text-xs text-black mb-1 uppercase">
              PASSWORD
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-500">
                <Lock className="w-4 h-4" />
              </span>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-9 pr-3 py-2 border-2 border-black rounded bg-white text-black font-sans text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3 mt-4 bg-primary hover:bg-primary/90 text-primary-foreground font-comic font-bold text-base border-2 border-black shadow-[3px_3px_0_#000] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all flex items-center justify-center gap-2 uppercase"
          >
            {isLoading ? (
              <span>LOGGING IN...</span>
            ) : (
              <>
                <LogIn className="w-5 h-5" />
                <span>SIGN IN TO DASHBOARD</span>
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
