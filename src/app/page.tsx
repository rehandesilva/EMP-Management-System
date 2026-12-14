"use client";

import { useEffect, useState } from "react";
import { Navbar, NavTab } from "@/components/Navbar";
import { DashboardView } from "@/components/DashboardView";
import { EmployeesView } from "@/components/EmployeesView";
import { AttendanceView } from "@/components/AttendanceView";
import { SalariesView } from "@/components/SalariesView";

const VALID_TABS: NavTab[] = ["dashboard", "employees", "attendance", "salaries"];

export default function Home() {
  const [activeTab, setActiveTab] = useState<NavTab>("dashboard");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const tab = params.get("tab") as NavTab | null;
    if (tab && VALID_TABS.includes(tab)) {
      const id = requestAnimationFrame(() => setActiveTab(tab));
      return () => cancelAnimationFrame(id);
    }
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar activeTab={activeTab} onTabChange={setActiveTab} />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6">
        {activeTab === "dashboard" && (
          <DashboardView onNavigate={setActiveTab} />
        )}
        {activeTab === "employees" && <EmployeesView />}
        {activeTab === "attendance" && <AttendanceView />}
        {activeTab === "salaries" && <SalariesView />}
      </main>
    </div>
  );
}
