"use client";

import {
  CalendarCheck,
  Database,
  HardDrive,
  LayoutDashboard,
  RefreshCw,
  Users,
  Wallet,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";

export type NavTab = "dashboard" | "employees" | "attendance" | "salaries";

interface NavbarProps {
  activeTab: NavTab;
  onTabChange: (tab: NavTab) => void;
}

const TABS: { id: NavTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "employees", label: "Employees", icon: Users },
  { id: "attendance", label: "Attendance", icon: CalendarCheck },
  { id: "salaries", label: "Salaries", icon: Wallet },
];

export function Navbar({ activeTab, onTabChange }: NavbarProps) {
  const { storageMode, isSyncing, syncWithMongo } = useStore();

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur print:hidden">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-600 text-white font-bold shadow-sm">
            EP
          </div>
          <div>
            <h1 className="text-base font-semibold tracking-tight text-slate-900">
              EMPulse
            </h1>
            <p className="text-xs text-slate-500">
              Attendance &amp; Payroll System
            </p>
          </div>
        </div>

        <nav className="flex items-center gap-1 rounded-lg bg-slate-100 p-1">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => onTabChange(tab.id)}
                className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium transition ${
                  active
                    ? "bg-white text-indigo-600 shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <Icon className="h-4 w-4" />
                <span className="hidden sm:inline">{tab.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <div
            title={
              storageMode === "mongodb"
                ? "Connected to MongoDB & cached in LocalStorage"
                : "Offline / LocalStorage mode (start MongoDB to sync)"
            }
            className={`flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium ${
              storageMode === "mongodb"
                ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                : "border-amber-200 bg-amber-50 text-amber-700"
            }`}
          >
            {storageMode === "mongodb" ? (
              <Database className="h-3.5 w-3.5" />
            ) : (
              <HardDrive className="h-3.5 w-3.5" />
            )}
            <span>
              {storageMode === "mongodb" ? "MongoDB + Local" : "LocalStorage"}
            </span>
          </div>

          <button
            onClick={() => void syncWithMongo()}
            disabled={isSyncing}
            title="Sync with MongoDB"
            className="flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isSyncing ? "animate-spin" : ""}`} />
            <span className="hidden md:inline">Sync</span>
          </button>
        </div>
      </div>
    </header>
  );
}
