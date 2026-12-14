"use client";

import { useEffect, useState } from "react";
import {
  Calculator,
  CheckCircle2,
  FileText,
  Printer,
  Trash2,
  X,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { formatCurrency } from "@/lib/format";
import { getCurrentMonthString } from "@/lib/storage";
import { SalaryRecord } from "@/types";

export function SalariesView() {
  const {
    employees,
    salaries,
    generateSalary,
    generateAllSalaries,
    toggleSalaryStatus,
    deleteSalary,
  } = useStore();

  const [selectedMonth, setSelectedMonth] = useState("");
  const [workingDays, setWorkingDays] = useState(22);

  useEffect(() => {
    const id = requestAnimationFrame(() => {
      setSelectedMonth(getCurrentMonthString());
    });
    return () => cancelAnimationFrame(id);
  }, []);

  // Single-employee salary generator / editor modal
  const [calcModalOpen, setCalcModalOpen] = useState(false);
  const [calcEmployeeId, setCalcEmployeeId] = useState("");
  const [calcBonus, setCalcBonus] = useState("0");
  const [calcDeductions, setCalcDeductions] = useState("0");

  // Payslip preview modal
  const [previewSlip, setPreviewSlip] = useState<SalaryRecord | null>(null);

  const activeEmployees = employees.filter((e) => e.status === "active");
  const monthSalaries = salaries.filter((s) => s.month === selectedMonth);

  const totalNet = monthSalaries.reduce((sum, s) => sum + s.netSalary, 0);
  const totalPaid = monthSalaries
    .filter((s) => s.status === "paid")
    .reduce((sum, s) => sum + s.netSalary, 0);

  function openSingleModal(empId?: string, existing?: SalaryRecord) {
    const targetId = empId ?? activeEmployees[0]?.id ?? "";
    setCalcEmployeeId(targetId);
    setCalcBonus(String(existing?.bonus ?? 0));
    setCalcDeductions(String(existing?.deductions ?? 0));
    setCalcModalOpen(true);
  }

  async function handleSingleGenerate(e: React.FormEvent) {
    e.preventDefault();
    if (!calcEmployeeId) return;
    await generateSalary({
      employeeId: calcEmployeeId,
      month: selectedMonth,
      workingDays,
      bonus: Math.max(0, Number(calcBonus) || 0),
      deductions: Math.max(0, Number(calcDeductions) || 0),
    });
    setCalcModalOpen(false);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 print:hidden">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">
            Salaries &amp; Payroll
          </h2>
          <p className="text-sm text-slate-500">
            Generate attendance-based monthly salary slips and track payouts.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => openSingleModal()}
            disabled={activeEmployees.length === 0}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            <Calculator className="h-4 w-4" />
            Custom Salary Slip
          </button>
          <button
            onClick={() => void generateAllSalaries(selectedMonth, workingDays)}
            disabled={activeEmployees.length === 0}
            className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-indigo-700 disabled:opacity-50"
          >
            <CheckCircle2 className="h-4 w-4" />
            Generate All for {selectedMonth}
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-xs print:hidden">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-2">
            <label className="text-sm font-medium text-slate-700">Month:</label>
            <input
              type="month"
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              className="rounded-lg border border-slate-200 px-3 py-1.5 text-sm outline-none focus:border-indigo-500"
            />
          </div>
          <div className="flex items-center gap-2">
            <label className="text-sm font-medium text-slate-700">
              Working Days:
            </label>
            <input
              type="number"
              min={1}
              max={31}
              value={workingDays}
              onChange={(e) =>
                setWorkingDays(Math.max(1, Math.min(31, Number(e.target.value) || 22)))
              }
              className="w-20 rounded-lg border border-slate-200 px-3 py-1.5 text-sm outline-none focus:border-indigo-500"
            />
          </div>
        </div>

        <div className="flex items-center gap-6 text-sm">
          <div>
            <span className="text-slate-500">Total Payroll: </span>
            <span className="font-bold text-slate-900">
              {formatCurrency(totalNet)}
            </span>
          </div>
          <div>
            <span className="text-slate-500">Paid: </span>
            <span className="font-bold text-emerald-700">
              {formatCurrency(totalPaid)}
            </span>
          </div>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs print:hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-4 py-3">Employee</th>
                <th className="px-4 py-3">Attendance</th>
                <th className="px-4 py-3">Base / Earned</th>
                <th className="px-4 py-3">Bonus / Ded.</th>
                <th className="px-4 py-3">Net Salary</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {monthSalaries.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="px-4 py-10 text-center text-slate-500"
                  >
                    No salary slips generated for {selectedMonth}. Click{" "}
                    <strong>Generate All for {selectedMonth}</strong> above.
                  </td>
                </tr>
              ) : (
                monthSalaries.map((sal) => (
                  <tr key={sal.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3">
                      <div className="font-medium text-slate-900">
                        {sal.employeeName}
                      </div>
                      <div className="text-xs text-slate-500">
                        {sal.employeeCode} • {sal.department}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600">
                      <div>
                        <span className="font-semibold text-slate-900">
                          {sal.effectiveDays}
                        </span>{" "}
                        / {sal.workingDays} days
                      </div>
                      <div className="text-[11px] text-slate-400">
                        P:{sal.presentDays} • H:{sal.halfDays} • L:{sal.leaveDays} • A:{sal.absentDays}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-medium text-slate-900">
                        {formatCurrency(sal.earnedSalary)}
                      </div>
                      <div className="text-xs text-slate-400">
                        of {formatCurrency(sal.baseSalary)}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs">
                      <div className="text-emerald-700">
                        +{formatCurrency(sal.bonus)}
                      </div>
                      <div className="text-rose-600">
                        -{formatCurrency(sal.deductions)}
                      </div>
                    </td>
                    <td className="px-4 py-3 font-bold text-slate-900">
                      {formatCurrency(sal.netSalary)}
                    </td>
                    <td className="px-4 py-3">
                      <button
                        onClick={() => void toggleSalaryStatus(sal.id)}
                        className={`rounded-full px-2.5 py-0.5 text-xs font-medium transition ${
                          sal.status === "paid"
                            ? "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                            : "bg-amber-50 text-amber-700 hover:bg-amber-100"
                        }`}
                      >
                        {sal.status === "paid" ? "Paid" : "Mark Paid"}
                      </button>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          onClick={() => openSingleModal(sal.employeeId, sal)}
                          title="Adjust Bonus / Deductions"
                          className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-indigo-600"
                        >
                          <Calculator className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => setPreviewSlip(sal)}
                          title="View Payslip"
                          className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-indigo-600"
                        >
                          <FileText className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => void deleteSalary(sal.id)}
                          title="Delete"
                          className="rounded-lg p-1.5 text-slate-500 hover:bg-rose-50 hover:text-rose-600"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {calcModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-xs print:hidden">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-semibold text-slate-900">
                Calculate Salary Slip ({selectedMonth})
              </h3>
              <button
                onClick={() => setCalcModalOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSingleGenerate} className="space-y-4">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  Employee
                </label>
                <select
                  value={calcEmployeeId}
                  onChange={(e) => setCalcEmployeeId(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-indigo-500"
                >
                  {activeEmployees.map((emp) => (
                    <option key={emp.id} value={emp.id}>
                      {emp.name} ({emp.employeeCode})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700">
                    Bonus / Overtime (LKR)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={calcBonus}
                    onChange={(e) => setCalcBonus(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700">
                    Deductions (LKR)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={calcDeductions}
                    onChange={(e) => setCalcDeductions(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setCalcModalOpen(false)}
                  className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
                >
                  Save Salary Slip
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {previewSlip && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-xs print:static print:bg-white print:p-0">
          <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-xl print:border-none print:shadow-none">
            <div className="mb-4 flex items-start justify-between border-b border-slate-200 pb-4">
              <div>
                <h3 className="text-lg font-bold text-slate-900">
                  EMPulse — Salary Payslip
                </h3>
                <p className="text-xs text-slate-500">
                  Pay Period: {previewSlip.month}
                </p>
              </div>
              <div className="flex items-center gap-2 print:hidden">
                <button
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  <Printer className="h-3.5 w-3.5" />
                  Print
                </button>
                <button
                  onClick={() => setPreviewSlip(null)}
                  className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 text-sm">
              <div>
                <span className="text-xs text-slate-500">Employee Name</span>
                <p className="font-semibold text-slate-900">
                  {previewSlip.employeeName}
                </p>
              </div>
              <div>
                <span className="text-xs text-slate-500">Employee Code</span>
                <p className="font-medium text-slate-900">
                  {previewSlip.employeeCode}
                </p>
              </div>
              <div>
                <span className="text-xs text-slate-500">Department</span>
                <p className="font-medium text-slate-900">
                  {previewSlip.department}
                </p>
              </div>
              <div>
                <span className="text-xs text-slate-500">Payment Status</span>
                <p className="font-semibold capitalize text-slate-900">
                  {previewSlip.status}
                </p>
              </div>
            </div>

            <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm">
              <div className="flex justify-between py-1">
                <span className="text-slate-600">
                  Effective Attendance ({previewSlip.effectiveDays} /{" "}
                  {previewSlip.workingDays} days)
                </span>
                <span className="font-medium text-slate-900">
                  {Math.round(
                    (previewSlip.effectiveDays / previewSlip.workingDays) * 100
                  )}
                  %
                </span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-slate-600">Base Monthly Salary</span>
                <span className="font-medium text-slate-900">
                  {formatCurrency(previewSlip.baseSalary)}
                </span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-slate-600">Earned Salary</span>
                <span className="font-medium text-slate-900">
                  {formatCurrency(previewSlip.earnedSalary)}
                </span>
              </div>
              <div className="flex justify-between py-1 text-emerald-700">
                <span>Bonus / Overtime</span>
                <span>+{formatCurrency(previewSlip.bonus)}</span>
              </div>
              <div className="flex justify-between py-1 text-rose-600">
                <span>Deductions</span>
                <span>-{formatCurrency(previewSlip.deductions)}</span>
              </div>
              <div className="mt-2 flex justify-between border-t border-slate-200 pt-2 text-base font-bold text-slate-900">
                <span>Net Payable Salary</span>
                <span>{formatCurrency(previewSlip.netSalary)}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
