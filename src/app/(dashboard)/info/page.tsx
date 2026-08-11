"use client";

import { useState, useEffect } from "react";
import {
  Info,
  Mail,
  Phone,
  MapPin,
  Clock,
  Eye,
  EyeOff,
  Save,
  CheckCircle2,
} from "lucide-react";
import {
  useGetInfoQuery,
  useUpdateInfoMutation,
  InfoData,
} from "@/for-redux/api/infoApi";

export default function InfoManagementPage() {
  const { data: response, isLoading, isError } = useGetInfoQuery();
  const [updateInfo, { isLoading: isUpdating }] = useUpdateInfoMutation();

  const [formData, setFormData] = useState<InfoData>({
    title: "INFO & CONTACT",
    description:
      "Welcome to Strip Plaza! If you have any questions, feedback, or inquiries, feel free to reach out to us using the contact information below.",
    email: "info@stripplaza.com",
    showEmail: true,
    phone: "+31 (0)6 1234 5678",
    showPhone: true,
    address: "Strip Plaza HQ, Amsterdam, The Netherlands",
    showAddress: true,
    workingHours: "Monday – Friday: 09:00 – 17:00 (CET)",
    showWorkingHours: true,
  });

  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  useEffect(() => {
    if (response?.data) {
      setFormData({
        title: response.data.title || "INFO & CONTACT",
        description: response.data.description || "",
        email: response.data.email || "",
        showEmail: response.data.showEmail ?? true,
        phone: response.data.phone || "",
        showPhone: response.data.showPhone ?? true,
        address: response.data.address || "",
        showAddress: response.data.showAddress ?? true,
        workingHours: response.data.workingHours || "",
        showWorkingHours: response.data.showWorkingHours ?? true,
      });
    }
  }, [response]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await updateInfo(formData).unwrap();
      setSuccessMessage("Info page updated successfully!");
      setTimeout(() => setSuccessMessage(null), 4000);
    } catch (err: any) {
      console.error("Failed to update info", err);
      alert(err?.data?.message || "Failed to update info page.");
    }
  };

  if (isLoading) {
    return (
      <div className="bg-[#FFFBEA] border-2 border-black p-8 rounded-lg shadow-[4px_4px_0_#000] text-center font-comic font-bold text-lg">
        LOADING INFO DATA...
      </div>
    );
  }

  if (isError) {
    return (
      <div className="bg-[#FFFBEA] border-2 border-black p-8 rounded-lg shadow-[4px_4px_0_#000] text-center font-comic font-bold text-red-600">
        FAILED TO LOAD INFO DATA
      </div>
    );
  }

  return (
    <div className="space-y-6 container">
      {/* HEADER */}
      <div className="bg-[#FFFBEA] border-2 border-black p-4 rounded-lg shadow-[4px_4px_0_#000] flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-primary text-primary-foreground border-2 border-black rounded shadow-[2px_2px_0_#000]">
            <Info className="w-6 h-6 text-primary-foreground" />
          </div>
          <div>
            <h2 className="font-comic text-2xl md:text-3xl font-bold uppercase text-primary drop-shadow-[1px_1px_0_#000,_-1px_1px_0_#000,_1px_-1px_0_#000,_-1px_-1px_0_#000] leading-tight">
              INFO PAGE MANAGEMENT
            </h2>
            <p className="text-xs text-gray-600 font-sans mt-1">
              Customize title, contact details, and toggle visibility for each contact card on the frontend info page.
            </p>
          </div>
        </div>
      </div>

      {successMessage && (
        <div className="p-4 bg-green-100 border-2 border-black text-green-900 font-comic font-bold rounded-lg shadow-[2px_2px_0_#000] flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5 text-green-700" />
          <span>{successMessage}</span>
        </div>
      )}

      {/* FORM */}
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Main Content Section */}
        <div className="bg-white border-2 border-black p-6 rounded-lg shadow-[4px_4px_0_#000] space-y-4">
          <h3 className="font-comic text-xl font-bold text-gray-900 border-b-2 border-black/10 pb-2 uppercase">
            Header Information
          </h3>

          <div>
            <label className="block text-xs font-bold font-comic uppercase text-gray-700 mb-1">
              Page Title
            </label>
            <input
              type="text"
              required
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder="INFO & CONTACT"
              className="w-full px-3 py-2 border-2 border-black rounded text-sm bg-[#FFFBEA] text-black font-sans focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold font-comic uppercase text-gray-700 mb-1">
              Description / Introduction Paragraph
            </label>
            <textarea
              required
              rows={3}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Welcome message or intro text..."
              className="w-full px-3 py-2 border-2 border-black rounded text-sm bg-[#FFFBEA] text-black font-sans focus:outline-none resize-y"
            />
          </div>
        </div>

        {/* Contact Cards Section */}
        <div className="bg-white border-2 border-black p-6 rounded-lg shadow-[4px_4px_0_#000] space-y-6">
          <div className="flex items-center justify-between border-b-2 border-black/10 pb-2">
            <h3 className="font-comic text-xl font-bold text-gray-900 uppercase">
              Contact Cards & Visibility Settings
            </h3>
            <span className="text-xs text-gray-500 font-sans">
              Toggle card visibility ON or OFF to hide/show on frontend
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Email Card */}
            <div className={`p-4 border-2 border-black rounded-lg transition-colors ${formData.showEmail ? "bg-[#FFFBEA]" : "bg-gray-100 opacity-80"}`}>
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2 font-comic font-bold text-sm text-gray-900">
                  <Mail className="w-4 h-4 text-primary" />
                  <span>EMAIL CARD</span>
                </div>
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, showEmail: !formData.showEmail })}
                  className={`px-3 py-1 text-xs font-comic font-bold border-2 border-black rounded shadow-[1px_1px_0_#000] flex items-center gap-1.5 transition-colors ${formData.showEmail
                      ? "bg-green-400 text-black hover:bg-green-500"
                      : "bg-gray-300 text-gray-700 hover:bg-gray-400"
                    }`}
                >
                  {formData.showEmail ? (
                    <>
                      <Eye className="w-3.5 h-3.5" /> VISIBLE
                    </>
                  ) : (
                    <>
                      <EyeOff className="w-3.5 h-3.5" /> HIDDEN
                    </>
                  )}
                </button>
              </div>

              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                placeholder="info@stripplaza.com"
                className="w-full px-3 py-2 border-2 border-black rounded text-sm bg-white text-black font-sans focus:outline-none"
              />
            </div>

            {/* Phone Card */}
            <div className={`p-4 border-2 border-black rounded-lg transition-colors ${formData.showPhone ? "bg-[#FFFBEA]" : "bg-gray-100 opacity-80"}`}>
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2 font-comic font-bold text-sm text-gray-900">
                  <Phone className="w-4 h-4 text-primary" />
                  <span>PHONE CARD</span>
                </div>
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, showPhone: !formData.showPhone })}
                  className={`px-3 py-1 text-xs font-comic font-bold border-2 border-black rounded shadow-[1px_1px_0_#000] flex items-center gap-1.5 transition-colors ${formData.showPhone
                      ? "bg-green-400 text-black hover:bg-green-500"
                      : "bg-gray-300 text-gray-700 hover:bg-gray-400"
                    }`}
                >
                  {formData.showPhone ? (
                    <>
                      <Eye className="w-3.5 h-3.5" /> VISIBLE
                    </>
                  ) : (
                    <>
                      <EyeOff className="w-3.5 h-3.5" /> HIDDEN
                    </>
                  )}
                </button>
              </div>

              <input
                type="text"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                placeholder="+31 (0)6 1234 5678"
                className="w-full px-3 py-2 border-2 border-black rounded text-sm bg-white text-black font-sans focus:outline-none"
              />
            </div>

            {/* Address Card */}
            <div className={`p-4 border-2 border-black rounded-lg transition-colors ${formData.showAddress ? "bg-[#FFFBEA]" : "bg-gray-100 opacity-80"}`}>
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2 font-comic font-bold text-sm text-gray-900">
                  <MapPin className="w-4 h-4 text-primary" />
                  <span>ADDRESS CARD</span>
                </div>
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, showAddress: !formData.showAddress })}
                  className={`px-3 py-1 text-xs font-comic font-bold border-2 border-black rounded shadow-[1px_1px_0_#000] flex items-center gap-1.5 transition-colors ${formData.showAddress
                      ? "bg-green-400 text-black hover:bg-green-500"
                      : "bg-gray-300 text-gray-700 hover:bg-gray-400"
                    }`}
                >
                  {formData.showAddress ? (
                    <>
                      <Eye className="w-3.5 h-3.5" /> VISIBLE
                    </>
                  ) : (
                    <>
                      <EyeOff className="w-3.5 h-3.5" /> HIDDEN
                    </>
                  )}
                </button>
              </div>

              <input
                type="text"
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                placeholder="Strip Plaza HQ, Amsterdam, The Netherlands"
                className="w-full px-3 py-2 border-2 border-black rounded text-sm bg-white text-black font-sans focus:outline-none"
              />
            </div>

            {/* Working Hours Card */}
            <div className={`p-4 border-2 border-black rounded-lg transition-colors ${formData.showWorkingHours ? "bg-[#FFFBEA]" : "bg-gray-100 opacity-80"}`}>
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2 font-comic font-bold text-sm text-gray-900">
                  <Clock className="w-4 h-4 text-primary" />
                  <span>WORKING HOURS CARD</span>
                </div>
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, showWorkingHours: !formData.showWorkingHours })}
                  className={`px-3 py-1 text-xs font-comic font-bold border-2 border-black rounded shadow-[1px_1px_0_#000] flex items-center gap-1.5 transition-colors ${formData.showWorkingHours
                      ? "bg-green-400 text-black hover:bg-green-500"
                      : "bg-gray-300 text-gray-700 hover:bg-gray-400"
                    }`}
                >
                  {formData.showWorkingHours ? (
                    <>
                      <Eye className="w-3.5 h-3.5" /> VISIBLE
                    </>
                  ) : (
                    <>
                      <EyeOff className="w-3.5 h-3.5" /> HIDDEN
                    </>
                  )}
                </button>
              </div>

              <input
                type="text"
                value={formData.workingHours}
                onChange={(e) => setFormData({ ...formData, workingHours: e.target.value })}
                placeholder="Monday – Friday: 09:00 – 17:00 (CET)"
                className="w-full px-3 py-2 border-2 border-black rounded text-sm bg-white text-black font-sans focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* SAVE BUTTON */}
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={isUpdating}
            className="flex items-center gap-2 px-6 py-3 bg-primary hover:bg-primary/90 text-primary-foreground font-comic font-bold text-sm uppercase border-2 border-black rounded shadow-[3px_3px_0_#000] disabled:opacity-50 transition-all"
          >
            <Save className="w-5 h-5" />
            <span>{isUpdating ? "SAVING..." : "SAVE CHANGES"}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
