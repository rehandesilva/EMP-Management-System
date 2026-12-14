"use client";

import { useEffect, useState } from "react";
import {
  CalendarCheck,
  CheckCircle2,
  Clock,
  Users,
  Wallet,
  XCircle,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { formatCurrency } from "@/lib/format";
import { getCurrentMonthString, getTodayDateString } from "@/lib/storage";
import type { NavTab } from "@/components/Navbar";

interface DashboardViewProps {
  onNavigate: (tab: NavTab) => void;
}

export function DashboardView({ onNavigate }: DashboardViewProps) {
  const { employees, attendance, salaries, storageMode } = useStore();
  const [today, setToday] = useState("");
  const [currentMonth, setCurrentMonth] = useState("");

  useEffect(() => {
    const id = requestAnimationFrame(() => {
      setToday(getTodayDateString());
      setCurrentMonth(getCurrentMonthString());
    });
    return () => cancelAnimationFrame(id);
  }, []);

  const activeEmployees = employees.filter((e) => e.status === "active");
  const todayRecords = attendance.filter((a) => a.date === today);

  const presentCount = todayRecords.filter(
    (a) => a.status === "present" || a.status === "half-day"
  ).length;
  const absentOrLeaveCount = todayRecords.filter(
    (a) => a.status === "absent" || a.status === "leave"
  ).length;

  const monthSalaries = salaries.filter((s) => s.month === currentMonth);
  const totalMonthlyPayroll = monthSalaries.reduce(
    (sum, s) => sum + s.netSalary,
    0
  );
  const paidPayroll = monthSalaries
    .filter((s) => s.status === "paid")
    .reduce((sum, s) => sum + s.netSalary, 0);

  const stats = [
    {
      label: "Active Employees",
      value: activeEmployees.length,
      sub: `${employees.length} total registered`,
      icon: Users,
      color: "bg-indigo-50 text-indigo-600",
    },
    {
      label: "Present Today",
      value: presentCount,
      sub: `${today} • ${todayRecords.length} marked`,
      icon: CheckCircle2,
      color: "bg-emerald-50 text-emerald-600",
    },
    {
      label: "Absent / Leave",
      value: absentOrLeaveCount,
      sub: "Recorded for today",
      icon: XCircle,
      color: "bg-rose-50 text-rose-600",
    },
    {
      label: `Payroll (${currentMonth})`,
      value: formatCurrency(totalMonthlyPayroll),
      sub: `${formatCurrency(paidPayroll)} paid so far`,
      icon: Wallet,
      color: "bg-amber-50 text-amber-600",
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">
            Overview
          </h2>
          <p className="text-sm text-slate-500">
            Real-time snapshot of attendance and monthly salary disbursements.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => onNavigate("attendance")}
            className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-indigo-700"
          >
            <CalendarCheck className="h-4 w-4" />
            Mark Today&apos;s Attendance
          </button>
          <button
            onClick={() => onNavigate("salaries")}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            <Wallet className="h-4 w-4" />
            Generate Salaries
          </button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.label}
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs"
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-slate-500">
                  {item.label}
                </span>
                <div className={`rounded-lg p-2 ${item.color}`}>
                  <Icon className="h-4 w-4" />
                </div>
              </div>
              <div className="mt-3 text-2xl font-bold text-slate-900">
                {item.value}
              </div>
              <p className="mt-1 text-xs text-slate-500">{item.sub}</p>
            </div>
          );
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="font-semibold text-slate-900">
              Today&apos;s Attendance ({today})
            </h3>
            <button
              onClick={() => onNavigate("attendance")}
              className="text-xs font-medium text-indigo-600 hover:underline"
            >
              Manage all →
            </button>
          </div>
          {activeEmployees.length === 0 ? (
            <p className="py-6 text-center text-sm text-slate-500">
              No active employees yet. Add employees to begin tracking.
            </p>
          ) : (
            <div className="divide-y divide-slate-100">
              {activeEmployees.slice(0, 6).map((emp) => {
                const rec = todayRecords.find((r) => r.employeeId === emp.id);
                return (
                  <div
                    key={emp.id}
                    className="flex items-center justify-between py-2.5"
                  >
                    <div>
                      <p className="text-sm font-medium text-slate-900">
                        {emp.name}
                      </p>
                      <p className="text-xs text-slate-500">
                        {emp.employeeCode} • {emp.department}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      {rec?.checkIn && (
                        <span className="hidden items-center gap-1 text-xs text-slate-500 sm:inline-flex">
                          <Clock className="h-3 w-3" />
                          {rec.checkIn}
                        </span>
                      )}
                      <StatusBadge status={rec?.status} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="font-semibold text-slate-900">
              Recent Salary Slips
            </h3>
            <button
              onClick={() => onNavigate("salaries")}
              className="text-xs font-medium text-indigo-600 hover:underline"
            >
              View payroll →
            </button>
          </div>
          {salaries.length === 0 ? (
            <div className="py-8 text-center">
              <p className="text-sm text-slate-500">
                No salary slips generated yet.
              </p>
              <button
                onClick={() => onNavigate("salaries")}
                className="mt-2 text-xs font-medium text-indigo-600 hover:underline"
              >
                Create your first salary run →
              </button>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {salaries.slice(0, 6).map((sal) => (
                <div
                  key={sal.id}
                  className="flex items-center justify-between py-2.5"
                >
                  <div>
                    <p className="text-sm font-medium text-slate-900">
                      {sal.employeeName}
                    </p>
                    <p className="text-xs text-slate-500">
                      {sal.month} • {sal.effectiveDays}/{sal.workingDays} days
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold text-slate-900">
                      {formatCurrency(sal.netSalary)}
                    </p>
                    <span
                      className={`inline-block rounded-full px-2 py-0.5 text-[11px] font-medium ${
                        sal.status === "paid"
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-amber-50 text-amber-700"
                      }`}
                    >
                      {sal.status === "paid" ? "Paid" : "Pending"}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-4 text-xs text-slate-600">
        <span className="font-semibold text-slate-800">Storage Status: </span>
        {storageMode === "mongodb" ? (
          <span>
            All employees, attendance records, and salary slips are persisted in{" "}
            <strong>MongoDB</strong> and mirrored in{" "}
            <strong>LocalStorage</strong> for instant loading.
          </span>
        ) : (
          <span>
            Running in <strong>LocalStorage</strong> mode. Your data is saved
            safely in your browser. Start MongoDB and click{" "}
            <strong>Sync</strong> in the header to persist to MongoDB as well.
          </span>
        )}
      </div>
    </div>
  );
}

function StatusBadge({ status }: { status?: string }) {
  const styles: Record<string, string> = {
    present: "bg-emerald-50 text-emerald-700 border-emerald-200",
    "half-day": "bg-amber-50 text-amber-700 border-amber-200",
    leave: "bg-sky-50 text-sky-700 border-sky-200",
    absent: "bg-rose-50 text-rose-700 border-rose-200",
  };

  if (!status) {
    return (
      <span className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-xs font-medium text-slate-500">
        Not Marked
      </span>
    );
  }

  return (
    <span
      className={`rounded-full border px-2.5 py-0.5 text-xs font-medium capitalize ${
        styles[status] ?? "bg-slate-100 text-slate-700"
      }`}
    >
      {status}
    </span>
  );
}
