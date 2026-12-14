export type AttendanceStatus = "present" | "absent" | "half-day" | "leave";

export type EmployeeStatus = "active" | "inactive";

export type SalaryStatus = "pending" | "paid";

export interface Employee {
  id: string;
  employeeCode: string;
  name: string;
  telephone: string;
  address: string;
  email?: string;
  department: string;
  role: string;
  baseSalary: number;
  joiningDate: string; // YYYY-MM-DD
  status: EmployeeStatus;
  createdAt: string;
  updatedAt: string;
}

export interface AttendanceRecord {
  id: string;
  employeeId: string;
  date: string; // YYYY-MM-DD
  status: AttendanceStatus;
  checkIn?: string;
  checkOut?: string;
  notes?: string;
  updatedAt: string;
}

export interface SalaryRecord {
  id: string;
  employeeId: string;
  employeeName: string;
  employeeCode: string;
  department: string;
  month: string; // YYYY-MM
  baseSalary: number;
  workingDays: number;
  presentDays: number;
  halfDays: number;
  leaveDays: number;
  absentDays: number;
  effectiveDays: number;
  earnedSalary: number;
  bonus: number;
  deductions: number;
  netSalary: number;
  status: SalaryStatus;
  paidAt?: string;
  generatedAt: string;
}

export type StorageMode = "mongodb" | "local";
