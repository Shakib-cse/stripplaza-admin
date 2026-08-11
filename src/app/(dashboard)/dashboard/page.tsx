"use client";

import Link from "next/link";
import { Users, Newspaper, Calendar, ArrowRight, ShieldCheck, Activity } from "lucide-react";
import { useGetNewsQuery } from "@/for-redux/api/newsApi";
import { useGetUsersQuery } from "@/for-redux/api/userApi";
import { useGetEventsQuery } from "@/for-redux/api/eventApi";

export default function DashboardPage() {
  const { data: newsData } = useGetNewsQuery();
  const { data: usersData } = useGetUsersQuery();
  const { data: eventsData } = useGetEventsQuery();

  // News: { data: { data: [...], total } }
  const newsTotal = newsData?.data?.total
    ?? (Array.isArray(newsData?.data?.data) ? newsData.data.data.length
    : Array.isArray(newsData?.data?.news) ? newsData.data.news.length
    : Array.isArray(newsData?.data) ? newsData.data.length : 0);

  // Users: { data: { data: [...], total } }
  const usersTotal = usersData?.data?.total
    ?? (Array.isArray(usersData?.data?.data) ? usersData.data.data.length
    : Array.isArray(usersData?.data) ? usersData.data.length : 0);

  // Events: { data: [...] } or { data: { events: [...] } }
  const eventsTotal = eventsData?.data?.total
    ?? (Array.isArray(eventsData?.data?.events) ? eventsData.data.events.length
    : Array.isArray(eventsData?.data) ? eventsData.data.length : 0);

  const stats = [
    { title: "TOTAL NEWS", count: newsTotal, href: "/news", icon: Newspaper, color: "bg-yellow-300" },
    { title: "TOTAL USERS", count: usersTotal, href: "/users", icon: Users, color: "bg-blue-300" },
    { title: "TOTAL EVENTS", count: eventsTotal, href: "/events", icon: Calendar, color: "bg-green-300" },
  ];

  return (
    <div className="space-y-6">
      {/* OVERVIEW HEADER */}
      <div className="bg-[#FFFBEA] border-4 border-black p-6 rounded-lg shadow-[6px_6px_0_#000] flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-[#FFD700] border-2 border-black rounded shadow-[2px_2px_0_#000]">
            <Activity className="w-8 h-8 text-black" />
          </div>
          <div>
            <h2 className="font-comic text-2xl font-bold uppercase text-black leading-none">
              DASHBOARD OVERVIEW
            </h2>
            <p className="text-xs text-gray-600 font-sans mt-1">
              Welcome back to your central management console.
            </p>
          </div>
        </div>
      </div>

      {/* METRICS CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {stats.map((s) => {
          const Icon = s.icon;
          return (
            <div
              key={s.title}
              className={`p-6 border-4 border-black rounded-lg shadow-[6px_6px_0_#000] ${s.color} flex flex-col justify-between`}
            >
              <div className="flex items-center justify-between">
                <span className="font-comic font-bold text-sm uppercase text-black">{s.title}</span>
                <Icon className="w-6 h-6 text-black" />
              </div>
              <div className="my-4 font-comic text-4xl font-extrabold text-black">{s.count}</div>
              <Link
                href={s.href}
                className="inline-flex items-center gap-2 font-comic text-xs font-bold underline hover:text-gray-800"
              >
                <span>MANAGE ROUTE</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          );
        })}
      </div>
    </div>
  );
}
