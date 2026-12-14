"use client";

import { useEffect, useState } from "react";
import { CheckCheck, CalendarDays, ListChecks } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { getCurrentMonthString, getTodayDateString } from "@/lib/storage";
import { AttendanceStatus } from "@/types";

const STATUS_OPTIONS: {
  value: AttendanceStatus;
  label: string;
  activeClass: string;
}[] = [
  {
    value: "present",
    label: "Present",
    activeClass: "bg-emerald-600 text-white border-emerald-600",
  },
  {
    value: "half-day",
    label: "Half-Day",
    activeClass: "bg-amber-500 text-white border-amber-500",
  },
  {
    value: "leave",
    label: "Leave",
    activeClass: "bg-sky-600 text-white border-sky-600",
  },
  {
    value: "absent",
    label: "Absent",
    activeClass: "bg-rose-600 text-white border-rose-600",
  },
];

export function AttendanceView() {
  const { employees, attendance, markAttendance, markBulkAttendance } =
    useStore();
  const [mode, setMode] = useState<"daily" | "monthly">("daily");
  const [selectedDate, setSelectedDate] = useState("");
  const [selectedMonth, setSelectedMonth] = useState("");

  useEffect(() => {
    const id = requestAnimationFrame(() => {
      setSelectedDate(getTodayDateString());
      setSelectedMonth(getCurrentMonthString());
    });
    return () => cancelAnimationFrame(id);
  }, []);

  const activeEmployees = employees.filter((e) => e.status === "active");
  const dayRecords = attendance.filter((a) => a.date === selectedDate);

  function getRecord(employeeId: string) {
    return dayRecords.find((r) => r.employeeId === employeeId);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">
            Attendance
          </h2>
          <p className="text-sm text-slate-500">
            Store daily attendance records and review monthly summaries.
          </p>
        </div>

        <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1">
          <button
            onClick={() => setMode("daily")}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium transition ${
              mode === "daily"
                ? "bg-white text-indigo-600 shadow-xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <ListChecks className="h-4 w-4" />
            Daily Tracker
          </button>
          <button
            onClick={() => setMode("monthly")}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium transition ${
              mode === "monthly"
                ? "bg-white text-indigo-600 shadow-xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <CalendarDays className="h-4 w-4" />
            Monthly Summary
          </button>
        </div>
      </div>

      {mode === "daily" ? (
        <>
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
            <div className="flex items-center gap-3">
              <label className="text-sm font-medium text-slate-700">
                Date:
              </label>
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="rounded-lg border border-slate-200 px-3 py-1.5 text-sm outline-none focus:border-indigo-500"
              />
              <span className="text-xs text-slate-500">
                {dayRecords.length} / {activeEmployees.length} marked
              </span>
            </div>

            <button
              onClick={() => void markBulkAttendance(selectedDate, "present")}
              disabled={activeEmployees.length === 0}
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-2 text-sm font-medium text-white hover:bg-emerald-700 disabled:opacity-50"
            >
              <CheckCheck className="h-4 w-4" />
              Mark All Present
            </button>
          </div>

          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-4 py-3">Employee</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Check-In</th>
                    <th className="px-4 py-3">Check-Out</th>
                    <th className="px-4 py-3">Notes</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {activeEmployees.length === 0 ? (
                    <tr>
                      <td
                        colSpan={5}
                        className="px-4 py-10 text-center text-slate-500"
                      >
                        No active employees found. Add employees first.
                      </td>
                    </tr>
                  ) : (
                    activeEmployees.map((emp) => {
                      const rec = getRecord(emp.id);
                      return (
                        <tr key={emp.id} className="hover:bg-slate-50/60">
                          <td className="px-4 py-3">
                            <div className="font-medium text-slate-900">
                              {emp.name}
                            </div>
                            <div className="text-xs text-slate-500">
                              {emp.employeeCode} • {emp.department}
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex flex-wrap gap-1.5">
                              {STATUS_OPTIONS.map((opt) => {
                                const isActive = rec?.status === opt.value;
                                return (
                                  <button
                                    key={opt.value}
                                    onClick={() =>
                                      void markAttendance({
                                        employeeId: emp.id,
                                        date: selectedDate,
                                        status: opt.value,
                                        checkIn:
                                          rec?.checkIn ||
                                          (opt.value === "present" ||
                                          opt.value === "half-day"
                                            ? "09:30"
                                            : ""),
                                        checkOut:
                                          rec?.checkOut ||
                                          (opt.value === "present"
                                            ? "18:00"
                                            : opt.value === "half-day"
                                              ? "13:30"
                                              : ""),
                                        notes: rec?.notes ?? "",
                                      })
                                    }
                                    className={`rounded-md border px-2.5 py-1 text-xs font-medium transition ${
                                      isActive
                                        ? opt.activeClass
                                        : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                                    }`}
                                  >
                                    {opt.label}
                                  </button>
                                );
                              })}
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            <input
                              type="time"
                              value={rec?.checkIn ?? ""}
                              onChange={(e) =>
                                void markAttendance({
                                  employeeId: emp.id,
                                  date: selectedDate,
                                  status: rec?.status ?? "present",
                                  checkIn: e.target.value,
                                  checkOut: rec?.checkOut ?? "",
                                  notes: rec?.notes ?? "",
                                })
                              }
                              className="rounded-md border border-slate-200 px-2 py-1 text-xs outline-none focus:border-indigo-500"
                            />
                          </td>
                          <td className="px-4 py-3">
                            <input
                              type="time"
                              value={rec?.checkOut ?? ""}
                              onChange={(e) =>
                                void markAttendance({
                                  employeeId: emp.id,
                                  date: selectedDate,
                                  status: rec?.status ?? "present",
                                  checkIn: rec?.checkIn ?? "",
                                  checkOut: e.target.value,
                                  notes: rec?.notes ?? "",
                                })
                              }
                              className="rounded-md border border-slate-200 px-2 py-1 text-xs outline-none focus:border-indigo-500"
                            />
                          </td>
                          <td className="px-4 py-3">
                            <input
                              type="text"
                              value={rec?.notes ?? ""}
                              placeholder="Optional note..."
                              onChange={(e) =>
                                void markAttendance({
                                  employeeId: emp.id,
                                  date: selectedDate,
                                  status: rec?.status ?? "present",
                                  checkIn: rec?.checkIn ?? "",
                                  checkOut: rec?.checkOut ?? "",
                                  notes: e.target.value,
                                })
                              }
                              className="w-full min-w-[140px] rounded-md border border-slate-200 px-2.5 py-1 text-xs outline-none focus:border-indigo-500"
                            />
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      ) : (
        <>
          <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
            <label className="text-sm font-medium text-slate-700">
              Month:
            </label>
            <input
              type="month"
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              className="rounded-lg border border-slate-200 px-3 py-1.5 text-sm outline-none focus:border-indigo-500"
            />
          </div>

          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-4 py-3">Employee</th>
                    <th className="px-4 py-3 text-center">Present</th>
                    <th className="px-4 py-3 text-center">Half-Day</th>
                    <th className="px-4 py-3 text-center">Leave</th>
                    <th className="px-4 py-3 text-center">Absent</th>
                    <th className="px-4 py-3 text-right">Effective Days</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {activeEmployees.map((emp) => {
                    const recs = attendance.filter(
                      (a) =>
                        a.employeeId === emp.id &&
                        a.date.startsWith(selectedMonth)
                    );
                    const present = recs.filter(
                      (r) => r.status === "present"
                    ).length;
                    const half = recs.filter(
                      (r) => r.status === "half-day"
                    ).length;
                    const leave = recs.filter(
                      (r) => r.status === "leave"
                    ).length;
                    const absent = recs.filter(
                      (r) => r.status === "absent"
                    ).length;
                    const effective = present + leave + half * 0.5;

                    return (
                      <tr key={emp.id} className="hover:bg-slate-50/60">
                        <td className="px-4 py-3">
                          <div className="font-medium text-slate-900">
                            {emp.name}
                          </div>
                          <div className="text-xs text-slate-500">
                            {emp.employeeCode} • {emp.department}
                          </div>
                        </td>
                        <td className="px-4 py-3 text-center font-medium text-emerald-700">
                          {present}
                        </td>
                        <td className="px-4 py-3 text-center font-medium text-amber-600">
                          {half}
                        </td>
                        <td className="px-4 py-3 text-center font-medium text-sky-600">
                          {leave}
                        </td>
                        <td className="px-4 py-3 text-center font-medium text-rose-600">
                          {absent}
                        </td>
                        <td className="px-4 py-3 text-right font-semibold text-slate-900">
                          {effective}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
